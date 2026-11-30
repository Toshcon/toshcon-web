import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import axios from "axios";
import { serverEnv } from "@/env.server";
import { updateCognitoToken } from "@/lib/auth/token-session";
import { CognitoChallengeSignin, CognitoSigninError } from "@/lib/auth/signin-errors";
import { authenticate, refreshSession, revokeSession } from "@/services/server/session";
import { loginSchema } from "@/validations";

const secureCookies = new URL(serverEnv.AUTH_URL).protocol === "https:";

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: serverEnv.AUTH_SECRET,
  cookies: {
    sessionToken: {
      name: `${secureCookies ? "__Secure-" : ""}toshcon-client.session-token`,
      options: { httpOnly: true, sameSite: "lax", path: "/", secure: secureCookies },
    },
  },
  providers: [Credentials({
    id: "cognito", name: "Cognito",
    credentials: { email: {}, password: {}, challenge: {}, code: {}, newPassword: {} },
    async authorize(credentials) {
      let challenge;
      try { challenge = credentials.challenge ? JSON.parse(String(credentials.challenge)) : undefined; }
      catch { return null; }
      const parsed = loginSchema.safeParse({ email: credentials.email,
        ...(credentials.password ? { password: credentials.password } : {}),
        ...(challenge ? { challenge } : {}), ...(credentials.code ? { code: credentials.code } : {}),
        ...(credentials.newPassword ? { newPassword: credentials.newPassword } : {}),
      });
      if (!parsed.success) return null;
      let result;
      try { result = await authenticate(parsed.data); }
      catch (error) {
        if (axios.isAxiosError(error)) {
          const status = error.response?.status;
          const code = status === 401 ? "invalid_credentials" : status === 403 ? "email_unverified"
            : status === 409 ? "password_reset_required" : status === 429 ? "rate_limited"
              : status === 400 ? "verification_failed" : "service_unavailable";
          throw new CognitoSigninError(code);
        }
        throw new CognitoSigninError("service_unavailable");
      }
      if (result.kind === "challenge") throw new CognitoChallengeSignin(result.challenge);
      return { ...result.user, accessToken: result.accessToken, refreshToken: result.refreshToken,
        accessTokenExpires: Math.floor(Date.now() / 1000) + result.expiresIn };
    },
  })],
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/auth/signin", error: "/auth/signin" },
  callbacks: {
    signIn({ user }) { return user.emailVerified === true; },
    async jwt({ token, user }) {
      if (user?.accessToken) return { ...token, sub: user.id, accessToken: user.accessToken,
        refreshToken: user.refreshToken, accessTokenExpires: user.accessTokenExpires, error: undefined };
      return updateCognitoToken(token, null, refreshSession);
    },
    session({ session, token }) {
      session.user.id = token.sub!;
      session.accessToken = token.accessToken;
      session.error = token.error;
      return session;
    },
  },
  events: {
    async signOut(message) {
      if ("token" in message && message.token?.refreshToken) {
        try { await revokeSession(message.token.refreshToken); }
        catch { /* Local sign-out must still finish if Cognito is unavailable. */ }
      }
    },
  },
  logger: {
    // Never log request bodies, credentials, tokens, or challenge sessions.
    error(error) { console.error("Authentication failed:", error.name); },
  },
});
