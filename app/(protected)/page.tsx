import { Suspense } from "react";
import Link from "next/link";
import { requireProfile } from "@/lib/current-user";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { logout } from "@/app/auth/actions";
import { GstCertificates } from "@/components/account/gst-certificates";
import { OrganisationTeam } from "@/components/account/organisation-team";
import { ReceivedInvitations } from "@/components/account/received-invitations";
import { EnquiryCheckoutLink } from "@/components/enquiries/enquiry-actions";

async function Account() {
  const profile = await requireProfile();
  return <main className="mx-auto w-full max-w-3xl space-y-6 p-6 sm:py-12">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="text-sm font-semibold text-primary">Toshcon</p><h1 className="mt-2 text-2xl font-semibold">Welcome, {profile.name}</h1></div>
      <div className="flex flex-wrap items-center gap-2">
        <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-2"><Link href="/product" className={buttonVariants()}>Products</Link><Link href="/careers" className={buttonVariants({ variant: "outline" })}>Careers</Link><EnquiryCheckoutLink /></nav>
        <form action={logout}><Button variant="outline" type="submit">Sign out</Button></form>
      </div>
    </header>
    <Card><CardHeader><CardTitle>Your account</CardTitle></CardHeader><CardContent><dl className="grid gap-5 sm:grid-cols-2">
      <div><dt className="text-sm text-muted-foreground">Email</dt><dd>{profile.email}</dd></div>
      <div><dt className="text-sm text-muted-foreground">User type</dt><dd>{profile.userType === "other" ? profile.otherUserType : profile.userType === "normal" ? "Normal user" : profile.userType.toUpperCase()}</dd></div>
      <div><dt className="text-sm text-muted-foreground">Account verification</dt><dd>{profile.isAccountVerified ? "Verified" : "Awaiting verification"}</dd></div>
      <div><dt className="text-sm text-muted-foreground">Loyalty points</dt><dd>{profile.totalLoyaltyPoints.toLocaleString("en-IN")}</dd></div>
    </dl></CardContent></Card>
    {profile.organisation && <Card><CardHeader><CardTitle>{profile.organisation.name}</CardTitle></CardHeader><CardContent className="space-y-2"><p>{profile.organisation.email}</p><p>{profile.organisation.phone}</p><p className="text-sm text-muted-foreground">{[profile.organisation.address, profile.organisation.city, profile.organisation.state, profile.organisation.pincode, profile.organisation.country].filter(Boolean).join(", ")}</p><p className="text-sm">{profile.organisation.approvalStatus === "approved" ? "Organisation approved" : profile.organisation.approvalStatus === "rejected" ? "Organisation request rejected" : "Organisation awaiting approval"}</p>{profile.organisation.rejectionReason && <div className="space-y-2 rounded-lg border border-destructive/30 p-3"><p className="text-sm font-medium">Reason for rejection</p><p className="text-sm whitespace-pre-wrap">{profile.organisation.rejectionReason}</p><p className="text-xs text-muted-foreground">Submit corrected GST certificates below to request another review.</p></div>}</CardContent></Card>}
    {profile.userType === "dealer" && profile.organisation?.isActive && <GstCertificates />}
    {profile.organisation?.isActive && profile.organisation.isVerified && profile.organisation.approvalStatus === "approved" && profile.organisationRole === "admin" && <OrganisationTeam />}
    {!profile.organisation && <ReceivedInvitations />}
  </main>;
}
export default function Home() { return <Suspense fallback={<p className="p-8">Loading your account…</p>}><Account /></Suspense>; }
