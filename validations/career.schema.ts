import { z } from "zod";

export const careerSchema = z.object({
  id: z.uuid(),
  jobId: z.string(),
  slug: z.string(),
  title: z.string(),
  department: z.string().nullable(),
  location: z.string(),
  employmentType: z.string(),
  experience: z.string().nullable(),
  description: z.string(),
  requirements: z.string().nullable(),
  linkedinUrl: z.string().nullable(),
  closesAt: z.iso.datetime({ offset: true }).nullable(),
});

export type Career = z.infer<typeof careerSchema>;

export const applicationFieldsSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(250),
  email: z.string().trim().email("Enter a valid email address.").max(320),
  mobile: z.string().trim().min(7, "Enter a valid mobile number.").max(30).regex(/^\+?[0-9() .-]+$/, "Enter a valid mobile number."),
  currentLocation: z.string().trim().min(1, "Current location is required.").max(250),
}).strict();

export const applicationCreateSchema = applicationFieldsSchema.extend({
  id: z.uuid(), resumeKey: z.string().min(1).max(1000),
}).strict();

export const resumeUploadSchema = z.object({
  applicationId: z.uuid(),
  name: z.string().trim().min(1).max(255).regex(/^[^/\\\x00-\x1f\x7f]+\.pdf$/i, "Choose a PDF resume."),
  mimeType: z.enum(["application/pdf", "application/octet-stream", ""]),
  size: z.number().int().min(1, "Choose a non-empty resume.").max(5 * 1024 * 1024, "Resume must be 5 MB or smaller."),
}).strict();

export const resumeUploadResponseSchema = z.object({
  key: z.string(), uploadUrl: z.url(), headers: z.record(z.string(), z.string()), expiresIn: z.number(),
});
export const applicationCreatedSchema = z.object({ id: z.uuid() });
