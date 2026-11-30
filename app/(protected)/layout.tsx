import { Suspense } from "react";
import { requireProfile } from "@/lib/current-user";

async function ProtectedContent({ children }: { children: React.ReactNode }) {
  await requireProfile();
  return children;
}
export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p className="p-8" role="status">Loading your account…</p>}><ProtectedContent>{children}</ProtectedContent></Suspense>;
}
