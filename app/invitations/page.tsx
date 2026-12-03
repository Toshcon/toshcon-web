import { Suspense } from "react";
import Link from "next/link";
import { requireIdentity } from "@/lib/current-user";
import { ReceivedInvitations } from "@/components/account/received-invitations";
import { getReceivedInvitations } from "@/services/server/membership";
import { logout } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";

async function Invitations() {
  const session = await requireIdentity();
  const invitations = await getReceivedInvitations(session.accessToken);
  return <main className="mx-auto w-full max-w-3xl space-y-6 p-6 sm:py-12"><header className="flex items-center justify-between gap-4"><div><h1 className="text-2xl font-semibold">Your invitations</h1><p className="text-sm text-muted-foreground">{session.user.email}</p></div><form action={logout}><Button type="submit" variant="outline">Sign out</Button></form></header><ReceivedInvitations initial={invitations} /><Link href="/" className="text-sm text-primary underline">Back to your account</Link></main>;
}
export default function InvitationsPage() { return <Suspense fallback={<p className="p-8">Loading invitations…</p>}><Invitations /></Suspense>; }
