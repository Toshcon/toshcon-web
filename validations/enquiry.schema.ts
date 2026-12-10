import { z } from "zod";

export const enquiryCreateSchema = z.object({
  requestId: z.uuid(),
  subject: z.string().trim().min(1, "Enter a subject.").max(200),
  message: z.string().trim().min(1, "Tell us about your requirements.").max(5000),
  phone: z.string().trim().max(30).regex(/^[+\d\s().-]*$/, "Enter a valid phone number.").default(""),
  items: z.array(z.object({ productId: z.uuid(), quantity: z.number().int().min(1).max(100000) }).strict()).min(1).max(50),
}).strict().refine((input) => new Set(input.items.map((item) => item.productId)).size === input.items.length, {
  message: "Each product must appear only once.", path: ["items"],
});

export const enquiryCreatedSchema = z.object({ data: z.object({ id: z.uuid() }) });
