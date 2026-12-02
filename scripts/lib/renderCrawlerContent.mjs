/**
 * Static HTML snapshot of page copy that already exists in the React app.
 * Shown to clients that do not run JavaScript. Hidden once the js class is set.
 */
import fs from "node:fs";
import path from "node:path";

export const HERO_H1 = "美麗是一種管理";
export const HERO_P =
  "從肌膚、輪廓、氣色到健康狀態，Dr. Appletree 結合醫師評估、AI 分析與長期追蹤，陪你看懂現在的狀態，找到最適合自己的變美方向。";
export const XUYAN_H1 = "你好，我是序顏™";
export const XUYAN_P =
  "序顏™是 Dr. Appletree 蘋果樹的專屬 AI 美學管理師。她會陪你從 AI 檢測分析理解你的狀態，再與醫生一起協助你判斷、規劃到長期追蹤，找到屬於自己的變美順序。";

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function routeHref(route, config) {
  const base = config.basePath || "";
  if (!route || route === "/") return `${base}/`;
  const pathName = (route.startsWith("/") ? route : `/${route}`).replace(/\/+$/, "");
  return `${base}${pathName}/`;
}

function link(route, text, config) {
  return `<a href="${esc(routeHref(route, config))}">${esc(text)}</a>`;
}

function paragraphs(text) {
  return String(text || "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p>${esc(line)}</p>`)
    .join("\n");
}

function normalize(routePath) {
  const bare = String(routePath || "/").split("?")[0].split("#")[0];
  if (!bare || bare === "/") return "/";
  return (bare.startsWith("/") ? bare : `/${bare}`).replace(/\/+$/, "") || "/";
}

function nav(config) {
  return `<nav>${[
    ["/", "首頁"],
    ["/services", "療程"],
    ["/doctors", "醫師團隊"],
    ["/clinic", "院所據點"],
    ["/faq", "常見問題"],
    ["/cases", "真實案例"],
  ]
    .map(([href, label]) => link(href, label, config))
    .join(" · ")}</nav>`;
}

function clinicDoctorLinks(clinic, data, config) {
  const doctors = (data.DOCTOR_DETAILS || []).filter((doctor) => doctor.clinicSlug === clinic);
  if (!doctors.length) return "";
  return `<h2>醫師</h2><ul>${doctors
    .map((doctor) => {
      const label = doctor.alias ? `${doctor.name}（${doctor.alias}）` : doctor.name;
      return `<li>${link(`/doctor/${doctor.slug}`, label, config)} ${esc(doctor.title)}</li>`;
    })
    .join("")}</ul>`;
}

function clinicBlock(clinic, config) {
  return `<section>
    <h2>${link(`/clinic/${clinic.slug}`, clinic.name, config)}</h2>
    <p>${esc(clinic.intro)}</p>
    <p>${esc(clinic.fullAddress)}</p>
    <p>電話 ${esc(clinic.phoneDisplay)}</p>
    <p>${esc(clinic.hoursText)}</p>
  </section>`;
}

function faqBlock(items) {
  return `<section><h2>常見問題</h2>${items
    .map(
      (item) =>
        `<article><h3>${esc(item.question)}</h3>${paragraphs(item.answer)}</article>`
    )
    .join("\n")}</section>`;
}

function doctorList(data, config) {
  return `<section><h2>醫師團隊</h2><ul>${data.DOCTORS.map((doctor) => {
    const label = doctor.alias ? `${doctor.name}（${doctor.alias}）` : doctor.name;
    const inner = doctor.slug
      ? link(`/doctor/${doctor.slug}`, `${label}，${doctor.title}`, config)
      : esc(`${label}，${doctor.title}`);
    const creds = doctor.credentials.map((item) => `<li>${esc(item)}</li>`).join("");
    return `<li>${inner}<ul>${creds}</ul></li>`;
  }).join("")}</ul></section>`;
}

function serviceList(data, config) {
  return `<section><h2>療程</h2>${data.SERVICE_CATEGORIES.map((category) => {
    const items = (category.items || [])
      .map((item) => {
        const slug = data.getTreatmentSlug(item.name);
        const label = item.subtitle ? `${item.name} ${item.subtitle}` : item.name;
        const name = slug ? link(`/treatment/${slug}`, label, config) : esc(label);
        return `<li>${name}${item.description ? `<p>${esc(item.description)}</p>` : ""}</li>`;
      })
      .join("");
    return `<section><h3>${esc(category.name)}</h3><p>${esc(category.description || "")}</p><ul>${items}</ul></section>`;
  }).join("\n")}</section>`;
}

function readBrandStory(root) {
  const text = fs.readFileSync(
    path.join(root, "client/src/components/BrandStorySection.tsx"),
    "utf8"
  );
  const paras = [...text.matchAll(/<p className="[^"]*">\s*([^<]+?)\s*<\/p>/g)].map((match) =>
    match[1].trim()
  );
  if (paras.length < 2) {
    throw new Error("Could not read brand story copy for prerender.");
  }
  return paras;
}

function readFourR(root) {
  const text = fs.readFileSync(path.join(root, "client/src/components/FourRSection.tsx"), "utf8");
  const intro = text.match(
    /蘋果樹不是只看單一療程，而是先理解你的狀態，再依照肌膚、輪廓、體態與健康條件，規劃適合你的管理方向。/
  );
  const cards = [
    ...text.matchAll(
      /tag: "([^"]+)",\s*title: "([^"]+)",\s*trigger: "([^"]+)",\s*focus: "([^"]+)"/g
    ),
  ].map((match) => ({
    tag: match[1],
    title: match[2],
    trigger: match[3],
    focus: match[4],
  }));
  if (!intro || cards.length !== 4) {
    throw new Error("Could not read 4R copy for prerender.");
  }
  return { intro: intro[0], cards };
}

function treatmentPage(treatment, config) {
  const steps = treatment.steps
    .map(
      (step) =>
        `<li><strong>${esc(step.title)}</strong> ${esc(step.description)}${
          step.duration ? `（${esc(step.duration)}）` : ""
        }</li>`
    )
    .join("");
  const advantages = treatment.advantages.map((item) => `<li>${esc(item)}</li>`).join("");
  const aftercare = treatment.aftercare.map((item) => `<li>${esc(item)}</li>`).join("");
  const faqs = treatment.faqs
    .map(
      (item) => `<article><h3>${esc(item.question)}</h3>${paragraphs(item.answer)}</article>`
    )
    .join("\n");
  return `<article>
    <h1>${esc(treatment.title)}</h1>
    <p>${esc(treatment.subtitle)}</p>
    <p>${esc(treatment.category)}</p>
    <h2>您的困擾</h2>
    ${paragraphs(treatment.painPoint)}
    <h2>療程原理與優勢</h2>
    ${paragraphs(treatment.solution)}
    ${paragraphs(treatment.mechanism)}
    <ul>${advantages}</ul>
    <h2>療程步驟</h2>
    <ol>${steps}</ol>
    <h2>時間、次數、費用</h2>
    <ul>
      <li>單次療程時間：${esc(treatment.duration)}</li>
      <li>建議療程次數：${esc(treatment.sessions)}</li>
      <li>恢復期：${esc(treatment.recovery)}</li>
      <li>費用區間：${esc(treatment.priceRange)}</li>
      <li>客戶滿意度：${esc(treatment.satisfaction)}</li>
    </ul>
    <p>實際費用依個人膚況與治療方案而定，歡迎預約免費諮詢評估</p>
    <h2>術後注意事項</h2>
    <ul>${aftercare}</ul>
    <h2>常見問題</h2>
    ${faqs}
    <p>${link("/services", "回到療程列表", config)} · ${link("/", "回首頁", config)}</p>
  </article>`;
}

function homePage(data, config, root) {
  const story = readBrandStory(root);
  const four = readFourR(root);
  return `<article>
    <h1>${esc(HERO_H1)}</h1>
    <p>${esc(HERO_P)}</p>
    <p>${esc(data.BRAND.tagline)} ${esc(data.BRAND.subtitle)}</p>
    ${story.map((para) => `<p>${esc(para)}</p>`).join("\n")}
    <h2>4R 美學管理系統</h2>
    <p>${esc(four.intro)}</p>
    ${four.cards
      .map(
        (card) =>
          `<section><h3>${esc(card.tag)} ${esc(card.title)}</h3><p>${esc(card.trigger)}</p><p>${esc(card.focus)}</p></section>`
      )
      .join("\n")}
    ${clinicBlock(data.NANJING_CLINIC, config)}
    ${clinicBlock(data.BEIDA_CLINIC, config)}
    ${clinicBlock(data.BEIDA_AESTHETIC, config)}
    ${doctorList(data, config)}
    ${serviceList(data, config)}
    ${faqBlock(data.FAQ_ITEMS)}
  </article>`;
}

export function renderCrawlerContent(routePath, data, config, root) {
  const route = normalize(routePath);
  const head = nav(config);

  if (route === "/") return `${head}\n${homePage(data, config, root)}`;
  if (route === "/faq") return `${head}\n${faqBlock(data.FAQ_ITEMS)}`;
  if (route === "/doctors") return `${head}\n${doctorList(data, config)}`;
  if (route === "/services") return `${head}\n${serviceList(data, config)}`;
  if (route === "/about") {
    return `${head}\n<article><h1>誰是蘋果樹？</h1>${readBrandStory(root)
      .map((para) => `<p>${esc(para)}</p>`)
      .join("\n")}</article>`;
  }
  if (route === "/4r") {
    const four = readFourR(root);
    return `${head}\n<article><h1>4R 美學管理系統</h1><p>${esc(four.intro)}</p>${four.cards
      .map(
        (card) =>
          `<section><h2>${esc(card.title)}</h2><p>${esc(card.trigger)}</p><p>${esc(card.focus)}</p></section>`
      )
      .join("\n")}</article>`;
  }
  if (route === "/locations" || route === "/contact" || route === "/environment") {
    return `${head}\n<article><h1>${route === "/contact" ? "聯絡預約" : "院所據點"}</h1>
      ${clinicBlock(data.NANJING_CLINIC, config)}
      ${clinicBlock(data.BEIDA_CLINIC, config)}
      ${clinicBlock(data.BEIDA_AESTHETIC, config)}
    </article>`;
  }
  if (route === "/cases") {
    const items = data.CASE_DETAILS.map(
      (item) =>
        `<li>${link(`/case/${item.slug}`, item.title, config)}<p>${esc(item.subtitle)}</p></li>`
    ).join("");
    return `${head}\n<article><h1>真實案例</h1><ul>${items}</ul></article>`;
  }
  if (route === "/videos") {
    const cats = data.FRONTEND_CATEGORIES.filter((item) => item.id !== "all")
      .map((item) => `<li><strong>${esc(item.label)}</strong> ${esc(item.description)}</li>`)
      .join("");
    const titles = data.UNIQUE_VIDEOS.map((item) => `<li>${esc(item.title)}</li>`).join("");
    return `${head}\n<article><h1>美麗實境室</h1><ul>${cats}</ul><ul>${titles}</ul></article>`;
  }
  if (route === "/clinic") {
    return `${head}\n<article><h1>院所據點</h1><p>蘋果樹目前有三個據點：南京旗艦院所、北大診所與北大醫美。</p>
      <p>${link("/clinic/nanjing", data.NANJING_CLINIC.name, config)}</p>
      <p>${link("/clinic/beida", "北大診所・北大醫美", config)}</p></article>`;
  }
  if (route === "/clinic/nanjing") {
    return `${head}\n<article><h1>${esc(data.NANJING_CLINIC.name)}</h1>${clinicBlock(data.NANJING_CLINIC, config)}${clinicDoctorLinks("nanjing", data, config)}</article>`;
  }
  if (route === "/clinic/beida") {
    return `${head}\n<article><h1>北大診所・北大醫美</h1>${clinicBlock(data.BEIDA_CLINIC, config)}${clinicBlock(data.BEIDA_AESTHETIC, config)}${clinicDoctorLinks("beida", data, config)}</article>`;
  }
  if (route === "/face-test") {
    const questions = data.QUIZ_QUESTIONS.map(
      (question) =>
        `<section><h2>${esc(question.question)}</h2><ul>${question.options
          .map((option) => `<li>${esc(option.text)}</li>`)
          .join("")}</ul></section>`
    ).join("\n");
    return `${head}\n<article><h1>臉部老化測驗</h1><p>30 秒測出你的臉部老化類型，取得專屬 4R 美學管理建議。</p>${questions}</article>`;
  }
  if (route === "/face-result") {
    return `${head}\n<article><h1>臉部測驗結果</h1><p>此頁依測驗答案顯示結果。${link("/face-test", "從臉部老化測驗開始", config)}</p></article>`;
  }
  if (route === "/xuyan-ai") {
    return `${head}\n<article><h1>${esc(XUYAN_H1)}</h1><p>${esc(XUYAN_P)}</p><p>不是讓你做更多，而是幫你做對下一步。</p></article>`;
  }

  const treatment = route.startsWith("/treatment/")
    ? data.getTreatmentBySlug(route.slice("/treatment/".length))
    : undefined;
  if (treatment) return `${head}\n${treatmentPage(treatment, config)}`;

  const doctor = route.startsWith("/doctor/")
    ? data.getDoctorBySlug(route.slice("/doctor/".length))
    : undefined;
  if (doctor) {
    const specialties = doctor.specialties ?? [];
    return `${head}\n<article>
      <h1>${esc(doctor.name)}</h1>
      <p>${esc(doctor.title)}</p>
      ${doctor.alias ? `<p>${esc(doctor.alias)}</p>` : ""}
      ${doctor.subtitle ? `<p>${esc(doctor.subtitle)}</p>` : ""}
      ${
        doctor.credentials?.length
          ? `<h2>專業經歷</h2><ul>${doctor.credentials.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`
          : ""
      }
      ${
        specialties.length
          ? `<h2>主治項目</h2><ul>${specialties.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`
          : ""
      }
      ${paragraphs(doctor.articleText)}
    </article>`;
  }

  const story = route.startsWith("/case/")
    ? data.getCaseBySlug(route.slice("/case/".length))
    : undefined;
  if (story) {
    return `${head}\n<article>
      <h1>${esc(story.title)}</h1>
      <p>${esc(story.subtitle)}</p>
      <p>${esc(story.category)} ${esc(story.treatment)}</p>
      ${paragraphs(story.articleText)}
    </article>`;
  }

  return `${head}\n<article><h1>${esc(data.BRAND.name)}</h1><p>${link("/", "回首頁", config)}</p></article>`;
}
