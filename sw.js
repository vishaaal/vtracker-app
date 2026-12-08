/*
 * VTracker's service worker. It does only two things: it shows the reminders the reminders
 * function sends (supabase/functions/reminders), and it opens VTracker when one is tapped.
 * It keeps no copies and handles no requests, so the app always loads as it is published.
 */

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

const text = (value, fallback) => (typeof value === 'string' && value ? value : fallback);

self.addEventListener('push', (event) => {
  let note = {};
  try {
    note = event.data ? event.data.json() : {};
  } catch {
    // Still show something: a phone stops delivering to a page that receives notes and shows none.
  }
  event.waitUntil(
    self.registration.showNotification(text(note.title, 'VTracker'), {
      body: text(note.body, ''),
      icon: 'icon-192.png',
      tag: text(note.tag, undefined),
      data: { url: text(note.url, '#/') },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const scope = self.registration.scope;
  event.waitUntil(
    (async () => {
      const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      // An open VTracker is brought forward as it is, so nothing being typed there is lost.
      const mine = open.find((client) => client.url.startsWith(scope));
      if (mine) return mine.focus();
      return self.clients.openWindow(new URL(text(event.notification.data?.url, '#/'), scope).href);
    })(),
  );
});
