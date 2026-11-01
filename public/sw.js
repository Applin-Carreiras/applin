/**
 * @fileoverview Self-unregistering Service Worker (No-op).
 * Automatically unregisters any legacy service workers previously cached
 * by browsers on localhost or production domains, eliminating 404 noise.
 */

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    self.registration.unregister().then(() => {
      return self.clients.matchAll();
    })
  );
});
