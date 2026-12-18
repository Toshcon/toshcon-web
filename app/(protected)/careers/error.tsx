"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CareersError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col items-center gap-4 px-6 py-16 text-center">
      <h1 className="text-xl font-semibold">Unable to load job postings</h1>
      <p className="text-sm text-muted-foreground">Please try again in a moment.</p>
      <Button onClick={reset}>Try again</Button>
      <Link href="/" className="text-sm text-primary hover:underline">Back to your account</Link>
    </main>
  );
}
