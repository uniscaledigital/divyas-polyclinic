import { clinic as c } from "../src/clinic.ts";
import { icons } from "lucide";
import { copyFileSync, writeFileSync } from "node:fs";
const save = (file: string, body: string) =>
  writeFileSync("public/" + file, body);
copyFileSync(
  "node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  "public/font.woff2",
);
copyFileSync(
  "node_modules/@fontsource-variable/manrope/LICENSE",
  "public/font-license.txt",
);
const icon = (key: string) =>
  `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[
    key as keyof typeof icons
  ]
    .map(
      ([tag, a]) =>
        `<${tag} ${Object.entries(a)
          .map(([k, v]) => `${k}="${v}"`)
          .join(" ")}/>`,
    )
    .join("")}</svg>`;
const origin =
  process.env.SITE_URL?.replace(/\/$/, "") ||
  (process.env.VERCEL_URL
    ? "https://" + process.env.VERCEL_URL
    : "http://localhost:3000");
const live = process.env.PUBLISHED === "true";
if (
  live &&
  (c.sample ||
    !c.phone ||
    !c.email ||
    !c.whatsapp ||
    !process.env.SITE_URL?.startsWith("https://"))
)
  throw Error("Complete clinic details before publishing");
const link = (url: string, label: string, i = "", style = "") =>
  `<a href="${url}" class="${style}">${i ? icon(i) : ""}${label}</a>`;
const btn = (url: string, label: string, i = "", style = "") =>
  link(url, label, i, "btn " + style);
const book = btn("/book", "Book Appointment", "CalendarDays");
const ig = link(c.instagram, "Instagram", "ExternalLink");
const brand = link(
  "/",
  `<img width="2068" height="510" src="/logo.svg" alt="${c.name}">`,
  "",
  "brand",
);
const nav: Record<string, string> = {
  "/": "Home",
  "/doctor": "About Doctor",
  "/services": "Services",
  "/clinic": "Clinic",
  "/contact": "Contact",
};
const menu = (path: string) =>
  Object.entries(nav)
    .map(
      ([u, l]) =>
        `<a href="${u}" ${path === u ? 'aria-current="page"' : ""}>${l}</a>`,
    )
    .join("");
const call = c.phone ? "tel:" + c.phone : "/contact#channels";
const wa = c.whatsapp
  ? "https://wa.me/" +
    c.whatsapp +
    "?text=Hello%2C%20I%20would%20like%20to%20enquire%20about%20an%20appointment."
  : "/contact#channels";
const sample = c.sample
  ? '<small class="sample">Illustrative portrait</small>'
  : "";
const hero = `<section class="hero"><div class="visual"><img fetchpriority="high" src="/${c.portrait}" alt="${c.sample ? "Illustrative doctor portrait" : c.doctor}">${sample}</div>
<div class="wrap"><div class="intro"><div class="eyebrow">${icon("HeartPulse")} Your health, our priority</div>
<h1>Personalized<br>Healthcare You<br>Can Trust.</h1>
<p>Consult <strong>${c.doctor}</strong>, ${c.role} at ${c.name} in Hanamkonda, for care tailored to your needs.</p>
<div class="actions">${btn("/book", "Book an Appointment", "CalendarDays")}${btn("/services", "Explore Our Services" + icon("ArrowRight"), "", "outline")}</div></div>
<div class="badge"><i>${icon("Stethoscope")}</i><div><b>${c.doctor}</b><small>${c.degree} · ${c.role}</small></div></div></div></section>`;
const services = `<section class="wrap block"><h2>Services &amp; Consultations</h2><div class="cards">${c.services.map((s) => `<article><i>${icon(s.icon)}</i><h3>${s.name}</h3><b>${[s.mode, s.duration].filter(Boolean).join(" · ")}</b><p>${s.description}</p><div class="price">₹${s.price.toLocaleString("en-IN")}${link("/book?service=" + encodeURIComponent(s.name), "Enquire Now" + icon("ArrowUpRight"))}</div></article>`).join("")}</div><p class="note">Please confirm fees, inclusions and availability with reception before visiting.</p></section>`;
const profile = (full = false) =>
  `<section class="soft"><div class="wrap block split"><figure><img loading="lazy" src="/${c.portrait}" alt="${c.sample ? "Illustrative portrait" : c.doctor}">${sample}</figure><div><h2>Meet ${c.doctor}</h2><b>${c.degree} · ${c.role}</b><p>${c.bio}</p>${
    full
      ? `<h3>Education and practice</h3><p>${c.degree} · General medicine</p>${Object.entries(
          c.education,
        )
          .filter(([, v]) => v)
          .map(([k, v]) => `<p>${k} — ${v}</p>`)
          .join("")}${book}`
      : btn("/doctor", "View Full Profile" + icon("ArrowRight"))
  }</div></div></section>`;
const clinic = `<section class="wrap split block"><div><h2>Why choose our clinic?</h2><p>Patients often mention careful listening and clear explanations in their Google reviews.</p>${["Doctor-led consultations", "Time to discuss your questions", "Opposite KUDA Complex, near the bus stand"].map((x) => `<p class="line">${icon("CircleCheck")}${x}</p>`).join("")}${link(c.maps, "Read reviews on Google Maps" + icon("ExternalLink"))}</div><figure><img loading="lazy" src="/${c.exterior}" alt="Front entrance of ${c.name}"></figure></section>`;
const fmt = (n: number) => (n % 12 || 12) + ":00 " + (n >= 12 ? "PM" : "AM");
const hours = `<section class="soft"><div class="wrap split block"><div><h2>Clinic timings</h2><b id="status" aria-live="polite"></b><p>All times are in IST. Holiday hours may vary. Please check with the clinic before travelling.</p>${book}</div><table aria-label="Weekly clinic hours"><tbody>${c.hours.map(([a, b], i) => `<tr data-hours="${a},${b}"><th scope="row">${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][i]}</th><td>${fmt(a)} – ${fmt(b)}</td></tr>`).join("")}</tbody></table></div></section>`;
const location = `<section class="cta" id="location"><div class="wrap split block"><div><h2>Your Health Deserves the Right Attention.</h2><p>Connect with ${c.name} to enquire about a consultation with ${c.doctor}.</p><p>${c.address}</p><div class="actions">${book}${btn(c.whatsapp ? wa : "/book", c.whatsapp ? "Contact on WhatsApp" : "Preview WhatsApp enquiry", "MessageCircle", "outline")}</div><div class="actions">${link(c.maps, "Get Directions", "Navigation")}${link("/contact", "Contact", "Mail")}</div></div><iframe title="Google Maps — ${c.name}" loading="lazy" src="https://www.google.com/maps?q=${encodeURIComponent(c.query)}&amp;output=embed" allowfullscreen></iframe></div></section>`;
const channels = `<section id="channels" class="wrap block"><h2>${c.name}</h2><p>${c.doctor} · ${c.address}</p><div class="actions">${c.phone ? btn(call, "Call " + c.phone, "Phone") : "<span>Phone pending</span>"} ${c.whatsapp ? btn(wa, "WhatsApp +" + c.whatsapp, "MessageCircle") : "<span>WhatsApp pending</span>"} ${c.email ? link("mailto:" + c.email, c.email) : "<span>Email pending</span>"} ${ig}</div><p>Use the enquiry form below for appointment requests.</p></section>`;
const form = `<section class="soft"><div class="wrap block narrow"><h2>Appointment enquiry</h2><p>Choose your preferred visit in India time. The clinic must confirm availability.</p>
<form method="post" action="/api/enquiry" data-wa="${c.whatsapp}">
<label>Full name<input required name="name" autocomplete="name" maxlength="90"></label>
<label>Mobile number<input required name="mobile" autocomplete="tel-national" type="tel" pattern="[6-9][0-9]{9}" title="Enter 10 digits starting with 6, 7, 8 or 9" placeholder="10-digit Indian number"></label>
<label class="wide">Email (optional)<input type="email" name="email" maxlength="254" autocomplete="email"></label>
<label>Consultation service<select name="service" required>${c.services.map((s) => `<option data-mode="${s.mode}">${s.name}</option>`).join("")}</select></label>
<label>Consultation type<input name="mode" readonly></label>
<label>Preferred date<input required type="date" name="date"></label><label>Preferred time (IST)<input required type="time" name="time"></label>
<label class="wide">Scheduling note (optional)<textarea name="message" maxlength="300" placeholder="Please leave out medical details."></textarea></label>
<div class="wide">${live ? "" : "<strong>Preview only. Use sample details. No enquiry will be sent.</strong>"}<p>By submitting you agree to the use of your details for scheduling. ${link("/privacy", "Privacy policy")}</p><div class="actions"><button class="btn">Submit enquiry</button><button type="button" class="btn outline" id="draft">${icon("MessageCircle")}${c.whatsapp ? "Open WhatsApp" : "Preview WhatsApp message"}</button></div><p role="status" id="result"></p></div></form></div></section>`;
const pages: Record<string, string[]> = {
  "/": [
    "General Physician in Hanamkonda",
    hero + services + profile() + clinic + hours + location,
  ],
  "/doctor": ["About " + c.doctor, profile(true) + services],
  "/clinic": ["Our clinic in Hanamkonda", clinic + hours + location],
  "/services": ["Services & Consultation", services + location],
  "/timings": ["Weekly schedule", hours + location],
  "/book": ["Book an appointment", form + hours],
  "/contact": ["Contact & location", channels + form + location + hours],
  "/privacy": [
    "Privacy policy",
    "Contact and appointment details are used to respond to scheduling requests. Preview requests are validated and discarded. Avoid sharing medical information. Maps embeds and external WhatsApp and Instagram links use third-party services. Contact the clinic to request a correction or deletion.",
  ],
  "/terms": [
    "Terms and conditions",
    "Enquiries are requests only. Fees and times are subject to clinic confirmation.",
  ],
  "/disclaimer": [
    "Medical disclaimer",
    "This site provides general information and cannot diagnose or treat you. Consult a qualified professional for individual advice. Do not use this form for emergencies.",
  ],
};
const footer = `<footer><div class="wrap"><div>${brand}<p>General medicine for Hanamkonda, Warangal and Kazipet.</p></div><div>${menu("")}</div><div>${link("/book", "Book Appointment")}${link("/timings", "Clinic Timings")}${link("/contact", "Contact")}${link("/contact#location", "Location")}</div><div>${link(call, c.phone || "<span>Phone pending</span>")}${link(wa, c.whatsapp ? "WhatsApp" : "<span>WhatsApp pending</span>")}${ig}<p>${c.address}</p></div></div><div class="wrap legal">© ${new Date().getFullYear()} ${c.name}${link("/privacy", "Privacy Policy")}${link("/terms", "Terms and Conditions")}${link("/disclaimer", "Medical disclaimer")}</div></footer>`;
for (const [path, [title, body]] of Object.entries(pages)) {
  const description =
    title +
    " — " +
    c.name +
    ", Hanamkonda. Explore consultations, opening hours and directions for patients in Warangal and Kazipet.";
  save(
    path === "/" ? "index.html" : path.slice(1) + ".html",
    `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | ${c.name}</title><meta name="description" content="${description}"><link rel="canonical" href="${origin + path}"><meta property="og:title" content="${title} | ${c.name}"><meta property="og:description" content="${description}"><meta property="og:url" content="${origin + path}"><meta property="og:type" content="website"><meta property="og:image" content="${origin}/${c.exterior}">${live ? "" : '<meta name="robots" content="noindex">'}<meta name="theme-color" content="#6d0f72"><link rel="icon" href="/symbol.svg"><link rel="preload" href="/font.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/style.css"><script defer src="/app.js"></script><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "MedicalClinic", name: c.name, logo: origin + "/logo.svg", address: c.address, url: origin, hasMap: c.maps })}</script></head><body>
 <header><div class="wrap">${brand}<nav id="nav">${menu(path)}</nav>${btn("/book", "Book <span>Appointment</span><span>visit</span>", "CalendarDays")}<button aria-label="Menu" aria-controls="nav" aria-expanded="false" id="toggle">${icon("Menu")}</button></div></header>
 <main>${path === "/" ? "" : `<h1 class="wrap">${title}</h1>`}${body.startsWith("<") ? body : `<p class="wrap block">${body}</p>`}</main>
 ${path === "/contact" && c.phone && c.whatsapp ? `<aside>${link(call, icon("Phone") + "<span>Call clinic</span>")}${link(wa, icon("MessageCircle") + "<span>WhatsApp</span>")}</aside>` : ""}${footer}</body></html>`,
  );
}
save(
  "robots.txt",
  `User-agent: *\nDisallow: ${live ? "" : "/"}\nSitemap: ${origin}/sitemap.xml`,
);
save(
  "sitemap.xml",
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(
    pages,
  )
    .map((p) => `<url><loc>${origin + p}</loc></url>`)
    .join("")}</urlset>`,
);
