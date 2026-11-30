"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/auth/form-field";
import { confirmSignup, resendCode } from "@/services/server/auth";
import { authError } from "@/lib/auth-errors";

export function VerifyForm({ initialEmail, enabled }: { initialEmail: string; enabled: boolean }) {
  const [email, setEmail] = useState(initialEmail);
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [resendAt, setResendAt] = useState(0);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      await confirmSignup({ email, code: String(form.get("code")) });
      setVerified(true);
    } catch (failure) { setError(authError(failure)); }
    finally { setBusy(false); }
  }
  async function resend() {
    if (Date.now() < resendAt) { setMessage("Please wait a minute before requesting another code."); return; }
    setBusy(true); setError(""); setMessage("");
    try { await resendCode(email); setMessage("A new verification code has been sent."); setResendAt(Date.now() + 60_000); }
    catch (failure) { setError(authError(failure)); }
    finally { setBusy(false); }
  }
  if (verified) return <div className="space-y-4">
    <p role="status" className="text-sm">Email verified. Sign in to choose your user type and finish setting up your account.</p>
    <Button className="w-full" render={<Link href={`/auth/signin?email=${encodeURIComponent(email)}`} />}>Continue to sign in</Button>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
  return <>
    {!enabled && <p role="alert" className="text-sm text-destructive">Email verification is temporarily unavailable. Please try again later.</p>}
    <form onSubmit={submit} className="space-y-4">
      <FormField label="Email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} disabled={busy} />
      <FormField label="Verification code" name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} required disabled={busy} />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {message && <p role="status" className="text-sm">{message}</p>}
      <Button type="submit" className="w-full" disabled={busy || !enabled}>{busy ? "Verifying…" : "Verify email"}</Button>
      <Button type="button" variant="outline" className="w-full" disabled={busy || !enabled || !email} onClick={resend}>Resend code</Button>
    </form>
    <Link href="/auth/signin" className="text-sm text-primary underline">Back to sign in</Link>
  </>;
}
