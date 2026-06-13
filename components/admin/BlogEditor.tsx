"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createPost, updatePost, previewMarkdown, type PostInput } from "@/lib/actions/blog";
import { slugify } from "@/lib/slug";
import MediaPicker from "./MediaPicker";
import type { MediaItem } from "@/lib/actions/media";

type PostStatus = "DRAFT" | "REVIEW" | "PUBLISHED" | "ARCHIVED";

export interface BlogEditorInitial {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  categoryId: string;
  tags: string;
  featuredImageId: string;
  featuredImageUrl: string;
  status: PostStatus;
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
}

export default function BlogEditor({
  initial,
  categories,
  canPublish,
}: {
  initial: BlogEditorInitial;
  categories: { id: string; name: string }[];
  canPublish: boolean;
}) {
  const router = useRouter();
  const isEdit = Boolean(initial.id);

  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  // Track whether the slug was edited by hand; if not, keep it synced to title.
  const [slugTouched, setSlugTouched] = useState(initial.slug.length > 0);
  const [excerpt, setExcerpt] = useState(initial.excerpt);
  const [content, setContent] = useState(initial.content);
  const [categoryId, setCategoryId] = useState(initial.categoryId);
  const [tags, setTags] = useState(initial.tags);
  const [featuredImageId, setFeaturedImageId] = useState(initial.featuredImageId);
  const [featuredImageUrl, setFeaturedImageUrl] = useState(initial.featuredImageUrl);
  const [metaTitle, setMetaTitle] = useState(initial.metaTitle);
  const [metaDescription, setMetaDescription] = useState(initial.metaDescription);
  const [ogTitle, setOgTitle] = useState(initial.ogTitle);
  const [ogDescription, setOgDescription] = useState(initial.ogDescription);
  const [status, setStatus] = useState<PostStatus>(initial.status);

  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const [showPreview, setShowPreview] = useState(false);
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);

  const touch = () => {
    setDirty(true);
    setFlash(null);
  };

  const onTitleChange = (value: string) => {
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
    touch();
  };

  // Debounced server-side Markdown preview (sanitised HTML) while the preview
  // pane is open.
  useEffect(() => {
    if (!showPreview) return;
    let cancelled = false;
    setPreviewLoading(true);
    const handle = setTimeout(async () => {
      try {
        const html = await previewMarkdown(content);
        if (!cancelled) setPreviewHtml(html);
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [content, showPreview]);

  const buildInput = (nextStatus: PostStatus): PostInput => ({
    title,
    slug,
    excerpt,
    content,
    categoryId: categoryId || undefined,
    tags,
    featuredImageId: featuredImageId || undefined,
    status: nextStatus,
    metaTitle: metaTitle || undefined,
    metaDescription: metaDescription || undefined,
    ogTitle: ogTitle || undefined,
    ogDescription: ogDescription || undefined,
  });

  const save = async (nextStatus: PostStatus, okMsg: string) => {
    setBusy(true);
    setFlash(null);
    try {
      const input = buildInput(nextStatus);
      if (isEdit && initial.id) {
        const res = await updatePost(initial.id, input);
        if (res.ok) {
          setStatus(nextStatus);
          setDirty(false);
          setFlash({ type: "success", msg: okMsg });
          router.refresh();
        } else {
          setFlash({ type: "error", msg: res.error ?? "Er ging iets mis." });
        }
      } else {
        const res = await createPost(input);
        if (res.ok && res.id) {
          setFlash({ type: "success", msg: okMsg });
          router.push(`/admin/blog/${res.id}`);
        } else {
          setFlash({ type: "error", msg: res.error ?? "Er ging iets mis." });
        }
      }
    } catch {
      setFlash({ type: "error", msg: "Er ging iets mis bij het opslaan." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {flash && <p className={`flash flash-${flash.type}`}>{flash.msg}</p>}
      {dirty && <p className="flash flash-error">Je hebt niet-opgeslagen wijzigingen.</p>}

      <div className="panel">
        <div className="field">
          <label htmlFor="post-title">Titel</label>
          <input
            id="post-title"
            className="input"
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="post-slug">Slug</label>
          <p className="help">De URL van het bericht: /nieuws/{slug || "…"}</p>
          <input
            id="post-slug"
            className="input"
            type="text"
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              setSlugTouched(true);
              touch();
            }}
          />
        </div>

        <div className="field">
          <label htmlFor="post-excerpt">Samenvatting</label>
          <textarea
            id="post-excerpt"
            className="textarea"
            rows={3}
            value={excerpt}
            onChange={(e) => {
              setExcerpt(e.target.value);
              touch();
            }}
          />
        </div>

        <div className="field">
          <label htmlFor="post-category">Categorie</label>
          <select
            id="post-category"
            className="input"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              touch();
            }}
          >
            <option value="">— Geen categorie —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="post-tags">Tags</label>
          <p className="help">Gescheiden door komma&apos;s.</p>
          <input
            id="post-tags"
            className="input"
            type="text"
            value={tags}
            onChange={(e) => {
              setTags(e.target.value);
              touch();
            }}
          />
        </div>

        <div className="field">
          <label>Uitgelichte afbeelding</label>
          <div className="btn-row">
            <button type="button" className="abtn abtn-ghost" onClick={() => setPickerOpen(true)}>
              {featuredImageUrl ? "Afbeelding wijzigen" : "Afbeelding kiezen"}
            </button>
            {featuredImageUrl && (
              <button
                type="button"
                className="abtn abtn-danger"
                onClick={() => {
                  setFeaturedImageId("");
                  setFeaturedImageUrl("");
                  touch();
                }}
              >
                Verwijderen
              </button>
            )}
          </div>
          {featuredImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={featuredImageUrl}
              alt=""
              style={{ marginTop: ".5rem", maxHeight: 160, borderRadius: 8 }}
            />
          ) : null}
        </div>
      </div>

      <div className="panel">
        <div className="panel-section-title">
          <h2>Inhoud</h2>
          <button
            type="button"
            className={`abtn ${showPreview ? "abtn-primary" : "abtn-ghost"}`}
            onClick={() => setShowPreview((v) => !v)}
          >
            {showPreview ? "Bewerken" : "Voorbeeld"}
          </button>
        </div>
        {showPreview ? (
          previewLoading ? (
            <p className="empty-state">Voorbeeld laden…</p>
          ) : (
            <div
              className="field"
              style={{ background: "var(--tpn-cream)", padding: "1rem", borderRadius: 8 }}
              dangerouslySetInnerHTML={{ __html: previewHtml }}
            />
          )
        ) : (
          <div className="field">
            <p className="help">Markdown wordt ondersteund.</p>
            <textarea
              className="textarea"
              rows={18}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                touch();
              }}
            />
          </div>
        )}
      </div>

      <div className="panel">
        <div className="panel-section-title">
          <h2>SEO</h2>
        </div>
        <div className="field">
          <label htmlFor="seo-meta-title">Meta titel</label>
          <input
            id="seo-meta-title"
            className="input"
            type="text"
            value={metaTitle}
            onChange={(e) => {
              setMetaTitle(e.target.value);
              touch();
            }}
          />
        </div>
        <div className="field">
          <label htmlFor="seo-meta-description">Meta omschrijving</label>
          <textarea
            id="seo-meta-description"
            className="textarea"
            rows={2}
            value={metaDescription}
            onChange={(e) => {
              setMetaDescription(e.target.value);
              touch();
            }}
          />
        </div>
        <div className="field">
          <label htmlFor="seo-og-title">OG titel</label>
          <input
            id="seo-og-title"
            className="input"
            type="text"
            value={ogTitle}
            onChange={(e) => {
              setOgTitle(e.target.value);
              touch();
            }}
          />
        </div>
        <div className="field">
          <label htmlFor="seo-og-description">OG omschrijving</label>
          <textarea
            id="seo-og-description"
            className="textarea"
            rows={2}
            value={ogDescription}
            onChange={(e) => {
              setOgDescription(e.target.value);
              touch();
            }}
          />
        </div>
      </div>

      <div className="panel" style={{ position: "sticky", bottom: 0 }}>
        <div className="btn-row">
          <button
            type="button"
            className="abtn abtn-secondary"
            disabled={busy}
            onClick={() => save("DRAFT", "Concept opgeslagen.")}
          >
            Concept opslaan
          </button>

          {!canPublish && (
            <button
              type="button"
              className="abtn abtn-primary"
              disabled={busy}
              onClick={() => save("REVIEW", "Ingediend ter review.")}
            >
              Ter review indienen
            </button>
          )}

          {canPublish && (
            <button
              type="button"
              className="abtn abtn-primary"
              disabled={busy}
              onClick={() => save("PUBLISHED", "Bericht gepubliceerd.")}
            >
              Publiceren
            </button>
          )}

          <a
            className="abtn abtn-ghost"
            href={status === "PUBLISHED" ? `/nieuws/${slug}` : undefined}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={status !== "PUBLISHED"}
            style={
              status !== "PUBLISHED"
                ? { marginLeft: "auto", opacity: 0.5, pointerEvents: "none" }
                : { marginLeft: "auto" }
            }
          >
            Voorbeeld op site
          </a>
        </div>
      </div>

      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(item: MediaItem) => {
          setFeaturedImageId(item.id);
          setFeaturedImageUrl(item.url);
          setPickerOpen(false);
          touch();
        }}
      />
    </>
  );
}
