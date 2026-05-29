const TOKEN_KEY = "ism-gallery-admin-token";

export function getGalleryAdminToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setGalleryAdminToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearGalleryAdminToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

async function parseResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchGalleryItems() {
  const res = await fetch("/api/gallery");
  const data = await parseResponse(res);
  return data.items || [];
}

export async function loginGalleryAdmin(password) {
  const res = await fetch("/api/gallery/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  const data = await parseResponse(res);
  setGalleryAdminToken(data.token);
  return data;
}

export async function getCloudinaryUploadSignature() {
  const token = getGalleryAdminToken();
  const res = await fetch("/api/gallery/sign", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseResponse(res);
}

export async function uploadImageToCloudinary(file) {
  const sign = await getCloudinaryUploadSignature();
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", sign.apiKey);
  formData.append("timestamp", String(sign.timestamp));
  formData.append("signature", sign.signature);
  formData.append("folder", sign.folder);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`,
    { method: "POST", body: formData },
  );

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error?.message || "Cloudinary upload failed");
  }

  return data.secure_url;
}

export async function createGalleryItem(payload) {
  const token = getGalleryAdminToken();
  const res = await fetch("/api/gallery/items", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}
