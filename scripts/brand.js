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
 ${file === "footer-logo" ? `<feColorMatrix values="2.32 .08 0 0 0  2.32 1.46 0 0 0  2.32 .55 0 0 0  2.32 1.64 0 0 -.03"/>` : `<feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  2.26 1.64 0 0 -0.05" result="mask"/>
 <feFlood flood-color="white"/>
 <feComposite in2="mask" operator="out"/>
 <feComposite in2="SourceGraphic" operator="arithmetic" k2="1" k3="1"/>`}
 </filter>
 <image width="2138" height="735" filter="url(#paper)" xlink:href="data:image/png;base64,${logo}"/>
</svg>`,
  );
}
