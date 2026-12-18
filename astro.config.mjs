import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import pagefind from 'astro-pagefind';

export default defineConfig({
  site: 'https://www.thinknerdy.co',
  trailingSlash: 'always',
  integrations: [mdx(), pagefind()],
  markdown: { smartypants: false },
});
