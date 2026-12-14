import { InternalLink } from "@/components/InternalLink";
import { JsonLd } from "@/components/SchemaOrg";
import { useSEO } from "@/hooks/useSEO";
import { BEIDA_AESTHETIC, BEIDA_CLINIC, NANJING_CLINIC, type ClinicFact } from "@/lib/clinicFacts";
import { getDoctorsByClinic } from "@/lib/doctorDetails";
import { BRAND, LINE_BY_APPLE } from "@/lib/constants";
import { ArrowLeft, Clock, MapPin, Phone } from "lucide-react";
import { useParams } from "wouter";

const PAGES: Record<string, { title: string; description: string; clinics: ClinicFact[] }> = {
  nanjing: {
    title: "南京旗艦院所｜蘋果樹醫美",
    description: `${NANJING_CLINIC.fullAddress}，電話 ${NANJING_CLINIC.phoneDisplay}。${NANJING_CLINIC.hoursText.replace(/\n/g, " ")}`,
    clinics: [NANJING_CLINIC],
  },
  beida: {
    title: "北大診所・北大醫美｜蘋果樹醫美",
    description: `${BEIDA_CLINIC.fullAddress}，電話 ${BEIDA_CLINIC.phoneDisplay}；${BEIDA_AESTHETIC.name} ${BEIDA_AESTHETIC.fullAddress}，電話 ${BEIDA_AESTHETIC.phoneDisplay}。`,
    clinics: [BEIDA_CLINIC, BEIDA_AESTHETIC],
  },
};

function ClinicDoctors({ clinic }: { clinic: "nanjing" | "beida" }) {
  const doctors = getDoctorsByClinic(clinic);
  if (doctors.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="font-heading text-xl text-ink mb-4">醫師</h2>
      <ul className="space-y-2">
        {doctors.map((doctor) => (
          <li key={doctor.slug}>
            <InternalLink href={`/doctor/${doctor.slug}`} className="font-body text-botanical hover:underline">
              {doctor.alias ? `${doctor.name}（${doctor.alias}）` : doctor.name}
            </InternalLink>
            <span className="font-body text-ink/55"> {doctor.title}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ClinicCard({ clinic }: { clinic: ClinicFact }) {
  const line = clinic.slug === "nanjing" ? LINE_BY_APPLE.nanjing : LINE_BY_APPLE.beida;
  return (
    <article className="rounded-3xl border border-botanical/10 bg-white p-7 md:p-8">
      <h2 className="text-[1.2rem] font-heading font-semibold text-ink mb-2">{clinic.name}</h2>
      <p className="text-[0.95rem] font-body font-light text-ink/55 leading-[1.9] mb-5">{clinic.intro}</p>
      <div className="space-y-2.5 text-[0.9rem] font-body text-ink/70">
        <p className="flex items-start gap-2">
          <MapPin size={15} className="mt-0.5 shrink-0 text-ink/30" />
          {clinic.fullAddress}
        </p>
        <p className="flex items-start gap-2 whitespace-pre-line">
          <Clock size={15} className="mt-0.5 shrink-0 text-ink/30" />
          {clinic.hoursText}
        </p>
        <p className="flex items-center gap-2">
          <Phone size={15} className="shrink-0 text-ink/30" />
          <a href={`tel:${clinic.telephone.replace(/-/g, "")}`} className="text-botanical hover:underline">
            {clinic.phoneDisplay}
          </a>
        </p>
      </div>
      <a
        href={line.lineUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex mt-6 px-4 py-2 text-[0.9rem] font-body font-medium text-cream bg-botanical rounded-full"
      >
        LINE 預約
      </a>
    </article>
  );
}

export default function ClinicPage() {
  const params = useParams<{ slug?: string }>();
  const slug = params.slug;
  const page = slug ? PAGES[slug] : undefined;
  const path = slug ? `/clinic/${slug}` : "/clinic";

  useSEO({
    title: page?.title || "院所據點｜蘋果樹醫美",
    description:
      page?.description ||
      "南京旗艦院所、北大診所與北大醫美的地址、電話與營業時間。",
    canonical: path,
  });

  return (
    <div className="min-h-screen bg-cream">
      <JsonLd path={path} />
      <div className="py-4 border-b border-botanical/8">
        <div className="container flex items-center justify-between">
          <InternalLink href="/#locations" className="inline-flex items-center gap-2 text-[0.8rem] font-body text-ink/60">
            <ArrowLeft size={16} />
            返回據點
          </InternalLink>
          <span className="text-[0.85rem] font-heading font-semibold text-ink">{BRAND.name}</span>
        </div>
      </div>
      <main className="container py-12 max-w-3xl">
        {!slug ? (
          <>
            <h1 className="heading-editorial text-ink text-3xl mb-3">院所據點</h1>
            <p className="font-body text-ink/55 leading-[1.9] mb-8">
              蘋果樹目前有三個據點：南京旗艦院所、北大診所與北大醫美。
            </p>
            <div className="grid gap-4">
              <InternalLink href="/clinic/nanjing" className="block rounded-2xl border border-botanical/10 bg-white p-6">
                <h2 className="font-heading text-xl text-ink mb-1">{NANJING_CLINIC.name}</h2>
                <p className="font-body text-ink/55">{NANJING_CLINIC.fullAddress}</p>
              </InternalLink>
              <InternalLink href="/clinic/beida" className="block rounded-2xl border border-botanical/10 bg-white p-6">
                <h2 className="font-heading text-xl text-ink mb-1">北大診所・北大醫美</h2>
                <p className="font-body text-ink/55">{BEIDA_CLINIC.fullAddress}</p>
              </InternalLink>
            </div>
          </>
        ) : !page ? (
          <>
            <h1 className="heading-editorial text-ink text-3xl mb-4">找不到此院所</h1>
            <InternalLink href="/clinic" className="font-body text-botanical">
              查看院所據點
            </InternalLink>
          </>
        ) : (
          <>
            <h1 className="heading-editorial text-ink text-3xl mb-8">
              {slug === "nanjing" ? NANJING_CLINIC.name : "北大診所・北大醫美"}
            </h1>
            <div className="grid gap-6">
              {page.clinics.map((clinic) => (
                <ClinicCard key={clinic.fragment} clinic={clinic} />
              ))}
            </div>
            <ClinicDoctors clinic={slug === "nanjing" ? "nanjing" : "beida"} />
          </>
        )}
      </main>
    </div>
  );
}
