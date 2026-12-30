import { validate, india } from "../src/clinic.ts";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
const now = india(new Date("2026-12-19T05:00:00Z"));
const good = {
  name: "Test",
  mobile: "9000000000",
  date: "2026-12-19",
  time: "11:00",
  mode: "In-clinic",
  service: "General Consultation",
};
assert.equal(validate(good, now), "");
assert.match(readFileSync("public/timings.html", "utf8"), /Sunday<\/th><td>10:00 AM – 8:00 PM/);
for (const date of ["2026-12-20", "2026-12-21"]) {
  for (const time of ["09:59", "20:00"]) assert.ok(validate({ ...good, date, time }, now));
  for (const time of ["10:00", "19:00", "19:59"]) assert.equal(validate({ ...good, date, time }, now), "");
}
for (const change of [
  { date: "2026-12-18" },
  { time: "10:30" },
  { time: "20:00" },
  { mobile: "123" },
  { mode: "Online" },
  { email: "invalid" },
  { date: "2026-02-31" },
])
  assert.ok(validate({ ...good, ...change } as Record<string, string>, now));
for (const file of readdirSync("public").filter((f) => f.endsWith(".html"))) {
  const html = readFileSync("public/" + file, "utf8");
  const header = html.match(/<header class="site-header">([\s\S]*?)<\/header>/)?.[1];
  assert.ok(header, file + " must use the shared header");
  assert.ok(!header.includes("#clinic"), file + " must omit The Clinic in the header");
  for (const section of ["services", "reviews", "location"]) {
    const prefix = file === "index.html" ? "" : "/";
    assert.ok(header.includes(`href="${prefix}#${section}"`), file + " " + section);
  }
  assert.ok(header.includes('href="/doctor"'));
  assert.ok(header.includes('href="tel:+919505822497"'), file);
  for (const number of ["919505822497", "918121353600"]) {
    const footer = html.slice(html.indexOf("<footer>"));
    assert.ok(footer.includes(`href="tel:+${number}"`), file);
    assert.ok(footer.includes(`href="https://wa.me/${number}"`), file);
  }
  assert.match(html, /class="phone-icon" href="tel:\+919505822497"/);
  assert.match(html, /class="whatsapp" href="https:\/\/wa.me\/919505822497"/);
  const bookTarget = file === "book.html" ? "#appointment" : "/book";
  assert.ok(header.includes(`href="${bookTarget}"`), file);
  assert.ok(header.includes('<details class="menu-disclosure"><summary id="toggle"'));
  assert.ok(header.includes('aria-controls="nav"'));
  assert.ok(header.includes('<nav id="nav">'));
  for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(html.includes(`id="${target}"`), file + " missing " + target);
  }
  assert.equal(header.includes('href="/doctor" aria-current="page"'), file === "doctor.html");
  for (const match of html.matchAll(/(?:href|src)="\/([^?#"]*)/g)) {
    const p = match[1] || "index.html";
    assert.ok(existsSync("public/" + p + (p.includes(".") ? "" : ".html")), p);
  }
  for (const token of [
    "<title>",
    "canonical",
    "og:title",
    "description",
    "<h1",
    "application/ld+json",
  ])
    assert.ok(html.includes(token));
}

assert.ok(!existsSync("public/tips.html"));
const homepage = readFileSync("public/index.html", "utf8");
for (const [page, section] of Object.entries({
  services: "services",
  clinic: "clinic",
  contact: "location",
})) {
  assert.ok(!existsSync("public/" + page + ".html"));
  assert.ok(homepage.includes(`id="${section}"`));
  const prefix = section === "clinic" ? "/" : "";
  assert.ok(homepage.includes(`href="${prefix}#${section}"`));
}
for (const f of readdirSync("public").filter((f) => /\.(html|xml)$/.test(f))) {
  assert.doesNotMatch(
    readFileSync("public/" + f, "utf8"),
    /Health Tips|\/tips/i,
  );
}
import { createServer } from "node:http";
import { test } from "node:test";
import enquiry from "../api/enquiry.ts";
test(
  "preview accepts a future enquiry and rejects invalid data",
  { skip: process.env.PUBLISHED === "true" },
  async () => {
    const server = createServer(enquiry);
    await new Promise<void>((resolve) =>
      server.listen(0, "127.0.0.1", resolve),
    );
    try {
      const addr = server.address();
      if (!addr || typeof addr === "string") throw Error();
      const post = (mobile: string) =>
        fetch("http://127.0.0.1:" + addr.port + "/api/enquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...good, date: "2099-01-01", mobile }),
        });
      assert.equal((await post("123")).status, 422);
      const response = await post(good.mobile);
      assert.equal(response.status, 200);
      assert.match(await response.text(), /discarded/);
    } finally {
      server.close();
    }
  },
);
