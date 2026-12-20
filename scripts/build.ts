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
const arrow = icon("ArrowRight");
const primary = (url: string, label: string) => btn(url, label + arrow);
const secondary = (url: string, label: string) =>
  btn(url, label + arrow, "", "outline");
const book = primary("/book", "Book a visit");
const nav: Record<string, string> = {
  "/": "Home",
  "/doctor": "Dr. Divya",
  "/services": "Services",
  "/clinic": "The clinic",
  "/#reviews": "Reviews",
  "/contact": "Visit us",
};
const menu = (path: string) =>
  Object.entries(nav)
    .map(
      ([url, label]) =>
        `<a href="${url}" ${path === url ? 'aria-current="page"' : ""}>${label}</a>`,
    )
    .join("");
const brand = link(
  "/",
  `<img src="/logo.svg" width="2068" height="510" alt="${c.name}">`,
  "",
  "brand",
);
const wa = c.whatsapp ? "https://wa.me/" + c.whatsapp : "/contact#channels";
const ig = link(c.instagram, "Instagram", "ExternalLink");
const call = c.phone ? "tel:" + c.phone : "/contact#channels";
copyFileSync(
  "node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2",
  "public/serif.woff2",
);
copyFileSync(
  "node_modules/@fontsource-variable/fraunces/LICENSE",
  "public/serif-license.txt",
);
const heading = (title: string) => `<h2>${title}</h2>`;
const photo = (kind: "hero" | "clinic" | "doctor") =>
  `<figure class="${kind}"><div class="crop"><img ${kind === "hero" ? 'fetchpriority="high"' : 'loading="lazy"'} width="${kind === "doctor" ? 1080 : 1536}" height="${kind === "doctor" ? 1080 : 1024}" src="/${kind === "doctor" ? c.portrait : c.exterior}" alt="${kind === "doctor" ? (c.sample ? "Illustrative doctor portrait" : c.doctor) : "Front entrance of " + c.name}"></div><figcaption>${kind === "hero" ? `<div class="identity">${icon("BadgeCheck")}<div>${c.doctor}<small>${c.degree} · ${c.role}</small></div></div>` : kind === "doctor" ? (c.sample ? "Illustrative portrait" : c.doctor) : ""}</figcaption></figure>`;
const hero = `<section class="welcome"><div class="wrap split block lead"><div>

<h1>Care that starts<br>with <em>listening.</em></h1>
<p>Thoughtful general medicine with ${c.doctor}. In person in Hanamkonda or by video.</p>
<div class="actions"><a class="btn" href="/book">Book a visit${arrow}</a><a class="btn outline" href="/services"><span class="desktop">Explore services</span><span class="phone">Services</span>${arrow}</a></div>
${link(c.maps, "Read reviews on Google" + icon("ArrowRight"), "Star", "stars")}</div>${photo("hero")}</div></section>
<div class="summary"><div class="wrap"><div>${c.degree} · ${c.role}</div><div>In-clinic and video consultations</div><div>Based in Hanamkonda, Telangana</div></div></div>`;
const cards = (full = false) =>
  `<div class="cards">${c.services
    .map((s) => {
      const url = "/book?service=" + encodeURIComponent(s.name);
      return `<article><div class="meta">${icon(s.icon)}<b>₹${s.price.toLocaleString("en-IN")}</b></div>${full ? `<small>${[s.mode, s.duration].filter(Boolean).join(" · ")}</small>` : ""}<h3>${s.name}</h3><p>${s.description}</p>${full ? primary(url, "Request this visit") : link(url, "Request this visit" + icon("ArrowRight"))}</article>`;
    })
    .join("")}</div>`;
const services = `<section class="wrap block">${heading("Find the right visit.")}<p>Choose an in-person appointment, a video consultation or a health check-up.</p>${cards()}</section>`;
const profile = (full = false) =>
  `<section class="wrap block split">${photo("doctor")}<div>${heading(full ? "Room for your questions." : "Good care begins with a conversation.")}<p>${full ? c.bio : c.doctor + " provides general physician consultations at " + c.name + " in Hanamkonda. Bring your questions and concerns so you can discuss what happens next."}</p>${
    full
      ? Object.entries(c.education)
          .filter(([, v]) => v)
          .map(([k, v]) => `<p>${k} — ${v}</p>`)
          .join("") + book
      : secondary("/doctor", "Meet Dr. Divya")
  }</div></section>`;
const table = (days: string[]) =>
  `<table aria-label="Clinic hours"><tbody>${days.map((day) => `<tr><th scope="row">${day}</th><td>Confirm with clinic</td></tr>`).join("")}</tbody></table>`;

const clinic = (full = false) =>
  `<section class="wrap block split ${full ? "tour" : ""}">${photo("clinic")}<div>${heading(full ? "Look for the purple and green sign." : "A familiar place for your care.")}<p>Visiting for the first time? Look for the purple and green clinic sign shown here, and check directions before you leave.</p>${full ? `<div class="actions">${secondary(c.maps, "Get directions")}${book}</div>` : secondary("/clinic", "Explore the clinic")}</div></section>`;
const reels = `<section id="reels" aria-labelledby="reels-title"><div class="wrap block">
<h2 id="reels-title">Dr. Divya on Instagram</h2>
<div class="reel-pair">${[
  ["fruit", "Nipah and fruit safety", "DhKX3RyTOY5"],
  ["fever", "How to check for a fever", "DhE6OzyzeAj"],
]
  .map(
    ([name, title, id]) => `<figure>
<video controls playsinline preload="none" poster="/reel-${name}.jpg" src="/reel-${name}.mp4" aria-label="${title}"></video>
<figcaption><a href="https://www.instagram.com/reel/${id}/">${title}</a></figcaption>
</figure>`,
  )
  .join("")}</div>
${primary(c.instagram, "More on Instagram")}
</div></section>`;
const snapshot = c.reviewSnapshot;
const maximum = Math.max(...snapshot.topics.map((topic) => topic.count));
const reviews = `<section id="reviews" aria-labelledby="reviews-title"><div class="wrap block">
<div class="review-intro">
<div><h2 id="reviews-title">Rated <mark>${snapshot.rating}</mark> from<br>${snapshot.count} Google reviews.</h2>
<p>Patients most often mention clear explanations, careful listening and a caring doctor. Read their words below or share your experience on Google.</p>
${primary(c.maps, "Read all reviews on Google")}</div>
<div class="topics"><h3>What patients mention most</h3>
<ul>${snapshot.topics.map(({ label, count }) => `<li><span>${label}</span><progress aria-hidden="true" max="${maximum}" value="${count}"></progress><span>${count}</span></li>`).join("")}</ul>
<small>Number of Google reviews mentioning each topic, ${snapshot.date}.</small></div>
</div><div class="review-slider" id="review-slider" role="group" aria-label="Patient reviews" aria-roledescription="carousel" tabindex="0">${snapshot.excerpts
  .map(
    ({
      author,
      stars,
      topic,
      quote,
    }) => `<figure class="review"><div class="rating" role="img" aria-label="${stars} out of 5 stars">${icon("Star").repeat(stars)}</div>
<blockquote cite="${c.maps}">“${quote}”</blockquote><figcaption><b>${author}</b><span>${topic} · Google</span></figcaption></figure>`,
  )
  .join("")}</div>
<button class="review-toggle" type="button" aria-label="Pause automatic reviews"><progress class="review-progress" aria-hidden="true" value="1" max="3"></progress></button>
</div></section>`;
const band = (content: string) => `<div class="purple-band">${content}</div>`;
const instagramButton = `<a class="instagram" href="${c.instagram}" aria-label="Visit ${c.doctor} on Instagram" title="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="17.6" cy="6.4" r="1.25" fill="currentColor" stroke="none"/></svg></a>`;
const location = `<section class="soft" id="location"><div class="wrap block split"><div>${heading("Let’s find a time for you.")}<p>Request an appointment with ${c.doctor} or get directions to the clinic in Hanamkonda.</p><div class="actions">${book}${instagramButton}</div></div><div class="map"><iframe title="Google Maps — ${c.name}" loading="lazy" src="https://www.google.com/maps?q=${encodeURIComponent(c.query)}&amp;output=embed" allowfullscreen></iframe><div>${heading(c.name)}<p>Hanamkonda, Telangana</p>${secondary(c.maps, "Open directions")}</div></div></div></section>`;

const channels = `<section id="channels" class="wrap block"><h2>${c.name}</h2><p>${c.doctor} · ${c.address}</p><div class="actions">${c.phone ? btn(call, "Call " + c.phone, "Phone") : "<span>Phone pending</span>"} ${c.whatsapp ? btn(wa, "WhatsApp +" + c.whatsapp, "MessageCircle") : "<span>WhatsApp pending</span>"} ${c.email ? link("mailto:" + c.email, c.email) : "<span>Email pending</span>"} ${ig}</div><p>Use the enquiry form below for appointment requests.</p></section>`;
const form = `<section class="wrap block booking">
<form method="post" action="/api/enquiry" data-wa="${c.whatsapp}" data-hours="${JSON.stringify(c.hours)}"><div class="wide">${heading("Tell us about your visit.")}<p>Fields marked * are required. Times are in IST.</p></div>
<label>Full name<input required name="name" autocomplete="name" maxlength="90"></label>
<label>Mobile number<input required name="mobile" autocomplete="tel-national" type="tel" pattern="[6-9][0-9]{9}" title="Enter 10 digits starting with 6, 7, 8 or 9" placeholder="10-digit Indian number"></label>
<label class="wide">Email (optional)<input type="email" name="email" maxlength="254" autocomplete="email"></label>
<label>Consultation service<select name="service" required>${c.services.map((s) => `<option data-mode="${s.mode}">${s.name}</option>`).join("")}</select></label>
<label>Consultation type<input name="mode" readonly></label>
<label>Preferred date<input required type="date" name="date"></label><label>Preferred time (IST)<input required type="time" name="time"></label>
<label class="wide">Scheduling note (optional)<textarea name="message" maxlength="300" placeholder="Please leave out medical details."></textarea></label>
<div class="wide">${live ? "" : "<strong>Preview only. Use sample details. No enquiry will be sent.</strong>"}<p>By submitting you agree to the use of your details for scheduling. ${link("/privacy", "Privacy policy")}</p><div class="actions"><button class="btn">Send appointment request ${arrow}</button><button type="button" class="btn outline" id="draft">${icon("MessageCircle")}${c.whatsapp ? "Open WhatsApp" : "Preview WhatsApp message"}</button></div><p role="status" id="result"></p></div></form><div><div class="panel"><h3>What happens next?</h3><b>Choose a visit</b><p>Select a service, mode and preferred time.</p><b>Wait for confirmation</b><p>The clinic confirms an available slot.</p><b>Get ready</b><p>Keep any relevant reports handy.</p></div><div class="panel"><h3>WhatsApp enquiry</h3>${c.whatsapp ? link(wa, "Open WhatsApp") : "The clinic&apos;s WhatsApp contact is not listed yet."}</div></div></section>`;
const intro = (label: string, title: string, desc: string, content: string) =>
  `<section class="soft"><div class="wrap intro"><div class="crumb">${link("/", "Home")} / ${label}</div><h1>${title}</h1><p>${desc}</p></div></section>${content}`;
const pages: Record<string, string[]> = {
  "/": [
    "General Physician in Hanamkonda",
    hero +
      services +
      band(profile()) +
      reels +
      reviews +
      band(clinic()) +
      location,
  ],
  "/doctor": [
    "About " + c.doctor,
    intro(
      "About Doctor",
      "Meet " + c.doctor + ".",
      c.degree + " · " + c.role + " in Hanamkonda, Telangana",
      profile(true) +
        `<section class="wrap block split">${c.services
          .slice(0, 2)
          .map(
            (s) =>
              `<article>${icon(s.icon)}<h3>${s.name}</h3><p>${s.description}</p>${secondary("/services", "View consultation options")}</article>`,
          )
          .join("")}</section>`,
    ),
  ],
  "/clinic": [
    "Our clinic in Hanamkonda",
    intro(
      "Our Clinic",
      "A closer look at our clinic.",
      "Get familiar with the entrance before you arrive.",
      clinic(true),
    ),
  ],
  "/services": [
    "Services & Consultation",
    intro(
      "Consultations",
      "Choose the right visit.",
      "Compare consultation options and fees before requesting an appointment.",
      `<section class="wrap block">${cards(true)}<div class="panel"><h3>Not sure which visit to choose?</h3>Use the appointment enquiry to ask which consultation is appropriate.</div></section>`,
    ),
  ],
  "/timings": [
    "Weekly schedule",
    intro(
      "Weekly schedule",
      "When to visit.",
      "Check appointment availability with the clinic before making the trip.",
      `<section class="wrap block split">${table(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"])}<div><h2>Confirm before you travel.</h2><p>Choose a preferred date and time when you request an appointment. The clinic will confirm the slot.</p>${book}</div></section>`,
    ),
  ],
  "/book": [
    "Book an appointment",
    intro(
      "Appointment",
      "Request a visit.",
      "Tell us how you’d like to consult. The clinic will confirm the appointment separately.",
      form,
    ),
  ],
  "/contact": [
    "Contact & location",
    intro(
      "Contact & location",
      "Find us in Hanamkonda.",
      "Get directions to " + c.name + " or send an appointment request.",
      channels + location + form,
    ),
  ],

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
// Only the map pin is active. Phone and WhatsApp are placeholders.
const contactIcons = `<div class="contact-icons">
  <a class="pin" href="${c.maps}" target="_blank" rel="noopener noreferrer" aria-label="Open ${c.name} in Google Maps (new tab)">${icon("MapPin")}</a>
  <span class="phone-icon">${icon("Phone")}</span>
  <span class="whatsapp"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3.7 16.8A9.5 9.5 0 1 1 7.3 20.3L2.3 21.7Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    <path fill="currentColor" d="M8.4 6.9c.4 0 .6.1.8.6l1 2.3c.1.3.1.5-.1.8l-.8 1c-.2.2-.1.4 0 .6.9 1.5 2 2.4 3.6 3.1.3.1.5.1.7-.2l1-1.3c.2-.3.4-.3.7-.2l2.3 1.1c.4.2.4.3.4.6 0 1.5-1.4 2.6-3 2.5-3.9-.4-8.9-5.2-8.9-8.4 0-1.3 1-2.6 1.8-2.6Z"/>
  </svg></span>
</div>`;
const footer = `<footer><div class="wrap"><div><h3>${c.name}</h3><p>General medicine for Hanamkonda, Warangal and Kazipet.</p></div><div>${menu("")}</div><div>${link("/book", "Book Appointment")}${link("/contact", "Contact")}${link("/contact#location", "Location")}</div><div>${link(call, c.phone || "<span>Phone pending</span>")}${link(wa, c.whatsapp ? "WhatsApp" : "<span>WhatsApp pending</span>")}${ig}<p>${c.address}</p></div></div><div class="wrap legal">© ${new Date().getFullYear()} ${c.name}${link("/privacy", "Privacy Policy")}${link("/terms", "Terms and Conditions")}${link("/disclaimer", "Medical disclaimer")}</div></footer>`;
for (const [path, [title, body]] of Object.entries(pages)) {
  const description =
    title +
    " — " +
    c.name +
    ", Hanamkonda. Explore consultations and directions for patients in Warangal and Kazipet.";
  save(
    path === "/" ? "index.html" : path.slice(1) + ".html",
    `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | ${c.name}</title><meta name="description" content="${description}"><link rel="canonical" href="${origin + path}"><meta property="og:title" content="${title} | ${c.name}"><meta property="og:description" content="${description}"><meta property="og:url" content="${origin + path}"><meta property="og:type" content="website"><meta property="og:image" content="${origin}/${c.exterior}">${live ? "" : '<meta name="robots" content="noindex">'}<meta name="theme-color" content="#6d0f72"><link rel="icon" href="/symbol.svg"><link rel="preload" href="/font.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/style.css"><script defer src="/app.js"></script><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "MedicalClinic", name: c.name, logo: origin + "/logo.svg", address: c.address, url: origin, hasMap: c.maps })}</script></head><body>
 <a class="skip" href="#main">Skip to content</a><header><div class="wrap">${brand}${btn("/book", "Book a visit")}<button aria-label="Menu" aria-controls="nav" aria-expanded="false" id="toggle">${icon("Menu")}${icon("X")}</button><nav id="nav">${menu(path)}${book}</nav></div></header>
 <main id="main">${body.includes("<h1") ? "" : `<h1 class="wrap">${title}</h1>`}${body.startsWith("<") ? body : `<p class="wrap block">${body}</p>`}</main>
 ${contactIcons}${footer}</body></html>`,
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
