import { z } from "zod";

export const pageSeoSchema = z.object({
  metaTitle: z.string().nullable(),
  metaDescription: z.string().nullable(),
  canonicalUrl: z.string().nullable(),
  ogTitle: z.string().nullable(),
  ogDescription: z.string().nullable(),
  ogImage: z.string().nullable(),
  robotsIndex: z.boolean().nullable(),
  robotsFollow: z.boolean().nullable(),
  extraMeta: z.unknown(),
  schemaJson: z.unknown(),
}).nullable();

export const seoJsonObjectSchema = z.record(z.string(), z.unknown());
