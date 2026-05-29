import crypto from "crypto";

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

function getAdminSecret() {
  return process.env.GALLERY_ADMIN_PASSWORD || "";
}

export function isGalleryAdminConfigured() {
  return Boolean(getAdminSecret());
}

export function verifyGalleryPassword(password) {
  const secret = getAdminSecret();
  if (!secret || typeof password !== "string") return false;

  const a = Buffer.from(password);
  const b = Buffer.from(secret);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createGalleryToken() {
  const secret = getAdminSecret();
  if (!secret) {
    throw new Error("GALLERY_ADMIN_PASSWORD is not configured");
  }

  const exp = Date.now() + TOKEN_TTL_MS;
  const sig = crypto.createHmac("sha256", secret).update(String(exp)).digest("hex");
  return `${exp}.${sig}`;
}

export function verifyGalleryToken(token) {
  const secret = getAdminSecret();
  if (!secret || typeof token !== "string") return false;

  const [expStr, sig] = token.split(".");
  if (!expStr || !sig) return false;

  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;

  const expected = crypto.createHmac("sha256", secret).update(expStr).digest("hex");

  try {
    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expected, "hex");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function getBearerToken(req) {
  const header = req.headers?.authorization || req.headers?.Authorization;
  if (!header || typeof header !== "string") return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

export function requireGalleryAuth(req, res) {
  const token = getBearerToken(req);
  if (!verifyGalleryToken(token)) {
    if (typeof res.status === "function") {
      res.status(401).json({ ok: false, error: "Unauthorized" });
    } else {
      res.statusCode = 401;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ ok: false, error: "Unauthorized" }));
    }
    return false;
  }
  return true;
}
