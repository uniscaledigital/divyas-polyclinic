import { clinic as c } from "../src/clinic.ts";
import { icons } from "lucide";
import { copyFileSync, writeFileSync, rmSync } from "node:fs";
// Old pages must not survive an incremental build.
for (const page of ["services", "clinic", "contact"]) {
  rmSync("public/" + page + ".html", { force: true });
}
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
const book = primary("/book", "Book a Visit");
const nav: Record<string, string> = {
  "/": "Home",
  "/doctor": "About Dr. Divya",
  "/#services": "Services",
  "/#clinic": "The Clinic",
  "/#reviews": "Reviews",
  "/#location": "Contact",
};
const menu = (path: string) =>
  Object.entries(nav)
    .filter(([url]) => path === "" || url !== "/#clinic")
    .map(
      ([url, label]) =>
        `<a href="${path === "/" && url.startsWith("/#") ? url.slice(1) : url}" ${path === url ? 'aria-current="page"' : ""}>${label}</a>`,
    )
    .join("");
const brand = link(
  "/",
  `<img src="/logo.svg?v=5" width="1080" height="300" alt="${c.name}">`,
  "",
  "brand",
);
const call = "tel:" + c.phone;
const chat = (phone: string) => "https://wa.me/" + phone.replace(/\D/g, "");
copyFileSync(
  "node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2",
  "public/serif.woff2",
);
copyFileSync(
  "node_modules/@fontsource-variable/fraunces/LICENSE",
  "public/serif-license.txt",
);
const heading = (title: string) => `<h2>${title}</h2>`;
const photo = (kind: "clinic" | "doctor") =>
  `<figure class="${kind}"><div class="crop"><img loading="lazy" width="${kind === "doctor" ? 1080 : 1536}" height="${kind === "doctor" ? 1080 : 1024}" src="/${kind === "doctor" ? c.portrait : c.exterior}" alt="${kind === "doctor" ? (c.sample ? "Illustrative doctor portrait" : c.doctor) : "Front entrance of " + c.name}"></div><figcaption>${kind === "doctor" ? (c.sample ? "Illustrative portrait" : c.doctor) : ""}</figcaption></figure>`;
const visitUrl = (index: number) =>
  "/book?service=" + encodeURIComponent(c.services[index].name);
const opening = `<div id="opening" hidden aria-hidden="true">
<div id="curtain" aria-hidden="true">
<svg id="pulse" viewBox="0 0 460 110" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">
<defs><linearGradient id="beat"><stop stop-color="#07599B"/><stop offset=".46" stop-color="#07599B"/><stop offset=".6" stop-color="#3999DE"/><stop offset="1" stop-color="#3999DE"/></linearGradient></defs>
<path pathLength="1" stroke="url(#beat)" d="M2 55H148 Q156 55 162 48 T177 55H199L210 69 226 8 241 97 254 45 262 55H283 Q291 55 299 46 T318 55H458"/>
</svg>
</div>
<div id="opening-logo"><img id="opening-mark" src="/logo.svg?v=5" alt="Dr. Divya’s Polyclinic"><img id="opening-name" src="/logo.svg?v=5" alt=""></div>
</div>`;
const siteHeader = (path: string) => `<header class="site-header"><div class="wrap">
${brand}
<details class="menu-disclosure"><summary id="toggle" aria-label="Menu" aria-controls="nav">${icon("Menu")}${icon("X")}</summary></details>
<nav id="nav">${menu(path)}${btn(path === "/book" ? "#appointment" : "/book", "Book a Visit", "CalendarCheck")}</nav>
<a class="call-now" aria-label="${c.phone ? "Call the clinic" : "Clinic contact details"}" href="${call}">${icon("PhoneCall")}<span>Call Now</span></a>
${btn(path === "/book" ? "#appointment" : "/book", "Book a Visit", "CalendarCheck")}
</div></header>`;
const displayHours = (day: number) => c.hours[day]
  ?.map(hour => `${hour % 12 || 12}:00 ${hour < 12 ? "AM" : "PM"}`)
  .join(" – ");
const hero = `<section class="welcome" aria-labelledby="welcome-title">
<div class="intro-art">
  <div class="portrait-frame">
    <div class="portrait-photo">
      <img src="/${c.portrait}" width="1080" height="1080" fetchpriority="high" alt="${c.doctor}">
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs><linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#3999DE"/><stop offset="1" stop-color="#07599B"/></linearGradient></defs>
        <path fill="url(#ribbon)" d="M100 0C84 11 83 36 69 51Q76 55 79 69Q87 79 86 89L100 90Z"/>
        <path fill="#06447B" opacity=".31" d="M100 24C94 37 87 55 79 67Q86 80 87 89H100Z"/>
      </svg>
    </div>
  </div>
  <svg class="gold-curve" viewBox="0 0 1600 690" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="foil" x2="0" y2="1"><stop stop-color="#ce974a"/><stop offset=".65" stop-color="#fce2a0"/><stop offset="1" stop-color="#ce9650"/></linearGradient></defs>
    <path fill="#F7FBFF" d="M0 0H850V179C850 477 707 483 707 690H0Z"/>
    <path fill="url(#foil)" d="M850 179C850 477 705 483 705 690H733C733 483 856 477 850 179"/>
  </svg>
</div>
<div class="welcome-copy">
<div class="care-label"><span>General Medicine &amp; Primary Care</span></div>
<h1 id="welcome-title">Comprehensive<br>Primary Care<br><span>with a <em>Personal Touch</em></span></h1>
<p>Evidence-based, compassionate and continuous<br> care for you and your family by ${c.doctor}.</p>
<div class="welcome-actions">
${btn("/book", "Book an Appointment" + arrow, "CalendarCheck")}
${btn(visitUrl(1), "Consult Online", "Video", "outline")}
</div></div>
<a class="doctor-badge" href="/doctor"><img src="/symbol.svg?v=5" width="54" height="54" alt=""><span><strong>${c.doctor}</strong>${c.degree}<br>${c.role}</span></a>
<div class="care-links">
${link(visitUrl(0), "<span>General<br>Consultation</span>", "Stethoscope")}
${link(visitUrl(2), "<span>Health<br>Check-ups</span>", "HeartPulse")}
${link(visitUrl(1), "<span>Video<br>Consultation</span>", "Video")}
${link("/#location", "<span>Follow-up<br>&amp; Ongoing Care</span>", "Users")}
</div>
<div class="visit-strip">
${link(c.maps, "<span>Hanamkonda, <br>Telangana</span>", "MapPin")}
${link("/timings", `<span>Mon – Sun<br>${displayHours(1)}</span>`, "Clock")}
${link("/book", "<span>Same-Day<br>Appointments</span>", "CalendarCheck")}
${link("#reviews", "<span>" + c.reviewSnapshot.rating + " / 5<br>Google Reviews</span>", "Star")}
</div></section>`;
const services = `<section id="services" class="consultations" aria-labelledby="consult-title">
<div class="consult-intro">
  <div class="consult-label">Consultation options</div>
  <h2 id="consult-title">Find the <em>right visit.</em></h2>
  <p>Choose an in-person appointment, a video consultation or a health check-up.</p>
</div>
<div class="consultation-links">${c.services
  .map(
    (service, i) =>
      `<a class="visit-card" href="${visitUrl(i)}" aria-labelledby="request-${i} visit-${i} fee-${i}" aria-describedby="desc-${i}">
    <span class="visit-icon">${icon(service.icon)}</span>
    <h3 id="visit-${i}">${service.name}</h3>
    <p id="desc-${i}">${service.description}</p>
    <strong class="visit-price" id="fee-${i}">₹${service.price.toLocaleString("en-IN")}</strong>
    <span class="visit-request" id="request-${i}"><span>Request this visit</span>${arrow}</span>
  </a>`,
  )
  .join("")}</div>
<svg class="consult-wave" viewBox="0 0 1100 110" preserveAspectRatio="none" aria-hidden="true">
  <path fill="#EAF6FF" d="M0 35Q120 10 525 89C710 25 895 -25 1100 15V110H0Z"/>
  <path fill="#CBE6F9" d="M0 35C160 1 380 94 660 94S940 28 1100 55V110H0Z"/>
</svg>
</section>`;
const profile = `<section class="meet-doctor" aria-labelledby="meet-title">
  <div class="meet-copy">
    <div class="meet-welcome">Welcome to ${c.name}</div>
    <h2 id="meet-title">Good care begins<br>with a <em>conversation.</em></h2>
    <p>${c.doctor} provides general physician consultations at ${c.name} in Hanamkonda. Bring your questions and concerns so you can discuss what happens next.</p>
    ${secondary("/doctor", "Meet Dr. Divya")}
  </div>
  <svg class="meet-portrait" viewBox="0 0 740 720" role="img" aria-label="${c.doctor}">
    <defs>
      <linearGradient id="meet-blush" x2=".8" y2="1"><stop stop-color="#EAF6FF"/><stop offset="1" stop-color="#8ACDF9"/></linearGradient>
      <path id="meet-frame" d="M277 60C433 -22 603 72 674 226C759 411 727 635 544 689C372 741 169 712 88 497C30 344 24 135 98 71C146 29 201 42 277 60Z"/>
      <clipPath id="meet-crop"><use href="#meet-frame"/></clipPath>
    </defs>
    <path d="M346 114C755 -126 788 56 685 428" stroke="#8ACDF9" stroke-width="3" fill="none"/>
    <path d="M100 302C-141 583 99 814 340 662L515 418Z" fill="url(#meet-blush)"/>
    <g clip-path="url(#meet-crop)">
      <image href="/${c.portrait}" x="34" y="30" width="690" height="690"/>
      <path d="M182 39Q278 50 408 107L470 4H182Z" fill="#CBE6F9" opacity=".46"/>
    </g>
    <use href="#meet-frame" fill="none" stroke="white" stroke-width="5"/>
  </svg>
</section>`;
const doctorPage = `<section class="wrap block split doctor-profile">
  ${photo("doctor")}
  <div>
    <div class="crumb">${link("/", "Home")} / About Dr. Divya</div>
    <h1>Meet <em>${c.doctor.replace("Dr. ", "Dr.&nbsp;")}</em></h1>
    <p class="credentials">${c.degree} &middot; ${c.role}</p>
    <h2>Room for your questions.</h2>
    <p>${c.bio}</p>
    ${Object.entries(c.education).filter(([,v])=>v).map(([k,v])=>`<p>${k} &mdash; ${v}</p>`).join("")}
    <div class="actions">${book}${secondary("/#services","View consultation options")}</div>
  </div>
</section>`;
const table = (days: string[]) =>
  `<table aria-label="Clinic hours"><tbody>${days.map((day, index) => `<tr><th scope="row">${day}</th><td>${displayHours((index + 1) % 7)}</td></tr>`).join("")}</tbody></table>`;

const clinic = `<section id="clinic" class="visit-section" aria-labelledby="clinic-heading">
  <div class="clinic-frame">${photo("clinic")}</div>
  <div class="visit-copy">
    <h2 id="clinic-heading">A familiar place<br>for your care.</h2>
    <p>Visit ${c.name} for general physician consultations and a welcoming, patient-friendly experience in Hanamkonda.</p>
    ${secondary("#location", "Contact for Directions")}
  </div>
</section>`;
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
const topicIcons = [
  "MessagesSquare",
  "Users",
  "Heart",
  "ShieldCheck",
  "Cross",
  "Stethoscope",
];
const google = `<svg class="google-g" aria-hidden="true" viewBox="0 0 24 24">
<path fill="#4285f4" d="M23.5 12.3c0-.8-.07-1.6-.21-2.3H12v4.5h6.47a5.56 5.56 0 0 1-2.4 3.65v3h3.88c2.27-2.1 3.55-5.18 3.55-8.85Z"/>
<path fill="#34a853" d="M12 24c3.24 0 5.96-1.08 7.95-2.85l-3.88-3a7.2 7.2 0 0 1-10.85-3.9H1.23v3.1A12 12 0 0 0 12 24Z"/>
<path fill="#fbbc05" d="M5.22 14.25a7.3 7.3 0 0 1 0-4.5v-3.1H1.23a12.2 12.2 0 0 0 0 10.7Z"/>
<path fill="#ea4335" d="M12 4.7c1.78 0 3.37.62 4.6 1.8L20 3.1A11.6 11.6 0 0 0 12 0 12 12 0 0 0 1.23 6.65l3.99 3.1A7.2 7.2 0 0 1 12 4.7Z"/></svg>`;
const reviews = `<section id="reviews" aria-labelledby="reviews-title">
<svg class="review-wave" aria-hidden="true" viewBox="0 0 1200 100" preserveAspectRatio="none">
<path fill="#CBE6F9" d="M0 8C140 12 275 146 585 99S985 0 1200 17V100H0Z"/>
<path fill="#B0DBFA" opacity=".55" d="M0 54Q200 130 600 100C990 130 1010 30 1200 42V100H0Z"/>
</svg>
<div class="home-stage"><div class="review-content"><div class="review-intro">
<div><span class="review-label">${icon("Star")}Patient Reviews</span>
<h2 id="reviews-title">Rated <mark>${snapshot.rating}</mark> from<br>${snapshot.count} <span>Google reviews.</span></h2>
<p>Patients most often mention clear explanations, careful listening and a caring doctor.</p>
<a class="btn" href="${c.maps}">${google}Read all reviews on Google${arrow}</a></div>
<div class="topics"><h3>What patients mention most</h3>
<ul aria-label="Google reviews mentioning each topic, ${snapshot.date}">${snapshot.topics.map(({ label, count }, i) => `<li>${icon(topicIcons[i])}<span>${label}</span><progress aria-hidden="true" max="${maximum}" value="${count}"></progress><span>${count}</span></li>`).join("")}</ul></div>
</div><div class="review-slider" id="review-slider" role="group" aria-label="Patient reviews" aria-roledescription="carousel" tabindex="0">${snapshot.excerpts
  .map(
    ({
      author,
      stars,
      quote,
    }) => `<figure class="review"><div class="rating" role="img" aria-label="${stars} out of 5 stars">${icon("Star").repeat(stars)}</div>
<blockquote cite="${c.maps}">“${quote}”</blockquote><figcaption><span class="initial" aria-hidden="true">${author[0]}</span><b>${author}</b>${google} Google Review</figcaption></figure>`,
  )
  .join("")}</div>
<div class="review-controls">${snapshot.excerpts.map(({ author }, i) => `<button type="button" aria-controls="review-slider" aria-label="Show review by ${author}" aria-current="${i === 0}"></button>`).join("")}
<button class="review-toggle" type="button" aria-label="Pause automatic reviews">${icon("Pause")}${icon("Play")}</button></div>
</div></div></section>`;
const instagramIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="17.6" cy="6.4" r="1.25" fill="currentColor" stroke="none"/></svg>`;
const whatsappIcon = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3.7 16.8A9.5 9.5 0 1 1 7.3 20.3L2.3 21.7Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    <path fill="currentColor" d="M8.4 6.9c.4 0 .6.1.8.6l1 2.3c.1.3.1.5-.1.8l-.8 1c-.2.2-.1.4 0 .6.9 1.5 2 2.4 3.6 3.1.3.1.5.1.7-.2l1-1.3c.2-.3.4-.3.7-.2l2.3 1.1c.4.2.4.3.4.6 0 1.5-1.4 2.6-3 2.5-3.9-.4-8.9-5.2-8.9-8.4 0-1.3 1-2.6 1.8-2.6Z"/>
  </svg>`;
const location = `<section id="location" class="visit-section" aria-labelledby="location-heading">
  <div class="visit-copy">
    <div class="visit-label">${icon("MapPin")} Visit our clinic</div>
    <h2 id="location-heading">Let’s find a time<br><span>for you.</span></h2>
    <p>Book an appointment at <strong>${c.name}</strong> or get directions to reach us in Hanamkonda.</p>
    <div class="actions">${secondary("/book","Book a Visit")}
      <a class="visit-pin" aria-label="Get directions in Google Maps" href="${c.maps}">${icon("MapPin")}</a>
    </div>
  </div>
  <div class="visit-map">
    <iframe title="Google Maps — ${c.name}" loading="lazy" src="https://www.google.com/maps?q=${encodeURIComponent(c.query)}&amp;output=embed" allowfullscreen></iframe>
    <div>
      <h3>${c.name}</h3>
      <p>${icon("MapPin")} Hanamkonda, Telangana</p>
      ${secondary(c.maps,"Open in Maps")}
    </div>
  </div>
</section>`;

const form = `<div class="booking-banner"><div class="wrap">
<div class="consult-label">Book an appointment</div>
<h1>Request a <em>Visit</em></h1>
<p>Tell us how you&rsquo;d like to consult. The clinic will confirm the appointment separately.</p>
</div></div>
<section class="wrap booking">
<form id="appointment" method="post" action="/api/enquiry" data-hours="${JSON.stringify(c.hours)}">
<div class="wide form-title"><span class="step-icon">${icon("Calendar")}</span><div>${heading("Tell us about your visit.")}<p>Fields marked <span class="required">*</span> are required. Times are in IST.</p></div></div>
<label>Full name<span class="field-control">${icon("User")}<input required name="name" autocomplete="name" maxlength="90" placeholder="Enter your full name"></span></label>
<label>Mobile number<span class="field-control">${icon("Phone")}<input required name="mobile" autocomplete="tel-national" type="tel" pattern="[6-9][0-9]{9}" title="Enter 10 digits starting with 6, 7, 8 or 9" placeholder="10-digit Indian number"></span></label>
<label class="wide">Email (optional)<span class="field-control">${icon("Mail")}<input type="email" name="email" maxlength="254" placeholder="Enter your email" autocomplete="email"></span></label>
<label>Consultation service<span class="field-control">${icon("Stethoscope")}<select name="service" required>${c.services.map((s) => `<option data-mode="${s.mode}">${s.name}</option>`).join("")}</select></span></label>
<label>Consultation type<span class="field-control">${icon("Hospital")}<input name="mode" readonly></span></label>
<label>Preferred date<span class="field-control">${icon("CalendarDays")}<input required type="date" name="date"></span></label><label>Preferred time (IST)<span class="field-control">${icon("Clock")}<input required type="time" name="time"></span></label>
<label class="wide">Scheduling note (optional)<span class="field-control">${icon("NotepadText")}<textarea name="message" maxlength="300" placeholder="Please leave out medical details."></textarea></span></label>

<div class="wide booking-end">
${live ? "" : `<div class="preview-note">${icon("Info")}Preview only. Use sample details. No enquiry will be sent.</div>`}
<p>By submitting you agree to the use of your details for scheduling. ${link("/privacy", "Privacy policy")}</p>
<div class="actions"><button class="btn" type="submit">Send appointment request ${arrow}</button><button type="button" class="btn outline" id="draft">${icon("Eye")}Preview details</button></div>
<p role="status" id="result"></p></div></form>
<aside class="panel"><h2>What happens next?</h2><ol>
${[
  ["Calendar","Choose a visit","Select a service, mode and preferred time."],
  ["CircleCheckBig","Wait for confirmation","The clinic confirms an available slot."],
  ["Bell","Get ready","Keep any relevant reports handy."],
].map(([symbol,title,text])=>`<li><span class="step-icon">${icon(symbol)}</span><div><b>${title}</b><p>${text}</p></div></li>`).join("")}
</ol></aside></section>
<dialog id="visit-preview" aria-labelledby="preview-title"><h2 id="preview-title">Visit details</h2><dl></dl><button class="btn" type="button" autofocus>Back to form</button></dialog>`;
const intro = (label: string, title: string, desc: string, content: string) =>
  `<section class="soft"><div class="wrap intro"><div class="crumb">${link("/", "Home")} / ${label}</div><h1>${title}</h1><p>${desc}</p></div></section>${content}`;
const pages: Record<string, string[]> = {
  "/": [
    "General Physician in Hanamkonda",
    `<div class="home-stage wide-hero">${hero}</div>
    <div class="home-stage">${services}</div>
    <div class="home-band"><div class="home-stage">${profile}</div></div>
    ${reels}
    ${reviews}
    <div class="home-band"><div class="home-stage">${clinic}</div></div>
    <div class="home-stage">${location}</div>`,
  ],
  "/doctor": [
    "About " + c.doctor,
    doctorPage,
  ],
  "/timings": [
    "Weekly schedule",
    intro(
      "Weekly schedule",
      "When to <em>visit.</em>",
      "Check appointment availability with the clinic before making the trip.",
      `<section class="wrap block split">${table(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"])}<div><h2>Confirm before you travel.</h2><p>Choose a preferred date and time when you request an appointment. The clinic will confirm the slot.</p>${book}</div></section>`,
    ),
  ],
  "/book": ["Book an appointment", form],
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
const phoneRow = (phone: string) => `<div class="phone-row">
  <a href="tel:${phone}" aria-label="Call ${phone}">${icon("Phone")}${phone.replace(/^\+91(\d{5})/, "+91 $1 ")}</a>
  <a href="${chat(phone)}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ${phone} (new tab)" title="WhatsApp ${phone}">${whatsappIcon}</a>
</div>`;
const contactIcons = `<div class="contact-icons">
  <a class="pin" href="${c.maps}" target="_blank" rel="noopener noreferrer" aria-label="Open ${c.name} in Google Maps (new tab)">${icon("MapPin")}</a>
  <a class="phone-icon" href="${call}" aria-label="Call the clinic at ${c.phone}" title="Call ${c.phone}">${icon("Phone")}</a>
  <a class="whatsapp" href="${chat(c.phone)}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp the clinic at ${c.phone} (new tab)" title="WhatsApp ${c.phone}">${whatsappIcon}</a>
</div>`;
const footer = `<footer>
  <div class="footer-grid">
    <div class="footer-brand">
      <a class="brand" href="/"><img src="/logo.svg?v=5" width="1080" height="300" alt="${c.name}"></a>
      <p>General medicine for Hanamkonda, Warangal and Kazipet.</p>
    </div>
    <div class="footer-links">${menu("")}</div>
    <div class="footer-actions">
      ${link("/book","Book Appointment","Calendar")}
      ${link("/#location","Directions","MapPin")}
    </div>
    <div class="footer-contact">
      ${phoneRow(c.phone)}
      ${phoneRow(c.alternatePhone)}
      ${link(c.instagram,instagramIcon+"Instagram")}
      <a class="footer-address" href="${c.maps}">${icon("MapPin")}<span>${c.address}</span></a>
    </div>
  </div>
  <div class="legal">
    <span>&copy; ${new Date().getFullYear()} ${c.name}</span>
    ${link("/privacy","Privacy Policy")}
    ${link("/terms","Terms and Conditions")}
    ${link("/disclaimer","Medical disclaimer")}
  </div>
</footer>`;
for (const [path, [title, body]] of Object.entries(pages)) {
  const description =
    title +
    " — " +
    c.name +
    ", Hanamkonda. Explore consultations and directions for patients in Warangal and Kazipet.";
  save(
    path === "/" ? "index.html" : path.slice(1) + ".html",
    `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | ${c.name}</title><meta name="description" content="${description}"><link rel="canonical" href="${origin + path}"><meta property="og:title" content="${title} | ${c.name}"><meta property="og:description" content="${description}"><meta property="og:url" content="${origin + path}"><meta property="og:type" content="website"><meta property="og:image" content="${origin}/${c.exterior}">${live ? "" : '<meta name="robots" content="noindex">'}<meta name="theme-color" content="#07599B"><link rel="icon" href="/symbol.svg?v=5"><link rel="preload" href="/font.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/style.css?v=5"><script defer src="/app.js?v=5"></script><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "MedicalClinic", name: c.name, logo: origin + "/logo.svg?v=5", address: c.address, url: origin, hasMap: c.maps })}</script></head><body>
 <a class="skip" href="#main">Skip to content</a>${siteHeader(path)}
 <main id="main" class="${path === "/" ? "homepage" : "inner-page"}">${body.startsWith("<") ? body : intro(title,title,body,"")}</main>
 ${contactIcons}${footer}${path === "/" ? opening : ""}</body></html>`,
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
