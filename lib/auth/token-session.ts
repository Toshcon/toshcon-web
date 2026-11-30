import type { Account } from "next-auth";
import type { JWT } from "next-auth/jwt";
import { z } from "zod";

const refreshedTokenSchema = z.object({
  access_token: z.string().min(1), expires_in: z.number().positive(), refresh_token: z.string().min(1).optional(),
});

export async function updateCognitoToken(
  token: JWT,
  account: Account | null,
  exchange: (refreshToken: string) => Promise<unknown>,
  now = Date.now(),
): Promise<JWT> {
  if (account) {
    return { ...token, accessToken: account.access_token, refreshToken: account.refresh_token,
      accessTokenExpires: account.expires_at ?? 0, error: undefined };
  }
  if (token.accessToken && now < ((token.accessTokenExpires ?? 0) - 60) * 1000) return token;
  if (!token.refreshToken) return { ...token, accessToken: undefined, error: "RefreshTokenError" };
  try {
    const refreshed = refreshedTokenSchema.parse(await exchange(token.refreshToken));
    return { ...token, accessToken: refreshed.access_token, accessTokenExpires: Math.floor(now / 1000) + refreshed.expires_in,
      refreshToken: refreshed.refresh_token ?? token.refreshToken, error: undefined };
  } catch {
    return { ...token, accessToken: undefined, error: "RefreshTokenError" };
  }
}
