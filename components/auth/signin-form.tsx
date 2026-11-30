"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/auth/form-field";
import { login } from "@/services/server/auth";
import type { LoginChallenge } from "@/validations";

export function SigninForm({ initialEmail = "", initialError = false }: { initialEmail?: string; initialError?: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [challenge, setChallenge] = useState<LoginChallenge>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError ? "Unable to sign in. Please try again." : "");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const result = await login({ email, ...(challenge ? { challenge,
        ...(challenge.name === "NEW_PASSWORD_REQUIRED" ? { newPassword: String(form.get("newPassword")) } : { code: String(form.get("code")) }),
      } : { password: String(form.get("password")) }) });
      if (result.ok) {
        formElement.reset(); setEmail(""); setChallenge(undefined); setBusy(false);
        router.replace("/onboarding"); router.refresh(); return;
      }
      if (result.challenge) setChallenge(result.challenge);
      else setError(result.message ?? "Unable to sign in.");
    } catch { setError("Unable to connect. Please try again."); }
    setBusy(false);
  }
  return <>
    <form onSubmit={submit} className="space-y-4">
      <FormField label="Email" name="email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} disabled={busy || Boolean(challenge)} />
      {!challenge && <FormField label="Password" name="password" type="password" autoComplete="current-password" required maxLength={256} disabled={busy} />}
      {challenge?.name === "NEW_PASSWORD_REQUIRED" && <><p className="text-sm text-muted-foreground">Choose a new password to finish signing in.</p><FormField label="New password" name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={256} required disabled={busy} /></>}
      {challenge && challenge.name !== "NEW_PASSWORD_REQUIRED" && <><p className="text-sm text-muted-foreground">{challenge.name === "SOFTWARE_TOKEN_MFA" ? "Enter the code from your authenticator app." : "Enter the sign-in code sent to your registered contact."}</p><FormField label="Verification code" name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} required disabled={busy} /></>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={busy}>{busy ? "Signing in…" : challenge ? "Complete sign-in" : "Sign in"}</Button>
      {challenge && <Button type="button" variant="outline" className="w-full" disabled={busy} onClick={() => { setChallenge(undefined); setError(""); }}>Start again</Button>}
    </form>
    <Link href="/auth/forgot-password" className="text-sm text-primary underline">Forgot password?</Link>
    <p className="text-sm">New to Toshcon? <Link href="/auth/signup" className="text-primary underline">Create an account</Link></p>
    <Link href={`/auth/verify${email ? `?email=${encodeURIComponent(email)}` : ""}`} className="text-sm text-primary underline">Verify your email</Link>
  </>;
}
