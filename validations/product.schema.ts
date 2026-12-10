import { z } from "zod";

export const productSchema = z.object({
  id: z.uuid(), zId: z.string(), name: z.string(), slug: z.string(),
  productCategoryId: z.uuid(), productTypeId: z.uuid(),
  categoryName: z.string(), productTypeName: z.string(),
  productGroup: z.string().nullable(), productCode: z.string().nullable(),
  hsnCode: z.string().nullable(), sku: z.string().nullable(),
  gstRate: z.string().nullable(), unitPrice: z.string(), dealerPrice: z.string().nullable(),
  description: z.string().nullable(), descriptionText: z.string(),
  specification: z.array(z.object({ key: z.string(), value: z.string() })).nullable(),
  stockQuantity: z.number().int(), bannerImage: z.string().nullable(), isActive: z.boolean(),
  createdAt: z.string(), updatedAt: z.string(),
});

export const productFileSchema = z.object({
  id: z.uuid(), key: z.string(), name: z.string(), displayName: z.string(),
  mimeType: z.string(), size: z.number(),
});
export const productDetailSchema = productSchema.extend({
  images: z.array(productFileSchema), documents: z.array(productFileSchema),
});
export type Product = z.infer<typeof productSchema>;
export type ProductDetail = z.infer<typeof productDetailSchema>;
export type ProductFile = z.infer<typeof productFileSchema>;
