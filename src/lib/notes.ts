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

/**
 * Auto reading time from the raw MDX body (~200 wpm, rounded, min 1).
 * Import lines are dropped; component/HTML tags are stripped but their
 * quoted prop text (headings, captions, ladder/tier copy) and inner
 * text still count, since readers read those too.
 */
export function readingTimeMinutes(body: string | undefined): number {
  if (!body) return 1;
  const text = body
    .replace(/^import\s.*$/gm, ' ')
    .replace(/<[^>]+>/g, (tag) => ' ' + [...tag.matchAll(/"([^"]*)"/g)].map((m) => m[1]).join(' ') + ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  const words = text.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
  return Math.max(1, Math.round(words / 200));
}
