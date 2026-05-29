import fs from "fs/promises";
import path from "path";

const KV_KEY = "ism-gallery:items";
const FILE_PATH = path.join(process.cwd(), "data", "gallery-uploads.json");

function useKvStorage() {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

async function readJsonFile() {
  try {
    const raw = await fs.readFile(FILE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "ENOENT") {
      return [];
    }
    throw err;
  }
}

async function writeJsonFile(items) {
  await fs.mkdir(path.dirname(FILE_PATH), { recursive: true });
  await fs.writeFile(FILE_PATH, JSON.stringify(items, null, 2), "utf8");
}

async function getKvClient() {
  const { kv } = await import("@vercel/kv");
  return kv;
}

async function getItemsFromKv() {
  const kv = await getKvClient();
  const items = await kv.get(KV_KEY);
  return Array.isArray(items) ? items : [];
}

async function saveItemsToKv(items) {
  const kv = await getKvClient();
  await kv.set(KV_KEY, items);
}

export function getGalleryStorageMode() {
  if (useKvStorage()) return "kv";
  return "file";
}

export async function listGalleryItems() {
  if (useKvStorage()) {
    return getItemsFromKv();
  }
  return readJsonFile();
}

/**
 * @param {import('./galleryTypes.js').GalleryItemInput} item
 */
export async function addGalleryItem(item) {
  const items = await listGalleryItems();
  const next = [item, ...items];

  if (useKvStorage()) {
    await saveItemsToKv(next);
    return item;
  }

  try {
    await writeJsonFile(next);
    return item;
  } catch (err) {
    const message =
      "Cannot save gallery items to disk in this environment. Configure Vercel KV (KV_REST_API_URL, KV_REST_API_TOKEN) or Supabase.";
    const error = new Error(message);
    error.cause = err;
    throw error;
  }
}

export function createGalleryItemId() {
  return `gallery-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
