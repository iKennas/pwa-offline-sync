# pwa-offline-sync

An installable React PWA for offline-first note taking. Notes persist in IndexedDB, a Workbox service worker caches the shell, and stubs demonstrate background sync and push notifications.

## Features

- **Service worker** — `vite-plugin-pwa` with auto-update and offline asset caching
- **IndexedDB** — local note storage with sync status tracking
- **Background sync stub** — registers a `sync` event tag when saving offline
- **Push notification stub** — permission flow and local notifications via the service worker
- **Web app manifest** — standalone installable PWA

## Getting started

```bash
npm install
npm run dev
npm test
npm run build
```

Open the dev server and use Chrome DevTools → Application to inspect the service worker, manifest, and IndexedDB store.

## Architecture

```
src/db/           IndexedDB note repository
src/sync/         Background sync registration + flush stub
src/push/         Notification permission and push subscription stub
src/sw/           Service worker registration wrapper
```

The sync and push layers are intentionally stubbed — swap `flushPendingNotes` for a real API and wire VAPID keys for production push.

## License

MIT © 2025
