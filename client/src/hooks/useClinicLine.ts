import { useLocation } from "wouter";
import {
  pageLineUrl,
  resolveClinicKey,
  type CaseClinicSource,
  type ClinicKey,
} from "@/lib/clinicLine";

/** LINE account for the current page. `fallback` is used when the page is not tied to one clinic. */
export function usePageLineUrl(fallback: string, caseContent?: CaseClinicSource | null): {
  clinic: ClinicKey | null;
  lineUrl: string;
} {
  const [location] = useLocation();
  const clinic = resolveClinicKey(location, caseContent ?? undefined);
  return { clinic, lineUrl: pageLineUrl(location, fallback, caseContent ?? undefined) };
}
