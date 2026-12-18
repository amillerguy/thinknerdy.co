import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://www.thinknerdy.co',
  trailingSlash: 'always',
  integrations: [mdx()],
  markdown: { smartypants: false },
});
