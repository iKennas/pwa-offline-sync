import { registerSW } from 'virtual:pwa-register';

let updateSW: (reloadPage?: boolean) => Promise<void> = async () => {};

export function initServiceWorker(onNeedRefresh?: () => void): void {
  if (!('serviceWorker' in navigator)) return;
  updateSW = registerSW({
    onNeedRefresh() {
      onNeedRefresh?.();
    },
    onOfflineReady() {
      /* cached for offline */
    },
  });
}

export async function applyServiceWorkerUpdate(): Promise<void> {
  await updateSW(true);
}

export function isServiceWorkerSupported(): boolean {
  return 'serviceWorker' in navigator;
}
