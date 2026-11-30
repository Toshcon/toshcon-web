import type { z } from "zod";
import { APIS } from "@/constants/apis";
import { serverClient, authClient } from "@/lib/axios/clients";
import { signupSchema, resetPasswordSchema, loginSchema, loginResultSchema, type LoginInput, confirmSchema, resendCodeSchema, signupResponseSchema, messageResponseSchema, onboardingSchema, meResponseSchema, onboardResponseSchema, type OnboardingInput } from "@/validations";

export async function signup(input: z.infer<typeof signupSchema>) {
  const { data } = await serverClient.post<unknown>(APIS.server.auth.signup, signupSchema.parse(input));
  return signupResponseSchema.parse(data).data;
}
export async function confirmSignup(input: z.infer<typeof confirmSchema>) {
  const { data } = await serverClient.post<unknown>(APIS.server.auth.confirm, confirmSchema.parse(input));
  return messageResponseSchema.parse(data);
}
export async function resendCode(email: string) {
  const { data } = await serverClient.post<unknown>(APIS.server.auth.resend, resendCodeSchema.parse({ email }));
  return messageResponseSchema.parse(data);
}
export async function getProfile(accessToken: string, signal?: AbortSignal) {
  const { data } = await serverClient.get<unknown>(APIS.server.auth.me, { headers: { Authorization: `Bearer ${accessToken}` }, signal });
  return meResponseSchema.parse(data);
}
export async function saveOnboarding(input: OnboardingInput, accessToken: string) {
  const { data } = await serverClient.post<unknown>(APIS.server.auth.onboarding, onboardingSchema.parse(input), { headers: { Authorization: `Bearer ${accessToken}` } });
  return onboardResponseSchema.parse(data).data;
}
export async function forgotPassword(email: string) {
  const { data } = await serverClient.post<unknown>(APIS.server.auth.forgotPassword, resendCodeSchema.parse({ email }));
  return messageResponseSchema.parse(data);
}
export async function resetPassword(input: z.infer<typeof resetPasswordSchema>) {
  const { data } = await serverClient.post<unknown>(APIS.server.auth.resetPassword, resetPasswordSchema.parse(input));
  return messageResponseSchema.parse(data);
}

export async function login(input: LoginInput) {
  const { data } = await authClient.post<unknown>(APIS.client.auth.login, loginSchema.parse(input));
  return loginResultSchema.parse(data);
}
