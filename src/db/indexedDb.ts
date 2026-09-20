export interface Note {
  id: string;
  title: string;
  body: string;
  updatedAt: number;
  synced: boolean;
}

const DB_NAME = 'notes-offline-db';
const STORE = 'notes';
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'id' });
        store.createIndex('synced', 'synced', { unique: false });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
    };
  });
}

export async function getAllNotes(): Promise<Note[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).getAll();
    req.onsuccess = () => {
      const notes = (req.result as Note[]).sort((a, b) => b.updatedAt - a.updatedAt);
      resolve(notes);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveNote(note: Note): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(note);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteNote(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getPendingNotes(): Promise<Note[]> {
  const notes = await getAllNotes();
  return notes.filter((n) => !n.synced);
}

export function createNote(title: string, body: string): Note {
  return {
    id: crypto.randomUUID(),
    title: title.trim() || 'Untitled',
    body,
    updatedAt: Date.now(),
    synced: false,
  };
}
