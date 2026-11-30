"use client";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function AccountError({ reset }: { error: Error; reset: () => void }) {
  return <main className="mx-auto flex max-w-md flex-1 flex-col justify-center gap-4 p-6"><h1 className="text-xl font-semibold">Unable to load your account</h1><p className="text-sm text-muted-foreground">Please try again. If your account is inactive, contact support.</p><Button onClick={reset}>Retry</Button><Link className="text-sm text-primary underline" href="/auth/signin">Back to sign in</Link></main>;
}
