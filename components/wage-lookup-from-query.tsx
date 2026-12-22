"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { WageLookup } from "@/components/wage-lookup";

/**
 * Reads ?q= in the browser so /wages can be prerendered as a static page.
 * Reading searchParams on the server made the route dynamic, and Next.js
 * then streamed the title, description and canonical tags into <body>
 * for crawlers that are not on its limited-bot list.
 */
function LookupWithQuery() {
  const q = (useSearchParams().get("q") ?? "").slice(0, 80);
  return <WageLookup key={q} initialQuery={q} />;
}

export function WageLookupFromQuery() {
  return (
    <Suspense fallback={<WageLookup />}>
      <LookupWithQuery />
    </Suspense>
  );
}
