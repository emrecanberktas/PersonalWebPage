import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { slugify } from './lib/slug';

const idFromFile = ({ entry }: { entry: string }) => slugify(entry);

const yazilar = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/yazilar', generateId: idFromFile }),
  schema: ({ image }) =>
    z.object({
      baslik: z.string(),
      ozet: z.string(),
      tarih: z.coerce.date(),
      etiketler: z.array(z.string()).default([]),
      kapak: image().optional(),
      taslak: z.boolean().default(false),
    }),
});

const okuma = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/okuma', generateId: idFromFile }),
  schema: z.object({
    baslik: z.string(),
    yazar: z.string(),
    kaynak: z.url(),
    ozet: z.string(),
    okumaTarihi: z.coerce.date(),
    etiketler: z.array(z.string()).default([]),
  }),
});

const projeler = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projeler', generateId: idFromFile }),
  schema: ({ image }) =>
    z.object({
      baslik: z.string(),
      ozet: z.string(),
      rol: z.string(),
      tarih: z.coerce.date(),
      teknolojiler: z.array(z.string()).default([]),
      baglantilar: z
        .object({ canli: z.url().optional(), kod: z.url().optional() })
        .default({}),
      kapak: image().optional(),
      sira: z.number().default(100),
    }),
});

const yetenekler = defineCollection({
  loader: file('src/data/yetenekler.yaml'),
  schema: z.object({
    ad: z.string(),
    kategori: z.enum(['Frontend', 'Mobil', 'Backend', 'Araçlar']),
    seviye: z.number().int().min(1).max(5),
    yil: z.number().min(0),
    not: z.string().optional(),
    projeler: z.array(reference('projeler')).default([]),
  }),
});

export const collections = { yazilar, okuma, projeler, yetenekler };
