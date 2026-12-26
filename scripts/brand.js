import { readFileSync, writeFileSync, cpSync } from "node:fs";
cpSync("src/static", "public", { recursive: true });
const logo = readFileSync("assets/brand.png").toString("base64");
// The source is RGB on black. Treat the purple and green channels as coverage.
for (const [file, viewBox] of [
  ["logo", "32 110 2068 510"],
  ["footer-logo", "32 110 2068 510"],
  ["symbol", "34 110 510 510"],
]) {
  writeFileSync(
    "public/" + file + ".svg",
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${viewBox}">
 <filter id="paper" color-interpolation-filters="sRGB">
 <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.26 1.64 0 0 -0.05" result="mask"/>
 <feFlood flood-color="#07599b"/>
 <feComposite in2="mask" operator="in"/>
 </filter>
 <image width="2138" height="735" filter="url(#paper)" xlink:href="data:image/png;base64,${logo}"/>
</svg>`,
  );
}
