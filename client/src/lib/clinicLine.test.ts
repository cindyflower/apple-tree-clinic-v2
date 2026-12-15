import { describe, expect, it } from "vitest";
import { BRAND, DOCTORS, LINE_BY_APPLE, NHI_SERVICES } from "./constants";
import { getCaseBySlug } from "./caseDetails";
import { getTreatmentBySlug } from "./treatmentDetails";
import { getTreatmentSlug } from "./treatmentSlugMap";
import { prefixLineButtonTextForGtm } from "@/hooks/useGlobalTracking";
import {
  clinicKeyForCaseContent,
  clinicKeyFromDoctorFields,
  clinicKeyFromPath,
  floatingLineCopy,
  navbarLineCopy,
  normalizeSitePath,
  pageLineUrl,
  shouldShowFloatingLine,
} from "./clinicLine";

describe("normalizeSitePath", () => {
  it("strips a deploy base, query, hash, and trailing slash", () => {
    expect(normalizeSitePath("/apple-tree-clinic-v2/clinic/nanjing/?utm=1#top", "/apple-tree-clinic-v2/")).toBe(
      "/clinic/nanjing",
    );
    expect(normalizeSitePath("clinic/beida/", "/")).toBe("/clinic/beida");
  });
});

describe("clinicKeyFromPath", () => {
  it("maps clinic pages and leaves the combined clinic index unset", () => {
    expect(clinicKeyFromPath("/clinic/nanjing")).toBe("nanjing");
    expect(clinicKeyFromPath("/clinic/nanjing/")).toBe("nanjing");
    expect(clinicKeyFromPath("clinic/beida/")).toBe("beida");
    expect(clinicKeyFromPath("/clinic")).toBeNull();
    expect(clinicKeyFromPath("/clinic/unknown")).toBeNull();
    expect(clinicKeyFromPath("/")).toBeNull();
    expect(clinicKeyFromPath("/contact")).toBeNull();
  });

  it("maps treatment pages only when an NHI service names one clinic", () => {
    expect(getTreatmentSlug("健保皮膚科")).toBe("nhi-dermatology");
    expect(getTreatmentSlug("疼痛管理")).toBe("pain-management");
    expect(getTreatmentBySlug("nhi-dermatology")?.category).toBe("健保皮膚科");
    expect(getTreatmentBySlug("pain-management")?.category).toBe("疼痛管理");
    expect(NHI_SERVICES.find((service) => service.name === "健保皮膚科")?.location).toContain("北大");
    expect(NHI_SERVICES.find((service) => service.name === "疼痛管理")?.location).toContain("南京");

    expect(clinicKeyFromPath("/treatment/nhi-dermatology/")).toBe("beida");
    expect(clinicKeyFromPath("/treatment/pain-management")).toBe("nanjing");
    expect(clinicKeyFromPath("/treatment/picosure-755")).toBeNull();
    expect(clinicKeyFromPath("/treatment/botulinum")).toBeNull();
  });

  it("maps a doctor page only when the published title names exactly one clinic", () => {
    expect(clinicKeyFromPath("/doctor/meng-xiangyue")).toBeNull();
    expect(clinicKeyFromPath("/doctor/meng-xiangyue/")).toBeNull();

    const byName = Object.fromEntries(
      DOCTORS.map((doctor) => [doctor.name, clinicKeyFromDoctorFields(doctor)]),
    );
    expect(byName["江得信 醫師"]).toBe("beida");
    expect(byName["吳其穎 醫師"]).toBe("beida");
    expect(byName["李俊豪 醫師"]).toBe("nanjing");
    expect(byName["劉佳政 醫師"]).toBe("nanjing");
    expect(byName["陳韜名 醫師"]).toBe("nanjing");
    expect(byName["林漢文 醫師"]).toBe("nanjing");
    expect(byName["陳君琳 醫師"]).toBe("nanjing");
    expect(byName["孟祥越 院長"]).toBeNull();
    expect(byName["林錦生 醫師"]).toBeNull();
    expect(byName["林耿賢 醫師"]).toBeNull();

    for (const doctor of DOCTORS) {
      if (!doctor.slug) continue;
      expect(clinicKeyFromPath(`/doctor/${doctor.slug}`)).toBe(clinicKeyFromDoctorFields(doctor));
    }
  });

  it("does not treat a title that names both clinics as one clinic", () => {
    expect(clinicKeyFromDoctorFields({ title: "南京與北大主治醫師" })).toBeNull();
    expect(clinicKeyFromDoctorFields({ title: "主治醫師" })).toBeNull();
  });
});

describe("clinicKeyForCaseContent", () => {
  it("uses a case title only when it names exactly one clinic", () => {
    expect(clinicKeyForCaseContent({ title: "南京旗艦眼袋案例", tags: ["眼袋"] })).toBe("nanjing");
    expect(clinicKeyForCaseContent({ title: "北大診所皮膚案例" })).toBe("beida");
    expect(clinicKeyForCaseContent({ title: "南京與北大都有的案例" })).toBeNull();
    expect(clinicKeyForCaseContent(getCaseBySlug("eyebag-male")!)).toBeNull();
    expect(clinicKeyForCaseContent(getCaseBySlug("double-eyelid")!)).toBeNull();
  });
});

describe("shouldShowFloatingLine", () => {
  it("keeps the home scroll threshold and shows clinic pages immediately", () => {
    expect(shouldShowFloatingLine(null, 0)).toBe(false);
    expect(shouldShowFloatingLine(null, 400)).toBe(false);
    expect(shouldShowFloatingLine(null, 401)).toBe(true);
    expect(shouldShowFloatingLine("nanjing", 0)).toBe(true);
    expect(shouldShowFloatingLine("beida", 0)).toBe(true);
  });
});

describe("pageLineUrl", () => {
  it("keeps the existing general-page defaults", () => {
    expect(pageLineUrl("/", LINE_BY_APPLE.beida.lineUrl)).toBe(LINE_BY_APPLE.beida.lineUrl);
    expect(pageLineUrl("/", BRAND.lineUrl)).toBe(BRAND.lineUrl);
    expect(pageLineUrl("/treatment/picosure-755", BRAND.lineUrl)).toBe(BRAND.lineUrl);
    expect(pageLineUrl("/case/eyebag-male", BRAND.lineUrl, getCaseBySlug("eyebag-male"))).toBe(
      BRAND.lineUrl,
    );
    expect(floatingLineCopy(null)).toEqual(floatingLineCopy("beida"));
    expect(navbarLineCopy(null)).toEqual(navbarLineCopy("nanjing"));
    expect(floatingLineCopy(null).label).toBe("北大Line 諮詢");
    expect(navbarLineCopy(null).label).toBe("南京 LINE");
    expect(navbarLineCopy(null).trackButton).toBe("南京旗艦｜LINE 預約｜Navbar");
  });

  it("sends every clinic-page LINE to that clinic, including when a case title disagrees", () => {
    expect(pageLineUrl("/clinic/nanjing/", LINE_BY_APPLE.beida.lineUrl)).toContain("871wnsdk");
    expect(pageLineUrl("/clinic/beida", BRAND.lineUrl)).toContain("274dtgel");
    expect(pageLineUrl("/clinic/beida", BRAND.lineUrl, { title: "南京旗艦案例" })).toContain("274dtgel");
    expect(pageLineUrl("/treatment/nhi-dermatology", BRAND.lineUrl)).toContain("274dtgel");
    expect(pageLineUrl("/treatment/pain-management", BRAND.lineUrl)).toContain("871wnsdk");
    expect(pageLineUrl("/case/custom", BRAND.lineUrl, { title: "南京旗艦案例" })).toContain("871wnsdk");
  });

  it("lets the GTM prefix follow the LINE url the button actually opens", () => {
    const nanjingHref = pageLineUrl("/clinic/nanjing/", LINE_BY_APPLE.beida.lineUrl);
    const beidaHref = pageLineUrl("/clinic/beida/", BRAND.lineUrl);
    expect(prefixLineButtonTextForGtm(`${floatingLineCopy("nanjing").trackButton}手機`, nanjingHref)).toBe(
      "金蘋果南京｜南京旗艦｜LINE 諮詢｜FloatingCTA手機",
    );
    expect(prefixLineButtonTextForGtm(navbarLineCopy("beida").trackButton, beidaHref)).toBe(
      "綠蘋果北大｜北大｜LINE 預約｜Navbar",
    );
    expect(prefixLineButtonTextForGtm("開啟專屬 LINE", LINE_BY_APPLE.nanjing.lineUrl)).toBe(
      "金蘋果南京｜開啟專屬 LINE",
    );
    expect(prefixLineButtonTextForGtm("開啟專屬 LINE", LINE_BY_APPLE.beida.lineUrl)).toBe(
      "綠蘋果北大｜開啟專屬 LINE",
    );
  });
});
