/**
 * JSON-LD built only from facts the site already states.
 * Omitted on purpose (TODO owner): 衛福部醫事機構代碼、未確認的登記名稱、
 * aggregateRating（舊程式曾寫 4.8／326 則，頁面上沒有這組數字）。
 * 北大院 openingHours 沿用既有時段，尚未經院方確認。
 */

import { BRAND, FAQ_ITEMS, LINE_BY_APPLE } from "./constants";
import {
  BEIDA_AESTHETIC,
  BEIDA_CLINIC,
  CLINIC_FACTS,
  NANJING_CLINIC,
  type ClinicFact,
} from "./clinicFacts";
import { getCaseBySlug } from "./caseDetails";
import { getDoctorBySlug } from "./doctorDetails";
import { getTreatmentBySlug } from "./treatmentDetails";

export interface SchemaContext {
  siteBase: string;
  basePath?: string;
}

type Json = Record<string, unknown>;

function trimBase(siteBase: string): string {
  return siteBase.replace(/\/$/, "");
}

export function absoluteRoute(route: string, ctx: SchemaContext): string {
  const base = trimBase(ctx.siteBase);
  if (!route || route === "/") return `${base}/`;
  const path = (route.startsWith("/") ? route : `/${route}`).replace(/\/+$/, "");
  return `${base}${path}/`;
}

function assetUrl(assetPath: string, ctx: SchemaContext): string {
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  let path = assetPath.startsWith("/") ? assetPath : `/${assetPath}`;
  const basePath = (ctx.basePath || "").replace(/\/$/, "");
  if (basePath && path.startsWith(basePath)) {
    path = path.slice(basePath.length) || "/";
    if (!path.startsWith("/")) path = `/${path}`;
  }
  return `${trimBase(ctx.siteBase)}${path}`;
}

function orgId(ctx: SchemaContext): string {
  return `${trimBase(ctx.siteBase)}/#org`;
}

function clinicId(clinic: ClinicFact, ctx: SchemaContext): string {
  return `${absoluteRoute(`/clinic/${clinic.slug}`, ctx)}#${clinic.fragment}`;
}

function hoursLd(clinic: ClinicFact) {
  return clinic.hoursSpec.map((spec) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: spec.dayOfWeek,
    opens: spec.opens,
    closes: spec.closes,
  }));
}

function postalAddress(clinic: ClinicFact): Json {
  return {
    "@type": "PostalAddress",
    streetAddress: clinic.streetAddress,
    addressLocality: clinic.addressLocality,
    addressRegion: clinic.addressRegion,
    ...(clinic.postalCode ? { postalCode: clinic.postalCode } : {}),
    addressCountry: "TW",
  };
}

function clinicNode(clinic: ClinicFact, ctx: SchemaContext): Json {
  return {
    "@type": "MedicalClinic",
    "@id": clinicId(clinic, ctx),
    name: clinic.name,
    alternateName: clinic.alternateName,
    url: absoluteRoute(`/clinic/${clinic.slug}`, ctx),
    telephone: clinic.telephone,
    address: postalAddress(clinic),
    geo: {
      "@type": "GeoCoordinates",
      latitude: clinic.geo.latitude,
      longitude: clinic.geo.longitude,
    },
    openingHoursSpecification: hoursLd(clinic),
    parentOrganization: { "@id": orgId(ctx) },
  };
}

function organizationNode(ctx: SchemaContext): Json {
  return {
    "@type": "MedicalOrganization",
    "@id": orgId(ctx),
    name: BRAND.name,
    alternateName: [BRAND.legalName, "蘋果樹醫學總院 Dr. Apple Tree", BRAND.nameEn],
    url: absoluteRoute("/", ctx),
    telephone: NANJING_CLINIC.telephone,
    sameAs: [
      "https://www.facebook.com/drappletree",
      "https://www.instagram.com/drappletree",
      "https://www.youtube.com/@drappletree",
      "https://lin.ee/vvMGVlN",
      "https://lin.ee/aNqmtP7",
      LINE_BY_APPLE.nanjing.lineUrl,
      LINE_BY_APPLE.beida.lineUrl,
    ],
    subOrganization: CLINIC_FACTS.map((clinic) => ({ "@id": clinicId(clinic, ctx) })),
  };
}

function faqNode(): Json {
  return {
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

function breadcrumb(items: { name: string; route: string }[], ctx: SchemaContext): Json {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteRoute(item.route, ctx),
    })),
  };
}

function graph(nodes: Json[]): Json {
  return { "@context": "https://schema.org", "@graph": nodes };
}

function normalizeRoute(routePath: string): string {
  const bare = routePath.split("?")[0].split("#")[0];
  if (!bare || bare === "/") return "/";
  const withSlash = bare.startsWith("/") ? bare : `/${bare}`;
  return withSlash.replace(/\/+$/, "") || "/";
}

export function buildRouteJsonLd(routePath: string, ctx: SchemaContext): Json | null {
  const route = normalizeRoute(routePath);

  if (
    route === "/" ||
    route === "/about" ||
    route === "/contact" ||
    route === "/locations" ||
    route === "/faq"
  ) {
    const nodes: Json[] = [
      organizationNode(ctx),
      ...CLINIC_FACTS.map((clinic) => clinicNode(clinic, ctx)),
      {
        "@type": "WebSite",
        name: BRAND.name,
        url: absoluteRoute("/", ctx),
      },
    ];
    if (route === "/" || route === "/faq") nodes.push(faqNode());
    return graph(nodes);
  }

  if (route === "/clinic") {
    return graph([
      organizationNode(ctx),
      ...CLINIC_FACTS.map((clinic) => clinicNode(clinic, ctx)),
      breadcrumb(
        [
          { name: "首頁", route: "/" },
          { name: "院所據點", route: "/clinic" },
        ],
        ctx,
      ),
    ]);
  }

  if (route === "/clinic/nanjing" || route === "/clinic/beida") {
    const clinics =
      route === "/clinic/nanjing" ? [NANJING_CLINIC] : [BEIDA_CLINIC, BEIDA_AESTHETIC];
    return graph([
      organizationNode(ctx),
      ...clinics.map((clinic) => clinicNode(clinic, ctx)),
      breadcrumb(
        [
          { name: "首頁", route: "/" },
          { name: "院所據點", route: "/clinic" },
          { name: clinics[0].name, route },
        ],
        ctx,
      ),
    ]);
  }

  const treatmentMatch = route.match(/^\/treatment\/([^/]+)$/);
  if (treatmentMatch) {
    const treatment = getTreatmentBySlug(treatmentMatch[1]);
    if (!treatment) return null;
    return graph([
      organizationNode(ctx),
      {
        "@type": "MedicalProcedure",
        name: treatment.title,
        description: treatment.metaDescription,
        url: absoluteRoute(route, ctx),
        image: assetUrl(treatment.heroImage, ctx),
        provider: { "@id": orgId(ctx) },
      },
      breadcrumb(
        [
          { name: "首頁", route: "/" },
          { name: treatment.category, route: "/services" },
          { name: treatment.title, route },
        ],
        ctx,
      ),
    ]);
  }

  const doctorMatch = route.match(/^\/doctor\/([^/]+)$/);
  if (doctorMatch) {
    const doctor = getDoctorBySlug(doctorMatch[1]);
    if (!doctor) return null;
    const id = `${absoluteRoute(route, ctx)}#physician`;
    const worksFor =
      doctor.clinicSlug === "nanjing"
        ? { "@type": "MedicalClinic", "@id": clinicId(NANJING_CLINIC, ctx), name: NANJING_CLINIC.name }
        : doctor.clinicSlug === "beida"
          ? { "@type": "MedicalClinic", "@id": clinicId(BEIDA_CLINIC, ctx), name: BEIDA_CLINIC.name }
          : { "@type": "MedicalOrganization", "@id": orgId(ctx), name: "蘋果樹醫美" };
    return graph([
      organizationNode(ctx),
      {
        "@type": ["Physician", "Person"],
        "@id": id,
        name: doctor.name,
        ...(doctor.alias ? { alternateName: doctor.alias } : {}),
        jobTitle: doctor.subtitle ? [doctor.title, doctor.subtitle] : doctor.title,
        description: doctor.metaDescription,
        ...(doctor.specialty ? { medicalSpecialty: doctor.specialty } : {}),
        ...(doctor.credentials.length
          ? {
              hasCredential: doctor.credentials.map((name) => ({
                "@type": "EducationalOccupationalCredential",
                name,
              })),
            }
          : {}),
        url: absoluteRoute(route, ctx),
        image: assetUrl(doctor.image, ctx),
        worksFor,
      },
      breadcrumb(
        [
          { name: "首頁", route: "/" },
          { name: "醫療團隊", route: "/doctors" },
          { name: doctor.name, route },
        ],
        ctx,
      ),
    ]);
  }

  const caseMatch = route.match(/^\/case\/([^/]+)$/);
  if (caseMatch) {
    const story = getCaseBySlug(caseMatch[1]);
    if (!story) return null;
    const iso = /^\d{4}\/\d{2}\/\d{2}$/.test(story.date) ? story.date.replace(/\//g, "-") : undefined;
    return graph([
      {
        "@type": "Article",
        headline: story.title,
        description: story.subtitle,
        image: assetUrl(story.mainImage, ctx),
        ...(iso ? { datePublished: iso, dateModified: iso } : {}),
        url: absoluteRoute(route, ctx),
        author: { "@id": orgId(ctx) },
        publisher: { "@id": orgId(ctx) },
      },
      organizationNode(ctx),
      breadcrumb(
        [
          { name: "首頁", route: "/" },
          { name: "真實案例", route: "/cases" },
          { name: story.title, route },
        ],
        ctx,
      ),
    ]);
  }

  return graph([
    organizationNode(ctx),
    {
      "@type": "WebPage",
      name: BRAND.name,
      url: absoluteRoute(route, ctx),
    },
  ]);
}
