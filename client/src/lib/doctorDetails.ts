import { img, F } from "./imageAssets";

export interface DoctorDetail {
  slug: string;
  name: string;
  title: string;
  alias?: string;
  subtitle?: string;
  /** Only when the site already names a 專科. */
  specialty?: string;
  /** Clinic named on the team card. Omitted when the card does not say. */
  clinicSlug?: "nanjing" | "beida";
  image: string;
  credentials: string[];
  specialties?: string[];
  articleText?: string;
  metaTitle: string;
  metaDescription: string;
}

export const DOCTOR_DETAILS: DoctorDetail[] = [
  {
    slug: "meng-xiangyue",
    name: "孟祥越 院長",
    title: "總院長",
    subtitle: "蘋果樹醫學總院總院長",
    specialty: "生髮醫學",
    image: img(F.doctors, "1.醫師_孟祥越.jpg"),
    credentials: [
      "國防醫學院醫學系畢業",
      "南非開普敦大學醫學院研究員",
      "美國杜蘭大學醫管碩士",
      "前國軍805總醫院院長",
      "前國軍高雄總醫院院長",
      "前國防部軍醫局副局長",
    ],
    specialties: ["生髮醫學", "整體醫學規劃", "醫療管理"],
    articleText: `孟祥越院長為蘋果樹醫學總院總院長，擁有深厚的臨床與醫療行政管理經驗。從國防醫學院醫學系畢業後，曾赴南非開普敦大學醫學院擔任研究員，並取得美國杜蘭大學醫管碩士，將國際視野與實務管理結合。

歷任國軍805總醫院院長、國軍高雄總醫院院長，以及國防部軍醫局副局長，在大型醫療體系的運營、品質與團隊治理上累積豐富實戰。轉入醫美生醫領域後，他帶領蘋果樹團隊推動「醫療 × 人文 × 醫術藝術」的品牌理念，強調以醫師判斷為核心、以安全與自然美感為依歸。

在蘋果樹，孟祥越院長專注於生髮醫學與整體健康美學的規劃，協助患者從根本理解落髮與頭皮健康，並搭配科學化的治療路徑。他相信，好的醫療不只是技術的堆疊，而是能聽懂患者需求、給出負責任建議的長期陪伴。`,
    metaTitle: "孟祥越 院長｜蘋果樹醫學總院總院長｜蘋果樹醫美",
    metaDescription:
      "孟祥越院長 — 蘋果樹醫學總院總院長。國防醫學院醫學系、杜蘭大學醫管碩士，曾任國軍總醫院院長與軍醫局副局長，專長生髮醫學與整體醫學規劃。",
  },
  {
    slug: "jiang-dexin",
    name: "江得信 醫師",
    title: "北大診所院長",
    specialty: "耳鼻喉科專科",
    clinicSlug: "beida",
    image: img(F.doctors, "2.醫師_江得信.jpg"),
    credentials: ["台大醫學系", "長庚醫院", "耳鼻喉科專科"],
    metaTitle: "江得信 醫師｜北大診所院長｜蘋果樹醫美",
    metaDescription: "江得信 醫師，北大診所院長。台大醫學系、長庚醫院、耳鼻喉科專科。",
  },
  {
    slug: "lin-jinsheng",
    name: "林錦生 醫師",
    alias: "傑生醫師",
    title: "主治醫師",
    image: img(F.doctors, "3.醫師_林錦生.jpg"),
    credentials: ["金線獎百大線雕名醫", "海芙音波原廠認證", "鳳凰電波原廠認證"],
    metaTitle: "林錦生 醫師（傑生醫師）｜主治醫師｜蘋果樹醫美",
    metaDescription: "林錦生 醫師（傑生醫師），主治醫師。金線獎百大線雕名醫、海芙音波原廠認證、鳳凰電波原廠認證。",
  },
  {
    slug: "li-junhao",
    name: "李俊豪 醫師",
    alias: "馬克醫師",
    title: "南京旗艦主治醫師",
    clinicSlug: "nanjing",
    image: img(F.doctors, "4.醫師_李俊豪.jpg"),
    credentials: ["台大醫學系", "Picosure 755 蜂巢皮秒認證", "玻尿酸・肉毒原廠認證"],
    metaTitle: "李俊豪 醫師（馬克醫師）｜南京旗艦主治醫師｜蘋果樹醫美",
    metaDescription: "李俊豪 醫師（馬克醫師），南京旗艦主治醫師。台大醫學系、Picosure 755 蜂巢皮秒認證、玻尿酸・肉毒原廠認證。",
  },
  {
    slug: "wu-qiying",
    name: "吳其穎 醫師",
    alias: "蒼藍鴿",
    title: "北大分院主治醫師",
    clinicSlug: "beida",
    image: img(F.doctors, "5.醫師_吳其穎.jpg"),
    credentials: ["台大醫學系", "醫療暢銷書作家", "美國醫師認證 ECFMG"],
    metaTitle: "吳其穎 醫師（蒼藍鴿）｜北大分院主治醫師｜蘋果樹醫美",
    metaDescription: "吳其穎 醫師（蒼藍鴿），北大分院主治醫師。台大醫學系、醫療暢銷書作家、美國醫師認證 ECFMG。",
  },
  {
    slug: "liu-jiazheng",
    name: "劉佳政 醫師",
    title: "南京旗艦主治醫師",
    clinicSlug: "nanjing",
    image: img(F.doctors, "6.醫師_劉佳政.jpg"),
    credentials: ["陽明大學醫學系", "台北榮總外科", "整外手術專長"],
    metaTitle: "劉佳政 醫師｜南京旗艦主治醫師｜蘋果樹醫美",
    metaDescription: "劉佳政 醫師，南京旗艦主治醫師。陽明大學醫學系、台北榮總外科、整外手術專長。",
  },
  {
    slug: "chen-taoming",
    name: "陳韜名 醫師",
    title: "南京旗艦主治醫師",
    subtitle: "台灣輔助醫學會理事長",
    clinicSlug: "nanjing",
    image: img(F.doctors, "7.醫師_陳韜名.jpg"),
    credentials: ["中西醫雙執照", "快樂門診", "情緒切片分析"],
    metaTitle: "陳韜名 醫師｜南京旗艦主治醫師｜蘋果樹醫美",
    metaDescription: "陳韜名 醫師，南京旗艦主治醫師，台灣輔助醫學會理事長。中西醫雙執照、快樂門診、情緒切片分析。",
  },
  {
    slug: "lin-hanwen",
    name: "林漢文 醫師",
    title: "南京旗艦主治醫師",
    specialty: "婦產科專科",
    clinicSlug: "nanjing",
    image: img(F.doctors, "8.醫師_林漢文.jpg"),
    credentials: ["婦產科專科", "微整型美容專長", "雷射醫學會會員"],
    metaTitle: "林漢文 醫師｜南京旗艦主治醫師｜蘋果樹醫美",
    metaDescription: "林漢文 醫師，南京旗艦主治醫師。婦產科專科、微整型美容專長、雷射醫學會會員。",
  },
  {
    slug: "lin-gengxian",
    name: "林耿賢 醫師",
    title: "主治醫師",
    image: img(F.doctors, "10.醫師_林耿賢.jpg"),
    credentials: [
      "澳洲昆士蘭大學 醫學碩士",
      "加拿大多倫多大學 人類生物與基因學",
      "Botox® 原廠注射認證醫師",
    ],
    metaTitle: "林耿賢 醫師｜主治醫師｜蘋果樹醫美",
    metaDescription:
      "林耿賢 醫師，主治醫師。澳洲昆士蘭大學 醫學碩士、加拿大多倫多大學 人類生物與基因學、Botox® 原廠注射認證醫師。",
  },
  {
    slug: "chen-junlin",
    name: "陳君琳 醫師",
    title: "南京旗艦主治醫師",
    clinicSlug: "nanjing",
    image: img(F.doctors, "9.醫師_陳君琳.jpg"),
    credentials: ["馬偕醫院", "薇薇電波認證醫師", "女性私密治療專長"],
    metaTitle: "陳君琳 醫師｜南京旗艦主治醫師｜蘋果樹醫美",
    metaDescription: "陳君琳 醫師，南京旗艦主治醫師。馬偕醫院、薇薇電波認證醫師、女性私密治療專長。",
  },
];

export function getDoctorsByClinic(clinic: "nanjing" | "beida"): DoctorDetail[] {
  return DOCTOR_DETAILS.filter((doctor) => doctor.clinicSlug === clinic);
}

export function getDoctorBySlug(slug: string): DoctorDetail | undefined {
  const normalized = slug.replace(/\/+$/, "").trim();
  if (!normalized) return undefined;
  return DOCTOR_DETAILS.find((d) => d.slug === normalized);
}
