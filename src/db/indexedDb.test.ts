import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  createNote,
  saveNote,
  getAllNotes,
  getPendingNotes,
  deleteNote,
} from './indexedDb';
import { flushPendingNotes, getSyncTag } from '../sync/backgroundSync';

async function resetNotes(): Promise<void> {
  const notes = await getAllNotes();
  await Promise.all(notes.map((n) => deleteNote(n.id)));
}

describe('indexedDb', () => {
  beforeEach(async () => {
    await resetNotes();
  });

  afterEach(async () => {
    await resetNotes();
  });
  it('creates and retrieves notes', async () => {
    const note = createNote('Hello', 'World');
    await saveNote(note);
    const all = await getAllNotes();
    expect(all).toHaveLength(1);
    expect(all[0].title).toBe('Hello');
    expect(all[0].synced).toBe(false);
  });

  it('tracks pending notes', async () => {
    const a = createNote('A', 'one');
    const b = { ...createNote('B', 'two'), synced: true };
    await saveNote(a);
    await saveNote(b);
    const pending = await getPendingNotes();
    expect(pending).toHaveLength(1);
    expect(pending[0].id).toBe(a.id);
  });

  it('deletes a note', async () => {
    const note = createNote('Temp', 'gone');
    await saveNote(note);
    await deleteNote(note.id);
    expect(await getAllNotes()).toHaveLength(0);
  });
});

describe('backgroundSync', () => {
  it('exposes sync tag', () => {
    expect(getSyncTag()).toBe('notes-sync');
  });

  it('flushes pending note ids', async () => {
    const ids = await flushPendingNotes([
      { id: '1', title: 'a' },
      { id: '2', title: 'b' },
    ]);
    expect(ids).toEqual(['1', '2']);
  });
});
