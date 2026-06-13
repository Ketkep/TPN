// Upload validation: extension + MIME allowlist, size cap, filename hardening.
// SVG and video are intentionally excluded in v1 (SVG is an XSS vector).

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED: Record<string, string[]> = {
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  png: ["image/png"],
  webp: ["image/webp"],
  pdf: ["application/pdf"],
};

export interface UploadCheck {
  ok: boolean;
  error?: string;
  ext?: string;
}

export function checkUpload(
  originalName: string,
  mimeType: string,
  size: number,
): UploadCheck {
  if (size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "Bestand is groter dan 10 MB." };
  }
  const ext = originalName.split(".").pop()?.toLowerCase() ?? "";
  const allowedMimes = ALLOWED[ext];
  if (!allowedMimes) {
    return {
      ok: false,
      error: "Bestandstype niet toegestaan. Toegestaan: jpg, jpeg, png, webp, pdf.",
    };
  }
  if (!allowedMimes.includes(mimeType)) {
    return { ok: false, error: "Bestandsinhoud komt niet overeen met de extensie." };
  }
  return { ok: true, ext };
}

// Normalize a filename to prevent path injection and odd characters.
export function normalizeFilename(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "bestand";
  const dot = base.lastIndexOf(".");
  const stem = (dot > 0 ? base.slice(0, dot) : base)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "bestand";
  const ext = (dot > 0 ? base.slice(dot + 1) : "").toLowerCase().replace(/[^a-z0-9]/g, "");
  return ext ? `${stem}.${ext}` : stem;
}
