import type { IncomingMessage, ServerResponse } from "node:http";
import { validate } from "../src/clinic.ts";
const live = process.env.PUBLISHED === "true";
const endpoint = process.env.ENQUIRY_URL;
if (
  live &&
  (!endpoint?.startsWith("https://") ||
    !process.env.ENQUIRY_TOKEN ||
    !process.env.SITE_URL?.startsWith("https://"))
)
  throw Error("Missing production settings");
let reset = 0,
  count = 0;
export default async function enquiry(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse,
) {
  function reply(code: number, msg: string) {
    res.writeHead(code, {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(msg);
  }
  if (
    req.method !== "POST" ||
    req.headers["content-type"] !== "application/json" ||
    req.headers["sec-fetch-site"] === "cross-site"
  )
    return reply(403, "Invalid request.");
  if (Date.now() > reset) {
    reset = Date.now() + 60000;
    count = 0;
  }
  if (++count > 60) return reply(429, "Please try again in a minute.");
  let data: Record<string, string>;
  try {
    let body = req.body === undefined ? "" : JSON.stringify(req.body);
    if (body.length > 4096) return reply(413, "Request too large.");
    if (req.body === undefined) {
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 4096) return reply(413, "Request too large.");
      }
    }
    data = JSON.parse(body);
    if (
      Object.keys(data).some(
        (k) =>
          ![
            "name",
            "email",
            "mobile",
            "date",
            "time",
            "service",
            "mode",
            "message",
          ].includes(k),
      )
    )
      throw Error();
    const error = validate(data);
    if (error) return reply(422, error);
  } catch {
    return reply(400, "Check the form and try again.");
  }
  if (!live)
    return reply(
      200,
      "Preview successful. Details validated and discarded. No enquiry sent or appointment booked.",
    );
  try {
    const r = await fetch(endpoint!, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + process.env.ENQUIRY_TOKEN,
      },
      body: JSON.stringify(data),
    });
    if (r.ok)
      return reply(
        200,
        "Enquiry received. Please wait for the clinic to confirm your appointment.",
      );
  } catch {}
  return reply(
    502,
    "Delivery could not be verified. Please contact reception.",
  );
}
