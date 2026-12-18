import type { Metadata } from "next";
import { Suspense } from "react";
import { JobOpportunities } from "@/components/careers/job-opportunities";
import { getCareers } from "@/services/server/careers";

export const metadata: Metadata = {
  title: "Careers | Toshcon",
  description: "Explore career opportunities at Toshcon.",
};

async function Careers() {
  return <JobOpportunities jobs={await getCareers()} />;
}

export default function CareersPage() {
  return (
    <Suspense fallback={<main className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8"><p role="status" className="rounded-xl border p-8 text-sm">Loading job opportunities…</p></main>}>
      <Careers />
    </Suspense>
  );
}
