/**
 * Which clinic a page belongs to, and which LINE account its CTAs should open.
 *
 * Clinic pages (/clinic/nanjing, /clinic/beida) are explicit.
 * A treatment page is tied only when an NHI service already names one clinic
 * and that service's detail slug is this page.
 * A doctor page is tied only when the published title/credentials name exactly
 * one clinic. A case is tied only when its title, category, or tags do.
 * Anything else stays unset so general pages keep their existing LINE.
 */
import { BASE_URL } from "./basePath";
import { DOCTORS, LINE_BY_APPLE, NHI_SERVICES } from "./constants";
import { getDoctorBySlug } from "./doctorDetails";
import { getTreatmentSlug } from "./treatmentSlugMap";

export type ClinicKey = "nanjing" | "beida";

export interface DoctorClinicSource {
  title?: string;
  subtitle?: string;
  credentials?: readonly string[];
}

export interface CaseClinicSource {
  title?: string;
  subtitle?: string;
  category?: string;
  treatment?: string;
  tags?: readonly string[];
}

export interface FloatingLineCopy {
  label: string;
  trackClinic: string;
  /** Without the 手機 / 桌面 suffix already used in data-track-button. */
  trackButton: string;
}

export interface NavbarLineCopy {
  label: string;
  mobileLabel: string;
  trackClinic: string;
  trackButton: string;
  mobileTrackButton: string;
  ariaLabel: string;
  mobileAriaLabel: string;
}

export function normalizeSitePath(pathname: string, base = BASE_URL): string {
  const withoutQuery = pathname.split("#")[0]?.split("?")[0] ?? "";
  let path = withoutQuery.startsWith("/") ? withoutQuery : `/${withoutQuery}`;
  const basePath = base.replace(/\/$/, "");
  if (basePath && basePath !== "/" && (path === basePath || path.startsWith(`${basePath}/`))) {
    path = path.slice(basePath.length) || "/";
  }
  if (!path.startsWith("/")) path = `/${path}`;
  return path.replace(/\/+$/, "") || "/";
}

/** Exactly one of 南京 / 北大. Both or neither means the page is not clinic-specific. */
export function clinicKeyFromLocationLabel(label: string): ClinicKey | null {
  const nanjing = label.includes("南京");
  const beida = label.includes("北大");
  if (nanjing && !beida) return "nanjing";
  if (beida && !nanjing) return "beida";
  return null;
}

export function clinicKeyFromDoctorFields(doctor: DoctorClinicSource): ClinicKey | null {
  return clinicKeyFromLocationLabel(
    [doctor.title, doctor.subtitle, ...(doctor.credentials ?? [])].filter(Boolean).join("\n"),
  );
}

export function clinicKeyForCaseContent(caseContent: CaseClinicSource): ClinicKey | null {
  return clinicKeyFromLocationLabel(
    [
      caseContent.title,
      caseContent.subtitle,
      caseContent.category,
      caseContent.treatment,
      ...(caseContent.tags ?? []),
    ]
      .filter(Boolean)
      .join("\n"),
  );
}

function decodeSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function clinicKeyForTreatmentSlug(slug: string): ClinicKey | null {
  const clinics = new Set<ClinicKey>();
  for (const service of NHI_SERVICES) {
    if (getTreatmentSlug(service.name) !== slug) continue;
    const clinic = clinicKeyFromLocationLabel(service.location);
    if (clinic) clinics.add(clinic);
  }
  if (clinics.size !== 1) return null;
  return [...clinics][0];
}

function clinicKeyForDoctorSlug(slug: string): ClinicKey | null {
  const clinics = new Set<ClinicKey>();
  const card = DOCTORS.find((doctor) => doctor.slug === slug);
  const detail = getDoctorBySlug(slug);
  if (card) {
    const clinic = clinicKeyFromDoctorFields(card);
    if (clinic) clinics.add(clinic);
  }
  if (detail) {
    const clinic = clinicKeyFromDoctorFields(detail);
    if (clinic) clinics.add(clinic);
  }
  if (clinics.size !== 1) return null;
  return [...clinics][0];
}

/** Clinic implied by the URL alone. Case pages need their content passed separately. */
export function clinicKeyFromPath(pathname: string, base = BASE_URL): ClinicKey | null {
  const path = normalizeSitePath(pathname, base);
  const clinicPage = path.match(/^\/clinic\/(nanjing|beida)(?:\/|$)/);
  if (clinicPage) return clinicPage[1] as ClinicKey;

  const treatment = path.match(/^\/treatment\/([^/]+)/);
  if (treatment) return clinicKeyForTreatmentSlug(decodeSegment(treatment[1]));

  const doctor = path.match(/^\/doctor\/([^/]+)/);
  if (doctor) return clinicKeyForDoctorSlug(decodeSegment(doctor[1]));

  return null;
}

export function resolveClinicKey(
  pathname: string,
  caseContent?: CaseClinicSource,
  base = BASE_URL,
): ClinicKey | null {
  return clinicKeyFromPath(pathname, base) ?? (caseContent ? clinicKeyForCaseContent(caseContent) : null);
}

export function lineForClinic(clinic: ClinicKey) {
  return LINE_BY_APPLE[clinic];
}

/** fallback is the link the button already uses on pages that are not clinic-specific. */
export function lineUrlForClinic(clinic: ClinicKey | null, fallback: string): string {
  return clinic ? lineForClinic(clinic).lineUrl : fallback;
}

/**
 * Home keeps the existing rule: the floating LINE button appears after 400px of scroll.
 * A clinic page is often shorter than that, so the button is shown immediately there.
 */
export function shouldShowFloatingLine(clinic: ClinicKey | null, scrollY: number): boolean {
  return clinic !== null || scrollY > 400;
}

export function pageLineUrl(
  pathname: string,
  fallback: string,
  caseContent?: CaseClinicSource,
  base = BASE_URL,
): string {
  return lineUrlForClinic(resolveClinicKey(pathname, caseContent, base), fallback);
}

/**
 * Floating CTA copy. Null and Beida keep the existing「北大Line 諮詢」label.
 * Nanjing replaces it so the visible text matches the link.
 */
export function floatingLineCopy(clinic: ClinicKey | null): FloatingLineCopy {
  if (clinic === "nanjing") {
    return {
      label: "南京Line 諮詢",
      trackClinic: "南京旗艦",
      trackButton: "南京旗艦｜LINE 諮詢｜FloatingCTA",
    };
  }
  return {
    label: "北大Line 諮詢",
    trackClinic: "北大",
    trackButton: "北大｜LINE 諮詢｜FloatingCTA",
  };
}

/**
 * Navbar copy. Null and Nanjing keep the existing「南京 LINE」label.
 * Beida replaces it so the visible text matches the link.
 */
export function navbarLineCopy(clinic: ClinicKey | null): NavbarLineCopy {
  if (clinic === "beida") {
    return {
      label: "北大 LINE",
      mobileLabel: "北大 LINE 立即預約",
      trackClinic: "北大",
      trackButton: "北大｜LINE 預約｜Navbar",
      mobileTrackButton: "北大｜LINE 立即預約｜Navbar手機",
      ariaLabel: "北大 LINE 預約",
      mobileAriaLabel: "北大 LINE 立即預約",
    };
  }
  return {
    label: "南京 LINE",
    mobileLabel: "南京 LINE 立即預約",
    trackClinic: "南京旗艦",
    trackButton: "南京旗艦｜LINE 預約｜Navbar",
    mobileTrackButton: "南京旗艦｜LINE 立即預約｜Navbar手機",
    ariaLabel: "南京旗艦 LINE 預約",
    mobileAriaLabel: "南京旗艦 LINE 立即預約",
  };
}
