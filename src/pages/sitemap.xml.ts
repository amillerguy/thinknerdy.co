import { publishedNotesDesc, isoDate } from '../lib/notes';

export async function GET() {
  const notes = await publishedNotesDesc();
  const lanes = [...new Set(notes.map((n) => n.data.lane))];
  const urls: { loc: string; lastmod?: string }[] = [
    { loc: 'https://www.thinknerdy.co/' },
    { loc: 'https://www.thinknerdy.co/notes/' },
    ...lanes.map((lane) => ({ loc: `https://www.thinknerdy.co/notes/lane/${lane}/` })),
    ...notes.map((n) => ({
      loc: `https://www.thinknerdy.co/notes/${n.data.slug}/`,
      lastmod: isoDate(n.data.date!),
    })),
  ];
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls
      .map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
      .join('\n') +
    '\n</urlset>\n';
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
