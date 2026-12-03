import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireIdentity, loadCurrentProfile } from "@/lib/current-user";
import { OnboardingForm } from "@/components/auth/onboarding-form";
import { logout } from "@/app/auth/actions";
import { getReceivedInvitations } from "@/services/server/membership";
import { ReceivedInvitations } from "@/components/account/received-invitations";

async function Onboarding() {
  const session = await requireIdentity();
  const profile = await loadCurrentProfile();
  if (profile.data) redirect("/");
  const invitations = await getReceivedInvitations(session.accessToken);
  if (invitations.length) return <main className="mx-auto w-full max-w-3xl space-y-6 p-6"><h1 className="text-2xl font-semibold">Join your organisation</h1><ReceivedInvitations initial={invitations} /></main>;
  return <OnboardingForm name={session.user.name ?? ""} email={session.user.email ?? ""} logout={logout} />;
}
export default function OnboardingPage() {
  return <Suspense fallback={<p className="p-8" role="status">Loading your profile…</p>}><Onboarding /></Suspense>;
}
