import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireIdentity, loadCurrentProfile } from "@/lib/current-user";
import { OnboardingForm } from "@/components/auth/onboarding-form";
import { logout } from "@/app/auth/actions";

async function Onboarding() {
  const session = await requireIdentity();
  const profile = await loadCurrentProfile();
  if (profile.data) redirect("/");
  return <OnboardingForm name={session.user.name ?? ""} email={session.user.email ?? ""} logout={logout} />;
}
export default function OnboardingPage() {
  return <Suspense fallback={<p className="p-8" role="status">Loading your profile…</p>}><Onboarding /></Suspense>;
}
