import { z } from "zod";

export const signupSchema = z.object({ name: z.string().trim().min(1).max(150), email: z.string().trim().email().max(254), password: z.string().min(8).max(256) });
export const confirmSchema = z.object({ email: z.string().trim().email(), code: z.string().trim().regex(/^\d{6}$/, "Enter the six-digit verification code.") });
export const resendCodeSchema = z.object({ email: z.string().trim().email() });
export const signupResponseSchema = z.object({ data: z.object({ email: z.email(), confirmed: z.boolean() }) });
export const messageResponseSchema = z.object({ message: z.string() });
export const organisationInputSchema = z.object({
  name: z.string().trim().min(1).max(200), gstNumber: z.string().trim().max(15).optional(),
  email: z.string().trim().email().max(254), phone: z.string().trim().min(7).max(30),
  address: z.string().trim().min(1).max(500), city: z.string().trim().min(1).max(100),
  state: z.string().trim().min(1).max(100), pincode: z.string().trim().min(3).max(12), country: z.string().trim().min(1).max(100),
});
export const onboardingSchema = z.discriminatedUnion("userType", [
  z.object({ userType: z.literal("normal") }).strict(),
  z.object({ userType: z.literal("other"), otherUserType: z.string().trim().min(1).max(120) }).strict(),
  ...(["dealer", "oem", "epc"] as const).map((userType) => z.object({ userType: z.literal(userType), organisation: organisationInputSchema }).strict()),
]);
export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type UserType = OnboardingInput["userType"];

export const challengeSchema = z.object({
  name: z.enum(["SMS_MFA", "SOFTWARE_TOKEN_MFA", "EMAIL_OTP", "SMS_OTP", "NEW_PASSWORD_REQUIRED"]),
  session: z.string().min(1).max(4096), username: z.string().min(1).max(256),
});
export const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase().max(254), password: z.string().min(1).max(256).optional(),
  challenge: challengeSchema.optional(), code: z.string().regex(/^\d{6}$/).optional(), newPassword: z.string().min(8).max(256).optional(),
}).superRefine((input, ctx) => {
  if (!input.challenge && !input.password) ctx.addIssue({ code: "custom", path: ["password"], message: "Enter your password." });
  if (input.challenge?.name === "NEW_PASSWORD_REQUIRED" && !input.newPassword) ctx.addIssue({ code: "custom", path: ["newPassword"], message: "Enter a new password." });
  if (input.challenge && input.challenge.name !== "NEW_PASSWORD_REQUIRED" && !input.code) ctx.addIssue({ code: "custom", path: ["code"], message: "Enter the six-digit verification code." });
});
export const loginResponseSchema = z.object({ data: z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("challenge"), challenge: challengeSchema }),
  z.object({ kind: z.literal("authenticated"),
    user: z.object({ id: z.string().min(1), name: z.string(), email: z.email(), emailVerified: z.literal(true) }),
    accessToken: z.string().min(1), refreshToken: z.string().min(1), expiresIn: z.number().positive(),
  }),
]) });
export const refreshResponseSchema = z.object({ data: z.object({ access_token: z.string().min(1), expires_in: z.number().positive(), refresh_token: z.string().optional() }) });
export const resetPasswordSchema = z.object({ email: z.string().trim().email(), code: z.string().regex(/^\d{6}$/), password: z.string().min(8).max(256) });
export type LoginInput = z.infer<typeof loginSchema>;
export type LoginChallenge = z.infer<typeof challengeSchema>;

export const loginResultSchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true) }),
  z.object({ ok: z.literal(false), message: z.string().optional(), challenge: challengeSchema.optional() }),
]);
