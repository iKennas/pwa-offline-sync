const SYNC_TAG = 'notes-sync';

/** Register a background sync event when the API is available. */
export async function registerBackgroundSync(): Promise<boolean> {
  if (!('serviceWorker' in navigator)) return false;
  const reg = await navigator.serviceWorker.ready;
  if (!('sync' in reg)) return false;
  try {
    await (reg as ServiceWorkerRegistration & { sync: { register: (tag: string) => Promise<void> } }).sync.register(SYNC_TAG);
    return true;
  } catch {
    return false;
  }
}

export function getSyncTag(): string {
  return SYNC_TAG;
}

/** Stub: simulates pushing pending notes to a remote API. */
export async function flushPendingNotes(
  pending: { id: string; title: string }[],
): Promise<string[]> {
  await new Promise((r) => setTimeout(r, 50));
  return pending.map((n) => n.id);
}
