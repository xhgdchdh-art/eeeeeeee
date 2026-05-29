import {
  createGalleryToken,
  isGalleryAdminConfigured,
  requireGalleryAuth,
  verifyGalleryPassword,
} from "./galleryAuth.js";
import { createUploadSignature, isCloudinaryConfigured } from "./cloudinarySign.js";
import {
  addGalleryItem,
  createGalleryItemId,
  getGalleryStorageMode,
  listGalleryItems,
} from "./galleryStore.js";
import { UPLOAD_CATEGORIES } from "../src/data/galleryData.js";

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    if (req.body && typeof req.body === "object") {
      resolve(req.body);
      return;
    }

    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, payload) {
  if (typeof res.status === "function") {
    res.status(status).json(payload);
    return;
  }
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(payload));
}

function normalizeItem(item) {
  return {
    id: String(item.id),
    title: String(item.title),
    category: String(item.category),
    vehicle: String(item.vehicle),
    beforeImage: String(item.beforeImage),
    afterImage: String(item.afterImage),
    description: String(item.description),
    uploadedAt: item.uploadedAt || null,
    uploaded: Boolean(item.uploaded),
  };
}

export async function handleGalleryGet(_req, res) {
  const uploaded = await listGalleryItems();
  const items = uploaded.map(normalizeItem);

  sendJson(res, 200, {
    ok: true,
    items,
    storage: getGalleryStorageMode(),
  });
}

export async function handleGalleryAuth(req, res) {
  if (!isGalleryAdminConfigured()) {
    sendJson(res, 503, {
      ok: false,
      error: "Gallery admin is not configured on the server",
    });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { ok: false, error: "Invalid JSON body" });
    return;
  }

  const password = body.password;
  if (!verifyGalleryPassword(password)) {
    sendJson(res, 401, { ok: false, error: "Incorrect password" });
    return;
  }

  const token = createGalleryToken();
  sendJson(res, 200, {
    ok: true,
    token,
    expiresInHours: 12,
  });
}

export async function handleGallerySign(req, res) {
  if (!requireGalleryAuth(req, res)) return;

  if (!isCloudinaryConfigured()) {
    sendJson(res, 503, {
      ok: false,
      error: "Cloudinary is not configured on the server",
    });
    return;
  }

  try {
    const signature = createUploadSignature();
    sendJson(res, 200, { ok: true, ...signature });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error: err.message || "Failed to create upload signature",
    });
  }
}

export async function handleGalleryCreateItem(req, res) {
  if (!requireGalleryAuth(req, res)) return;

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { ok: false, error: "Invalid JSON body" });
    return;
  }

  const title = String(body.title || "").trim();
  const vehicle = String(body.vehicle || "").trim();
  const category = String(body.category || "").trim();
  const description = String(body.description || "").trim();
  const imageUrl = String(body.imageUrl || "").trim();

  if (!title || !vehicle || !category || !description || !imageUrl) {
    sendJson(res, 400, {
      ok: false,
      error: "title, vehicle, category, description, and imageUrl are required",
    });
    return;
  }

  if (!UPLOAD_CATEGORIES.includes(category)) {
    sendJson(res, 400, { ok: false, error: "Invalid category" });
    return;
  }

  if (!/^https?:\/\//i.test(imageUrl)) {
    sendJson(res, 400, { ok: false, error: "imageUrl must be a valid URL" });
    return;
  }

  const item = {
    id: createGalleryItemId(),
    title,
    vehicle,
    category,
    description,
    beforeImage: imageUrl,
    afterImage: imageUrl,
    uploadedAt: new Date().toISOString(),
    uploaded: true,
  };

  try {
    await addGalleryItem(item);
    sendJson(res, 201, { ok: true, item: normalizeItem(item) });
  } catch (err) {
    console.error("[gallery-items]", err);
    sendJson(res, 500, {
      ok: false,
      error: err.message || "Failed to save gallery item",
    });
  }
}

export async function dispatchGalleryApi(req, res, pathname) {
  const method = req.method || "GET";

  if (pathname === "/api/gallery" && method === "GET") {
    try {
      await handleGalleryGet(req, res);
    } catch (err) {
      console.error("[gallery-get]", err);
      sendJson(res, 500, { ok: false, error: "Failed to load gallery items" });
    }
    return true;
  }

  if (pathname === "/api/gallery/auth" && method === "POST") {
    await handleGalleryAuth(req, res);
    return true;
  }

  if (pathname === "/api/gallery/sign" && method === "POST") {
    await handleGallerySign(req, res);
    return true;
  }

  if (pathname === "/api/gallery/items" && method === "POST") {
    await handleGalleryCreateItem(req, res);
    return true;
  }

  if (pathname.startsWith("/api/gallery")) {
    sendJson(res, 404, { ok: false, error: "Not found" });
    return true;
  }

  return false;
}
