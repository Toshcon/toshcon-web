"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ProductError({ reset }: { error: Error; reset: () => void }) {
  return <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-xl border bg-card p-8 text-center"><h1 className="text-xl font-semibold">Unable to load products</h1><p className="text-sm text-muted-foreground">Please try again in a moment.</p><Button onClick={reset}>Try again</Button><Link href="/product" className="text-sm text-primary hover:underline">Back to products</Link></div>;
}
