import crypto from "crypto";

const UPLOAD_FOLDER = "ism-auto-repairs/gallery";

export function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }

  return { cloudName, apiKey, apiSecret, folder: UPLOAD_FOLDER };
}

export function isCloudinaryConfigured() {
  return getCloudinaryConfig() !== null;
}

/**
 * @param {Record<string, string | number>} params
 * @param {string} apiSecret
 */
export function signCloudinaryParams(params, apiSecret) {
  const sorted = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return crypto.createHash("sha1").update(sorted + apiSecret).digest("hex");
}

export function createUploadSignature() {
  const config = getCloudinaryConfig();
  if (!config) {
    throw new Error("Cloudinary is not configured");
  }

  const timestamp = Math.round(Date.now() / 1000);
  const params = {
    folder: config.folder,
    timestamp,
  };

  const signature = signCloudinaryParams(params, config.apiSecret);

  return {
    cloudName: config.cloudName,
    apiKey: config.apiKey,
    timestamp,
    signature,
    folder: config.folder,
  };
}
