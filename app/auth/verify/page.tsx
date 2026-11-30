import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { VerifyForm } from "@/components/auth/verify-form";

async function Verify({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email } = await searchParams;
  return <AuthCard title="Verify your email" description="Enter the six-digit code sent to your email address."><VerifyForm initialEmail={email ?? ""} enabled /></AuthCard>;
}
export default function VerifyPage(props: { searchParams: Promise<{ email?: string }> }) {
  return <Suspense fallback={<p className="p-8">Loading email verification…</p>}><Verify {...props} /></Suspense>;
}
