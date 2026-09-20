import { useCallback, useEffect, useState } from 'react';
import {
  createNote,
  deleteNote,
  getAllNotes,
  getPendingNotes,
  saveNote,
  type Note,
} from './db/indexedDb';
import { registerBackgroundSync, flushPendingNotes } from './sync/backgroundSync';
import { requestPushPermission, showLocalNotification } from './push/pushNotifications';
import { isServiceWorkerSupported } from './sw/register';
import './App.css';

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [pending, setPending] = useState(0);
  const [status, setStatus] = useState('');
  const [online, setOnline] = useState(navigator.onLine);

  const refresh = useCallback(async () => {
    const all = await getAllNotes();
    setNotes(all);
    setPending((await getPendingNotes()).length);
  }, []);

  useEffect(() => {
    void refresh();
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [refresh]);

  const addNote = async () => {
    if (!title.trim() && !body.trim()) return;
    const note = createNote(title, body);
    await saveNote(note);
    setTitle('');
    setBody('');
    await registerBackgroundSync();
    await refresh();
    setStatus('Note saved locally');
  };

  const removeNote = async (id: string) => {
    await deleteNote(id);
    await refresh();
  };

  const syncNow = async () => {
    const unsynced = await getPendingNotes();
    if (unsynced.length === 0) {
      setStatus('Nothing to sync');
      return;
    }
    const synced = await flushPendingNotes(unsynced);
    for (const note of unsynced) {
      if (synced.includes(note.id)) {
        await saveNote({ ...note, synced: true });
      }
    }
    await refresh();
    setStatus(`Synced ${synced.length} note(s)`);
    if (Notification.permission === 'granted') {
      await showLocalNotification('Sync complete', `${synced.length} notes uploaded`);
    }
  };

  const enableNotifications = async () => {
    const perm = await requestPushPermission();
    setStatus(`Notifications: ${perm}`);
  };

  return (
    <main className="app">
      <header>
        <h1>Offline Notes</h1>
        <p className="meta">
          {online ? 'Online' : 'Offline'} · {pending} pending · SW{' '}
          {isServiceWorkerSupported() ? 'ready' : 'unsupported'}
        </p>
      </header>

      <section className="composer">
        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Note title"
        />
        <textarea
          placeholder="Write a note…"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          aria-label="Note body"
          rows={3}
        />
        <div className="actions">
          <button type="button" onClick={addNote}>
            Save offline
          </button>
          <button type="button" onClick={syncNow} disabled={!online}>
            Sync now
          </button>
          <button type="button" onClick={enableNotifications}>
            Enable notifications
          </button>
        </div>
        {status && <p className="status">{status}</p>}
      </section>

      <ul className="notes">
        {notes.map((n) => (
          <li key={n.id} data-synced={n.synced}>
            <div>
              <strong>{n.title}</strong>
              <p>{n.body}</p>
              <small>{n.synced ? 'Synced' : 'Pending sync'}</small>
            </div>
            <button type="button" onClick={() => removeNote(n.id)} aria-label="Delete note">
              ×
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
