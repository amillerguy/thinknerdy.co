import rss from '@astrojs/rss';
import { publishedNotesDesc } from '../lib/notes';

export async function GET(context: { site: URL }) {
  const notes = await publishedNotesDesc();
  return rss({
    title: 'Notes from the Nerd — ThinkNerdy',
    description: 'Occasional essays on analytics, AI, and the tools reshaping both, written for curious readers.',
    site: context.site,
    items: notes.map((n) => ({
      title: n.data.title,
      description: n.data.dek,
      pubDate: n.data.date!,
      link: `/notes/${n.data.slug}/`,
    })),
  });
}
