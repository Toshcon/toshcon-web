import { CredentialsSignin } from "next-auth";
import type { LoginChallenge } from "@/validations";

export class CognitoChallengeSignin extends CredentialsSignin {
  code = "challenge_required";
  constructor(public challenge: LoginChallenge) { super(); }
}
export class CognitoSigninError extends CredentialsSignin {
  constructor(code: string) { super(); this.code = code; }
}
export const signinMessages: Record<string, string> = {
  credentials: "Incorrect email or password.",
  invalid_credentials: "Incorrect email or password, or the sign-in session has expired.",
  email_unverified: "Verify your email before signing in.",
  password_reset_required: "Reset your password before signing in.",
  rate_limited: "Too many attempts. Please try again later.",
  verification_failed: "The code or new password was not accepted. Check it and try again.",
  service_unavailable: "Sign-in is temporarily unavailable. Please try again later.",
};
