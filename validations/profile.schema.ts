import { z } from "zod";

export const organisationSchema = z.object({
  id: z.uuid(), name: z.string(), gstNumber: z.string().nullable(), email: z.string().nullable(),
  phone: z.string().nullable(), address: z.string().nullable(), city: z.string().nullable(), state: z.string().nullable(),
  pincode: z.string().nullable(), country: z.string().nullable(), isVerified: z.boolean(), isActive: z.boolean(),
  approvalStatus: z.enum(["pending", "approved", "rejected"]), rejectionReason: z.string().nullable(),
});
export const profileSchema = z.object({
  id: z.uuid(), name: z.string(), email: z.string(), userType: z.enum(["normal", "dealer", "oem", "epc", "other"]),
  otherUserType: z.string().nullable(), isAccountVerified: z.boolean(), isEmailVerified: z.boolean(),
  isActive: z.boolean(), totalLoyaltyPoints: z.number().int(), organisationRole: z.enum(["admin", "member", "invited"]).nullable(),
  organisation: organisationSchema.nullable(),
});
export const meResponseSchema = z.object({ data: profileSchema.nullable(), onboardingRequired: z.boolean() });
export const onboardResponseSchema = z.object({ data: profileSchema });
export type Profile = z.infer<typeof profileSchema>;
