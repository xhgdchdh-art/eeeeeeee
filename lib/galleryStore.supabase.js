/**
 * Future Supabase storage adapter (not wired by default).
 *
 * To enable:
 * 1. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 * 2. Create table `gallery_items` (jsonb row or columns matching gallery item shape)
 * 3. Implement listGalleryItems / addGalleryItem in galleryStore.js using this module
 */

export function isSupabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export async function listGalleryItemsFromSupabase() {
  throw new Error("Supabase gallery storage is not implemented yet");
}

export async function addGalleryItemToSupabase() {
  throw new Error("Supabase gallery storage is not implemented yet");
}
