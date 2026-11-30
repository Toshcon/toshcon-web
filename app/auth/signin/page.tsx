import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { SigninForm } from "@/components/auth/signin-form";

async function Signin({ searchParams }: { searchParams: Promise<{ error?: string; email?: string }> }) {
  const { error, email } = await searchParams;
  return <AuthCard title="Sign in" description="Enter your email and password to access your Toshcon account."><SigninForm initialEmail={typeof email === "string" ? email : ""} initialError={Boolean(error)} /></AuthCard>;
}
export default function SigninPage(props: { searchParams: Promise<{ error?: string; email?: string }> }) {
  return <Suspense fallback={<p className="p-8">Loading sign-in…</p>}><Signin {...props} /></Suspense>;
}
