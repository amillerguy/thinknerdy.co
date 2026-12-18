import { getCollection, type CollectionEntry } from 'astro:content';

export type Note = CollectionEntry<'notes'>;

const byDateAsc = (a: Note, b: Note) =>
  (a.data.date!.valueOf() - b.data.date!.valueOf()) || ((a.data.order ?? 0) - (b.data.order ?? 0));

export async function publishedNotes(): Promise<Note[]> {
  const all = await getCollection('notes');
  return all.filter((n) => !n.data.draft && !n.data.comingSoon).sort(byDateAsc);
}

/** Newest first (homepage top-3, Notes index). */
export async function publishedNotesDesc(): Promise<Note[]> {
  return (await publishedNotes()).reverse();
}

export async function comingSoonNotes(): Promise<Note[]> {
  const all = await getCollection('notes');
  return all.filter((n) => n.data.comingSoon);
}

export function formatCardDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export function formatLongDate(date: Date): string {
  return date
    .toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    .toUpperCase();
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
