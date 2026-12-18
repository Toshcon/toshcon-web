import { z } from "zod";

export const gstUploadSchema = z.strictObject({
  name: z.string().min(1).max(500), mimeType: z.string().max(150), size: z.number().int().positive().max(20 * 1024 * 1024),
});
export const gstAttachmentSchema = z.strictObject({ key: z.string().min(1).max(500), name: z.string().min(1).max(500) });
export const gstCertificatesSchema = z.object({ data: z.array(z.object({
  id: z.uuid(), name: z.string(), isVerified: z.boolean(), createdAt: z.iso.datetime({ offset: true }),
})) });
export type GstCertificate = z.infer<typeof gstCertificatesSchema>["data"][number];
