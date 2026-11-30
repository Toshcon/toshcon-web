"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/auth/form-field";
import { forgotPassword, resetPassword } from "@/services/server/auth";
import { authError } from "@/lib/auth-errors";

export function ResetPasswordForm() {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "code" | "complete">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      if (step === "email") {
        const result = await forgotPassword(email); setMessage(result.message); setStep("code");
      } else {
        await resetPassword({ email, code: String(form.get("code")), password: String(form.get("password")) });
        setStep("complete");
      }
    } catch (failure) { setError(authError(failure)); }
    finally { setBusy(false); }
  }
  return <>
    {step === "complete" ? <p role="status" className="text-sm">Your password has been updated. You can now sign in.</p> : <form onSubmit={submit} className="space-y-4">
      <FormField label="Email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} disabled={busy || step === "code"} />
      {step === "code" && <>
        <p role="status" className="text-sm text-muted-foreground">{message}</p>
        <FormField label="Reset code" name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} minLength={6} required disabled={busy} />
        <FormField label="New password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={256} required disabled={busy} />
      </>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={busy}>{busy ? "Please wait…" : step === "email" ? "Send reset code" : "Reset password"}</Button>
      {step === "code" && <Button type="button" variant="outline" className="w-full" disabled={busy} onClick={() => { setStep("email"); setError(""); }}>Change email or request another code</Button>}
    </form>}
    <Link href={`/auth/signin${email ? `?email=${encodeURIComponent(email)}` : ""}`} className="text-sm text-primary underline">Back to sign in</Link>
  </>;
}
