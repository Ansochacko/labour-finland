"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CalculatorForm } from "@/components/calculator-form";

function queryNumber(value: string | null, max: number) {
  if (!value || !/^\d+(\.\d{1,2})?$/.test(value)) return undefined;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > max) return undefined;
  return value;
}

/**
 * Reads ?hourly_wage= and ?hours= in the browser so /calculator can be
 * prerendered as a static page with its metadata in <head>.
 */
function FormWithQuery() {
  const params = useSearchParams();
  return (
    <CalculatorForm
      presetHourly={queryNumber(params.get("hourly_wage"), 500)}
      presetHours={queryNumber(params.get("hours"), 168)}
    />
  );
}

export function CalculatorFormFromQuery() {
  return (
    <Suspense fallback={<CalculatorForm />}>
      <FormWithQuery />
    </Suspense>
  );
}
