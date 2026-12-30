import { readFileSync, writeFileSync, cpSync } from "node:fs";
cpSync("src/static", "public", { recursive: true });
const logo = readFileSync("assets/clinic-logo.png").toString("base64");
// Use the full wordmark and its left-hand symbol from the same logo asset.
for (const [file, viewBox] of [
  ["logo", "0 15 1080 300"],
  ["symbol", "4 0 330 330"],
]) {
  writeFileSync(
    "public/" + file + ".svg",
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${viewBox}" overflow="hidden">
 <image width="1080" height="330" xlink:href="data:image/png;base64,${logo}"/>
</svg>`,
  );
}
