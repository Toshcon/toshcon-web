import "server-only";
import { APIS } from "@/constants/apis";
import { serverClient } from "@/lib/axios/clients";
import { loginSchema, loginResponseSchema, refreshResponseSchema, type LoginInput } from "@/validations";

export async function authenticate(input: LoginInput) {
  const { data } = await serverClient.post<unknown>(APIS.server.auth.login, loginSchema.parse(input));
  return loginResponseSchema.parse(data).data;
}
export async function refreshSession(refreshToken: string) {
  const { data } = await serverClient.post<unknown>(APIS.server.auth.refresh, { refreshToken });
  return refreshResponseSchema.parse(data).data;
}
export async function revokeSession(refreshToken: string) {
  await serverClient.post(APIS.server.auth.logout, { refreshToken });
}
