/*
 * SchemaOrg — 結構化資料 (JSON-LD)
 * Outputs Schema.org markup for:
 * - MedicalBusiness (clinic info)
 * - LocalBusiness (2 locations)
 * - FAQPage (homepage FAQ)
 * - MedicalProcedure (per treatment page)
 * - Article (per case page)
 */

import { IMAGES } from "@/lib/imageAssets";
import { absoluteAssetUrl, absoluteSiteUrl, getSiteBase, getSiteOrigin } from "@/lib/siteUrl";
import { buildRouteJsonLd } from "@/lib/structuredData";

function schemaContext() {
  const siteBase = getSiteBase();
  const origin = getSiteOrigin();
  const basePath = siteBase.startsWith(origin) ? siteBase.slice(origin.length) : "";
  return { siteBase, basePath };
}

export function JsonLd({ path }: { path: string }) {
  const data = buildRouteJsonLd(path, schemaContext());
  if (!data) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function HomepageSchema() {
  return <JsonLd path="/" />;
}

// FAQ schema for homepage FAQ section
interface FAQItem {
  question: string;
  answer: string;
}

export function FAQSchema({ items }: { items: FAQItem[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// Treatment page schema: MedicalProcedure
interface TreatmentSchemaProps {
  name: string;
  description: string;
  image: string;
  procedureType: "NonInvasive" | "Surgical" | "Percutaneous";
  bodyLocation?: string;
  duration?: string;
  slug: string;
}

export function TreatmentSchema({
  name,
  description,
  image,
  procedureType,
  bodyLocation,
  duration,
  slug,
}: TreatmentSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    name,
    description,
    image: absoluteAssetUrl(image),
    procedureType,
    bodyLocation: bodyLocation || "Face",
    howPerformed: "由專業醫師操作",
    preparation: "術前諮詢評估",
    url: absoluteSiteUrl(`/treatment/${slug}`),
    ...(duration && { duration: `PT${duration.replace(/[^0-9]/g, "")}M` }),
    provider: {
      "@type": "MedicalBusiness",
      name: "蘋果樹醫美診所 Dr. Appletree",
      url: absoluteSiteUrl("/"),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// Case/Article schema
interface ArticleSchemaProps {
  title: string;
  description: string;
  image: string;
  datePublished: string;
  slug: string;
}

export function ArticleSchema({
  title,
  description,
  image,
  datePublished,
  slug,
}: ArticleSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    image: absoluteAssetUrl(image),
    datePublished,
    dateModified: datePublished,
    url: absoluteSiteUrl(`/case/${slug}`),
    author: {
      "@type": "Organization",
      name: "蘋果樹醫美診所",
      url: absoluteSiteUrl("/"),
    },
    publisher: {
      "@type": "Organization",
      name: "蘋果樹醫美診所 Dr. Appletree",
      logo: {
        "@type": "ImageObject",
        url: absoluteAssetUrl(IMAGES.logoGreen),
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// BreadcrumbList schema
interface BreadcrumbItem {
  name: string;
  url: string;
}

export function BreadcrumbSchema({ items }: { items: BreadcrumbItem[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteSiteUrl(item.url),
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
