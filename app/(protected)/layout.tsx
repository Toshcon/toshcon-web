import { Suspense } from "react";
import { requireProfile } from "@/lib/current-user";
import { EnquiryProvider } from "@/components/enquiries/enquiry-provider";

async function ProtectedContent({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile();
  return <EnquiryProvider key={profile.id}>{children}</EnquiryProvider>;
}
export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p className="p-8" role="status">Loading your account…</p>}><ProtectedContent>{children}</ProtectedContent></Suspense>;
}
