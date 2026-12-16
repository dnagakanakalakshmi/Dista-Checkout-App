import crypto from "node:crypto";

function bodyDigest(body) {
  return crypto.createHash("sha256").update(body).digest("hex");
}

export function scratchInternalSignature({
  secret,
  timestamp,
  method,
  pathname,
  shop,
  customer,
  body = "",
}) {
  const message = [
    timestamp,
    method.toUpperCase(),
    pathname,
    shop,
    customer,
    bodyDigest(body),
  ].join("\n");
  return crypto.createHmac("sha256", secret).update(message).digest("hex");
}

export async function isAuthorizedScratchInternalRequest(
  request,
  { secret = process.env.SCRATCH_INTERNAL_SECRET || "", now = Date.now() } = {},
) {
  const timestamp = request.headers.get("x-scratch-timestamp") || "";
  const shop = request.headers.get("x-scratch-shop") || "";
  const customer = request.headers.get("x-scratch-customer") || "";
  const supplied = request.headers.get("x-scratch-signature") || "";
  if (
    Buffer.byteLength(secret) < 32 ||
    !timestamp ||
    !shop ||
    !customer ||
    !/^\d+$/.test(timestamp)
  ) {
    return false;
  }
  if (Math.abs(now - Number(timestamp)) > 60_000) return false;
  if (!/^[a-f\d]{64}$/i.test(supplied)) return false;

  const body = Buffer.from(await request.clone().arrayBuffer());
  const expected = scratchInternalSignature({
    secret,
    timestamp,
    method: request.method,
    pathname: new URL(request.url).pathname,
    shop,
    customer,
    body,
  });
  return crypto.timingSafeEqual(Buffer.from(supplied, "hex"), Buffer.from(expected, "hex"));
}
