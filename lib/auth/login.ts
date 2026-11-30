import "server-only";
import { CredentialsSignin } from "next-auth";
import { signIn } from "@/auth";
import { CognitoChallengeSignin, signinMessages } from "@/lib/auth/signin-errors";
import { loginSchema, type LoginInput, type LoginChallenge } from "@/validations";

type LoginState = { ok: true } | { ok: false; message?: string; challenge?: LoginChallenge };
export async function loginCredentials(input: LoginInput): Promise<LoginState> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check your sign-in details." };
  const data = parsed.data;
  try {
    await signIn("cognito", { redirect: false, redirectTo: "/onboarding", email: data.email,
      ...(data.password ? { password: data.password } : {}),
      ...(data.challenge ? { challenge: JSON.stringify(data.challenge) } : {}),
      ...(data.code ? { code: data.code } : {}), ...(data.newPassword ? { newPassword: data.newPassword } : {}),
    });
    return { ok: true };
  } catch (error) {
    if (error instanceof CognitoChallengeSignin) return { ok: false, challenge: error.challenge };
    if (error instanceof CredentialsSignin) return { ok: false, message: signinMessages[error.code] ?? "Unable to sign in. Please try again." };
    return { ok: false, message: "Unable to sign in. Please try again." };
  }
}
