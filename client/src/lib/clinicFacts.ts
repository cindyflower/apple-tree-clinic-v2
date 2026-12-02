/**
 * Clinic facts already published on the site.
 *
 * TODO(owner): 衛福部登記名稱與醫事機構代碼網站上沒有，結構化資料先不填。
 * TODO(owner): 科別沿用既有 JSON-LD 的 Dermatology / PlasticSurgery，上線前請與登記科別核對。
 * TODO(owner): 北大院營業時間尚未確認。2026-12-02 只確認南京院。
 *   BEIDA_HOURS_* 沿用網站原本的時段，確認前不要改。
 * TODO(owner): 座標沿用網站程式裡既有的地圖座標，不是新測的數值。
 */

export interface HoursSpec {
  dayOfWeek: string | string[];
  opens: string;
  closes: string;
}

/** 南京院。2026-12-02 院方確認與 Google 商家一致：週一至週五 12:00–21:00、週六 10:00–18:00、週日休診。 */
export const NANJING_HOURS_TEXT = `週一～週五｜12:00-21:00
週六｜10:00-18:00
週日｜休診`;

/** Sunday is omitted: the clinic is closed. Do not add a Sunday range. */
export const NANJING_HOURS_SPEC: HoursSpec[] = [
  {
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "12:00",
    closes: "21:00",
  },
  {
    dayOfWeek: "Saturday",
    opens: "10:00",
    closes: "18:00",
  },
];

/** TODO(owner): 北大院營業時間待確認。以下是網站原本就寫的時段。 */
export const BEIDA_HOURS_TEXT = `週二｜14:30–17:30, 18:00–21:00
週三｜09:00–17:00
週四｜09:00–12:00, 14:30–17:30, 18:00–21:00
週五｜14:30–17:30, 18:00–21:00
週六｜09:00–12:00
週日、週一｜固定休診`;

/** TODO(owner): 與 BEIDA_HOURS_TEXT 相同，待院方確認後才能當成正式營業時間。 */
export const BEIDA_HOURS_SPEC: HoursSpec[] = [
  { dayOfWeek: "Tuesday", opens: "14:30", closes: "17:30" },
  { dayOfWeek: "Tuesday", opens: "18:00", closes: "21:00" },
  { dayOfWeek: "Wednesday", opens: "09:00", closes: "17:00" },
  { dayOfWeek: "Thursday", opens: "09:00", closes: "12:00" },
  { dayOfWeek: "Thursday", opens: "14:30", closes: "17:30" },
  { dayOfWeek: "Thursday", opens: "18:00", closes: "21:00" },
  { dayOfWeek: "Friday", opens: "14:30", closes: "17:30" },
  { dayOfWeek: "Friday", opens: "18:00", closes: "21:00" },
  { dayOfWeek: "Saturday", opens: "09:00", closes: "12:00" },
];

export interface ClinicFact {
  slug: "nanjing" | "beida";
  fragment: string;
  name: string;
  alternateName: string[];
  telephone: string;
  phoneDisplay: string;
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode?: string;
  fullAddress: string;
  geo: { latitude: number; longitude: number };
  hoursText: string;
  hoursSpec: HoursSpec[];
  hoursConfirmed: boolean;
  intro: string;
}

export const NANJING_CLINIC: ClinicFact = {
  slug: "nanjing",
  fragment: "clinic",
  name: "南京旗艦院所",
  alternateName: ["金蘋果南京"],
  telephone: "+886-2-2716-3535",
  phoneDisplay: "(02) 2716-3535",
  streetAddress: "南京東路三段309號3樓",
  addressLocality: "松山區",
  addressRegion: "台北市",
  postalCode: "105",
  fullAddress: "台北市松山區南京東路三段309號3樓",
  geo: { latitude: 25.0519, longitude: 121.5467 },
  hoursText: NANJING_HOURS_TEXT,
  hoursSpec: NANJING_HOURS_SPEC,
  hoursConfirmed: true,
  intro:
    "位於南京東路小巨蛋商圈，從完整諮詢、檢測到療程節奏，協助你建立更適合自己的美麗管理計畫。",
};

export const BEIDA_CLINIC: ClinicFact = {
  slug: "beida",
  fragment: "clinic",
  name: "北大診所",
  alternateName: ["綠蘋果北大"],
  telephone: "+886-2-8672-0222",
  phoneDisplay: "(02) 8672-0222",
  streetAddress: "大德路127號",
  addressLocality: "三峽區",
  addressRegion: "新北市",
  fullAddress: "新北市三峽區大德路127號",
  geo: { latitude: 24.9447056, longitude: 121.3759709 },
  hoursText: BEIDA_HOURS_TEXT,
  hoursSpec: BEIDA_HOURS_SPEC,
  hoursConfirmed: false,
  intro:
    "陪伴社區家庭與日常健康需求，把健康、美麗與預防醫學放進生活裡。提供看診、慢籤開立、醫美保養、營養諮詢等服務。",
};

export const BEIDA_AESTHETIC: ClinicFact = {
  slug: "beida",
  fragment: "aesthetic",
  name: "北大醫美",
  alternateName: ["綠蘋果北大"],
  telephone: "+886-2-8672-0608",
  phoneDisplay: "(02) 8672-0608",
  streetAddress: "大德路127號2樓",
  addressLocality: "三峽區",
  addressRegion: "新北市",
  fullAddress: "新北市三峽區大德路127號2樓",
  geo: { latitude: 24.9447056, longitude: 121.3759709 },
  hoursText: BEIDA_HOURS_TEXT,
  hoursSpec: BEIDA_HOURS_SPEC,
  hoursConfirmed: false,
  intro:
    "陪伴社區家庭與日常健康需求，把健康、美麗與預防醫學放進生活裡。提供看診、慢籤開立、醫美保養、營養諮詢等服務。",
};

export const CLINIC_FACTS = [NANJING_CLINIC, BEIDA_CLINIC, BEIDA_AESTHETIC] as const;
