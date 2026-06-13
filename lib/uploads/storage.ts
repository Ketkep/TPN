import "server-only";
import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";

// Storage abstraction so the backing store (local disk now, S3/R2 later) can be
// swapped without touching callers. v1 ships a local-disk implementation that
// writes under public/uploads/YYYY/MM.

export interface StoredFile {
  url: string; // public URL, e.g. /uploads/2026/06/file.png
  relativePath: string; // path relative to the public dir
}

export interface StorageDriver {
  save(buffer: Buffer, filename: string): Promise<StoredFile>;
  delete(relativePath: string): Promise<void>;
}

const PUBLIC_DIR = path.join(process.cwd(), "public");

class LocalDiskStorage implements StorageDriver {
  async save(buffer: Buffer, filename: string): Promise<StoredFile> {
    const now = new Date();
    const yyyy = String(now.getFullYear());
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dir = path.join("uploads", yyyy, mm);
    const absDir = path.join(PUBLIC_DIR, dir);
    await mkdir(absDir, { recursive: true });

    const unique = `${Date.now()}-${filename}`;
    const relativePath = path.join(dir, unique);
    await writeFile(path.join(PUBLIC_DIR, relativePath), buffer);

    return {
      url: "/" + relativePath.split(path.sep).join("/"),
      relativePath: relativePath.split(path.sep).join("/"),
    };
  }

  async delete(relativePath: string): Promise<void> {
    // Guard against path traversal: only delete inside public/uploads.
    const safe = relativePath.replace(/^\/+/, "");
    if (!safe.startsWith("uploads/")) return;
    const abs = path.join(PUBLIC_DIR, safe);
    if (!abs.startsWith(path.join(PUBLIC_DIR, "uploads"))) return;
    await unlink(abs).catch(() => undefined);
  }
}

export const storage: StorageDriver = new LocalDiskStorage();
