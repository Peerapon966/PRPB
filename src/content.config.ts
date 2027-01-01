import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { ALLOWED_TAGS } from "@/lib/tags";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/blog" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      author: z.string(),
      publishDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      tags: z.array(z.enum(ALLOWED_TAGS)).min(1),
      thumbnail: image().optional(),
    }),
});

export const collections = { blog };
