import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { extname } from "node:path";
import enquiry from "../api/enquiry.ts";
import config from "../vercel.json" with { type: "json" };
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
  ".txt": "text/plain",
};
createServer(async (req, res) => {
  const path = req.url!.split("?")[0];
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; frame-src https://www.google.com https://maps.google.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  );
  function reply(code: number, msg: string) {
    res.writeHead(code, {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(msg);
  }
  if (path === "/api/enquiry") return enquiry(req, res);
  if (req.method !== "GET" && req.method !== "HEAD")
    return reply(405, "Method not allowed");
  const route = path.replace(/(?:\.html|\/)$/, "");
  const redirect = config.redirects.find(({ source }) => source === route);
  if (redirect) {
    res.writeHead(redirect.permanent ? 308 : 307, {
      Location: redirect.destination,
    });
    return res.end();
  }
  const file =
    path === "/"
      ? "index.html"
      : path.slice(1) + (extname(path) ? "" : ".html");
  if (!/^[a-z-]+\.[a-z0-9]+$/.test(file) || !mime[extname(file)])
    return reply(404, "Not found");
  try {
    const body = readFileSync("public/" + file);
    if (file.endsWith(".mp4")) {
      res.setHeader("Accept-Ranges", "bytes");
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
      if (range) {
        const start = Number(range[1]);
        const end = Math.min(
          Number(range[2] || body.length - 1),
          body.length - 1,
        );
        if (start > end) {
          res.setHeader("Content-Range", `bytes */${body.length}`);
          return reply(416, "Invalid range");
        }
        res.writeHead(206, {
          "Content-Type": "video/mp4",
          "Content-Range": `bytes ${start}-${end}/${body.length}`,
          "Content-Length": end - start + 1,
        });
        return res.end(body.subarray(start, end + 1));
      }
    }
    res.writeHead(200, {
      "Content-Type": mime[extname(file)],
      "Cache-Control": /webp|woff2/.test(file)
        ? "public, max-age=86400"
        : "no-cache",
    });
    res.end(body);
  } catch {
    reply(404, "Not found");
  }
}).listen(Number(process.env.PORT || 3000), process.env.HOST || "127.0.0.1");
