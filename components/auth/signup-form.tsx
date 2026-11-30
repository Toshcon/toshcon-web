"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/auth/form-field";
import { signup } from "@/services/server/auth";
import { authError } from "@/lib/auth-errors";

export function SignupForm({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const result = await signup({ name: String(form.get("name")), email: String(form.get("email")), password: String(form.get("password")) });
      if (result.confirmed) router.push(`/auth/signin?email=${encodeURIComponent(result.email)}`);
      else router.push(`/auth/verify?email=${encodeURIComponent(result.email)}`);
    } catch (failure) { setError(authError(failure)); setBusy(false); }
  }

  return <>
    {!enabled && <p role="alert" className="text-sm text-destructive">Account registration is temporarily unavailable. Please try again later.</p>}
    <form onSubmit={submit} className="space-y-4">
      <FormField label="Name" name="name" autoComplete="name" required maxLength={150} disabled={busy} />
      <FormField label="Email" name="email" type="email" autoComplete="email" required maxLength={254} disabled={busy} />
      <FormField label="Password" name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={256} disabled={busy} />
      <p className="text-xs text-muted-foreground">Use at least 8 characters, including uppercase and lowercase letters, a number, and a symbol.</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={busy || !enabled}>{busy ? "Creating account…" : "Create account"}</Button>
    </form>
    <p className="text-sm text-muted-foreground">Already registered? <Link href="/auth/signin" className="text-primary underline">Sign in</Link></p>
    <Link href="/auth/verify" className="text-sm text-primary underline">Verify an existing account</Link>
  </>;
}
