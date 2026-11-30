import { Suspense } from "react";
import { requireProfile } from "@/lib/current-user";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { logout } from "@/app/auth/actions";

async function Account() {
  const profile = await requireProfile();
  return <main className="mx-auto w-full max-w-3xl space-y-6 p-6 sm:py-12">
    <header className="flex items-start justify-between gap-4"><div><p className="text-sm font-semibold text-primary">Toshcon</p><h1 className="mt-2 text-2xl font-semibold">Welcome, {profile.name}</h1></div><form action={logout}><Button variant="outline" type="submit">Sign out</Button></form></header>
    <Card><CardHeader><CardTitle>Your account</CardTitle></CardHeader><CardContent><dl className="grid gap-5 sm:grid-cols-2">
      <div><dt className="text-sm text-muted-foreground">Email</dt><dd>{profile.email}</dd></div>
      <div><dt className="text-sm text-muted-foreground">User type</dt><dd>{profile.userType === "other" ? profile.otherUserType : profile.userType === "normal" ? "Normal user" : profile.userType.toUpperCase()}</dd></div>
      <div><dt className="text-sm text-muted-foreground">Account verification</dt><dd>{profile.isAccountVerified ? "Verified" : "Awaiting verification"}</dd></div>
      <div><dt className="text-sm text-muted-foreground">Loyalty points</dt><dd>{profile.totalLoyaltyPoints.toLocaleString("en-IN")}</dd></div>
    </dl></CardContent></Card>
    {profile.organisation && <Card><CardHeader><CardTitle>{profile.organisation.name}</CardTitle></CardHeader><CardContent className="space-y-2"><p>{profile.organisation.email}</p><p>{profile.organisation.phone}</p><p className="text-sm text-muted-foreground">{[profile.organisation.address, profile.organisation.city, profile.organisation.state, profile.organisation.pincode, profile.organisation.country].filter(Boolean).join(", ")}</p><p className="text-sm">{profile.organisation.isVerified ? "Organisation verified" : "Organisation awaiting verification"}</p></CardContent></Card>}
  </main>;
}
export default function Home() { return <Suspense fallback={<p className="p-8">Loading your account…</p>}><Account /></Suspense>; }
