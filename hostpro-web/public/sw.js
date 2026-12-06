/**
 * HostPro Service Worker
 * Gere les push notifications et le cache offline
 */

const CACHE_NAME = 'hostpro-v2';
const STATIC_ASSETS = ['/manifest.json'];

// Installation
self.addEventListener('install', (event) => {
  console.log('[SW] Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// Activation
self.addEventListener('activate', (event) => {
  console.log('[SW] Activated');
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Push notifications
self.addEventListener('push', (event) => {
  if (!event.data) return;

  try {
    const data = event.data.json();

    const options = {
      body: data.body || 'Nouveau message recu',
      icon: data.icon || '/hostpro-logo.svg',
      badge: data.badge || '/hostpro-logo.svg',
      tag: data.tag || 'hostpro-message',
      requireInteraction: data.requireInteraction !== false,
      data: { url: data.url || '/messages' },
      actions: data.actions || [
        { action: 'open', title: 'Ouvrir' },
        { action: 'dismiss', title: 'Ignorer' }
      ],
      vibrate: [200, 100, 200]
    };

    event.waitUntil(
      self.registration.showNotification(data.title || 'HostPro — Nouveau message', options)
    );
  } catch (error) {
    console.error('[SW] Error parsing push data:', error);
  }
});

// Clic sur notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'dismiss') return;

  const url = event.notification.data?.url || '/messages';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Focus existing tab if open
      for (const client of clientList) {
        if (client.url.includes('/messages') || client.url.endsWith('/')) {
          client.focus();
          return client.navigate(url);
        }
      }
      // Open new tab
      return clients.openWindow(url);
    })
  );
});

// Fermeture de notification
self.addEventListener('notificationclose', () => {
  console.log('[SW] Notification dismissed');
});

// Fetch — reseau d'abord, cache en fallback pour les assets statiques
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Laisser le navigateur gérer seul : requêtes non-GET, API, pages HTML
  // et fichiers Next.js (/_next/). Les noms de fichiers changent à chaque
  // déploiement : les intercepter pouvait laisser une page sans CSS.
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/_next/')) return;
  if (request.mode === 'navigate' || request.destination === 'document') return;

  // Autres fichiers statiques : réseau d'abord, cache en secours,
  // et jamais de réponse vide (qui provoquerait une erreur réseau).
  event.respondWith(
    fetch(request).catch(async () => {
      const cached = await caches.match(request);
      return cached || Response.error();
    })
  );
});
