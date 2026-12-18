import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const notes = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/notes' }),
  schema: z
    .object({
      title: z.string(),
      dek: z.string(),
      description: z.string().optional(),
      date: z.coerce.date().optional(),
      slug: z.string().regex(/^[a-z0-9-]+$/),
      hero: z.string().optional(),
      heroAlt: z.string().optional(),
      cardAlt: z.string().optional(),
      og: z.string().optional(),
      lane: z.enum(['governance', 'taxonomy', 'measurement', 'ai']),
      tags: z.array(z.string()).default([]),
      // Human label shown on cards, e.g. "AI · Measurement" (incumbent card meta).
      tagsLabel: z.string(),
      excerpt: z.string(),
      homepageExcerpt: z.string().optional(),
      readingTime: z.number().int().positive().optional(),
      author: z.string().default('Andrew Miller'),
      seoTitle: z.string().optional(),
      order: z.number().optional(),
      draft: z.boolean().default(false),
      comingSoon: z.boolean().default(false),
    })
    .refine(
      (d) => d.comingSoon || d.draft || (d.date && d.hero && d.heroAlt && d.og && d.readingTime),
      { message: 'Published articles require date, hero, heroAlt, og, and readingTime.' },
    ),
});

export const collections = { notes };
