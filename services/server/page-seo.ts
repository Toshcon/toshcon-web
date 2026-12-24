import "server-only";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { APIS } from "@/constants/apis";
import { serverEnv } from "@/env.server";
import { serverClient } from "@/lib/axios/clients";
import { pageSeoSchema, seoJsonObjectSchema } from "@/validations/page-seo.schema";

type PagePath = "/about" | "/contact";
type ExtraMetaValue = string | number;

export async function getPageSeo(path: PagePath) {
  "use cache";
  cacheLife("minutes");

  try {
    const { data } = await serverClient.get(APIS.server.pageSeo, {
      params: { path },
      timeout: 3000,
    });
    return pageSeoSchema.parse(data);
  } catch {
    return null;
  }
}

function publicUrl(value: string | null) {
  if (!value?.trim()) return undefined;

  try {
    const url = new URL(value, new URL(serverEnv.AUTH_URL).origin);
    if (url.protocol === "https:" || url.protocol === "http:") return url.toString();
  } catch {
    return undefined;
  }
}

function isExtraMetaValue(value: unknown): value is ExtraMetaValue {
  return typeof value === "string" || typeof value === "number";
}

function getExtraMeta(value: unknown): Metadata["other"] {
  const result = seoJsonObjectSchema.safeParse(value);
  if (!result.success) return undefined;

  const entries = Object.entries(result.data).filter(
    (entry): entry is [string, ExtraMetaValue | ExtraMetaValue[]] =>
      isExtraMetaValue(entry[1]) || (Array.isArray(entry[1]) && entry[1].every(isExtraMetaValue)),
  );
  return entries.length ? Object.fromEntries(entries) : undefined;
}

export async function getPageMetadata(path: PagePath, fallback: Metadata): Promise<Metadata> {
  const record = await getPageSeo(path);
  if (!record) return fallback;

  const title = record.metaTitle?.trim() || fallback.title;
  const description = record.metaDescription?.trim() || fallback.description;
  const canonical = publicUrl(record.canonicalUrl) ?? publicUrl(path);
  const image = publicUrl(record.ogImage);

  return {
    ...fallback,
    title,
    description,
    alternates: { ...fallback.alternates, canonical },
    openGraph: {
      title: record.ogTitle?.trim() || title || undefined,
      description: record.ogDescription?.trim() || description || undefined,
      url: canonical,
      ...(image && { images: [image] }),
    },
    robots: record.robotsIndex != null || record.robotsFollow != null
      ? { index: record.robotsIndex ?? undefined, follow: record.robotsFollow ?? undefined }
      : fallback.robots,
    other: getExtraMeta(record.extraMeta) ?? fallback.other,
  };
}
