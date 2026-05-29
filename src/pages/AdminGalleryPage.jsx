import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { UPLOAD_CATEGORIES } from "../data/galleryData";
import { Container, GlassCard, Section } from "../components/Section";
import {
  clearGalleryAdminToken,
  createGalleryItem,
  getGalleryAdminToken,
  loginGalleryAdmin,
  uploadImageToCloudinary,
} from "../lib/galleryApi";
import usePageMeta from "../hooks/usePageMeta";

const emptyForm = {
  title: "",
  vehicle: "",
  category: UPLOAD_CATEGORIES[0],
  description: "",
};

export default function AdminGalleryPage() {
  usePageMeta({
    title: "Gallery Admin | ISM Auto Repairs",
    description: "Private gallery administration",
  });

  const [token, setToken] = useState(() => getGalleryAdminToken());
  const [password, setPassword] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [authError, setAuthError] = useState(null);
  const [formError, setFormError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);

  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    const created = !meta;
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "robots");
      document.head.appendChild(meta);
    }
    const previous = meta.getAttribute("content");
    meta.setAttribute("content", "noindex, nofollow");

    return () => {
      if (created) meta.remove();
      else if (previous) meta.setAttribute("content", previous);
      else meta.removeAttribute("content");
    };
  }, []);

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(imageFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const onLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError(null);

    try {
      const data = await loginGalleryAdmin(password);
      setToken(data.token);
      setPassword("");
    } catch (err) {
      setAuthError(err.message || "Login failed");
    } finally {
      setLoggingIn(false);
    }
  };

  const onLogout = () => {
    clearGalleryAdminToken();
    setToken(null);
    setForm(emptyForm);
    setImageFile(null);
    setSuccess(null);
    setFormError(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setSuccess(null);

    try {
      if (!imageFile) {
        throw new Error("Please choose an image to upload");
      }

      const imageUrl = await uploadImageToCloudinary(imageFile);
      await createGalleryItem({
        title: form.title,
        vehicle: form.vehicle,
        category: form.category,
        description: form.description,
        imageUrl,
      });

      setForm(emptyForm);
      setImageFile(null);
      setSuccess("Gallery item published. It will appear on the public gallery page.");
    } catch (err) {
      setFormError(err.message || "Upload failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Section id="admin-gallery" className="gallery-page admin-gallery-page">
      <Container>
        <div className="mx-auto max-w-2xl pt-6">
          <div className="text-[11px] font-semibold tracking-[0.26em] text-white/50">
            PRIVATE ADMIN
          </div>
          <h1 className="font-display mt-5 text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
            Gallery Upload
          </h1>
          <p className="mt-4 text-base leading-relaxed text-white/70">
            This page is not linked from the public site. Sign in to upload repair photos to Cloudinary and publish them
            to the gallery.
          </p>

          {!token ? (
            <motion.form
              onSubmit={onLogin}
              className="mt-10"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <GlassCard className="admin-gallery-card p-6 sm:p-8">
                <label className="admin-gallery-label" htmlFor="admin-password">
                  Admin password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="admin-gallery-input mt-2"
                  placeholder="Enter gallery admin password"
                  required
                />
                {authError ? <p className="admin-gallery-error mt-3">{authError}</p> : null}
                <button type="submit" disabled={loggingIn} className="admin-gallery-submit mt-6">
                  {loggingIn ? "Signing in…" : "Sign in"}
                </button>
              </GlassCard>
            </motion.form>
          ) : (
            <motion.form
              onSubmit={onSubmit}
              className="mt-10"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <GlassCard className="admin-gallery-card p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm text-cyan-glow/90">Signed in</p>
                  <button type="button" onClick={onLogout} className="admin-gallery-link-btn">
                    Sign out
                  </button>
                </div>

                <div className="mt-6">
                  <label className="admin-gallery-label" htmlFor="gallery-image">
                    Image
                  </label>
                  <input
                    id="gallery-image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    className="admin-gallery-file mt-2"
                    required
                  />
                  {previewUrl ? (
                    <img src={previewUrl} alt="Preview" className="admin-gallery-preview mt-4" />
                  ) : null}
                </div>

                <div className="mt-5">
                  <label className="admin-gallery-label" htmlFor="gallery-title">
                    Title
                  </label>
                  <input
                    id="gallery-title"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    className="admin-gallery-input mt-2"
                    placeholder="e.g. Turbocharger replacement"
                    required
                  />
                </div>

                <div className="mt-5">
                  <label className="admin-gallery-label" htmlFor="gallery-vehicle">
                    Vehicle make / model
                  </label>
                  <input
                    id="gallery-vehicle"
                    value={form.vehicle}
                    onChange={(e) => setForm((f) => ({ ...f, vehicle: e.target.value }))}
                    className="admin-gallery-input mt-2"
                    placeholder="e.g. BMW 320d F30"
                    required
                  />
                </div>

                <div className="mt-5">
                  <label className="admin-gallery-label" htmlFor="gallery-category">
                    Category
                  </label>
                  <select
                    id="gallery-category"
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="admin-gallery-input mt-2"
                    required
                  >
                    {UPLOAD_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-5">
                  <label className="admin-gallery-label" htmlFor="gallery-description">
                    Short description
                  </label>
                  <textarea
                    id="gallery-description"
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    className="admin-gallery-textarea mt-2"
                    rows={4}
                    placeholder="Brief summary of the repair work"
                    required
                  />
                </div>

                {formError ? <p className="admin-gallery-error mt-4">{formError}</p> : null}
                {success ? <p className="admin-gallery-success mt-4">{success}</p> : null}

                <button type="submit" disabled={submitting} className="admin-gallery-submit mt-6">
                  {submitting ? "Uploading…" : "Publish to gallery"}
                </button>
              </GlassCard>
            </motion.form>
          )}
        </div>
      </Container>
    </Section>
  );
}
