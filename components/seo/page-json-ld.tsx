import { getPageSeo } from "@/services/server/page-seo";
import { seoJsonObjectSchema } from "@/validations/page-seo.schema";

export async function PageJsonLd({ path }: { path: Parameters<typeof getPageSeo>[0] }) {
  const record = await getPageSeo(path);
  const result = seoJsonObjectSchema.safeParse(record?.schemaJson);
  if (!result.success || !Object.keys(result.data).length) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(result.data).replace(/</g, "\\u003c") }}
    />
  );
}
