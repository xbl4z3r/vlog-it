import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");
const PUBLIC_PREFIX = "/uploads/";
const MAX_BYTES = {
  video: 100 * 1024 * 1024,
  thumbnail: 5 * 1024 * 1024,
} as const;

const EXTENSIONS: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/ogg": "ogg",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const FOLDERS = {
  video: "videos",
  thumbnail: "thumbnails",
} as const;

export type UploadKind = keyof typeof MAX_BYTES;

export async function saveUpload(
  file: File,
  kind: UploadKind,
): Promise<string> {
  if (!file || typeof file === "string" || file.size === 0) {
    throw new Error("Fisier invalid");
  }

  const extension = EXTENSIONS[file.type];
  if (
    !extension ||
    !file.type.startsWith(kind === "video" ? "video/" : "image/")
  ) {
    throw new Error(
      kind === "video"
        ? "Format video neacceptat"
        : "Format imagine neacceptat",
    );
  }
  if (file.size > MAX_BYTES[kind]) {
    throw new Error(
      kind === "video"
        ? "Video prea mare (maxim 100 MB)"
        : "Imagine prea mare (maxim 5 MB)",
    );
  }

  const directory = path.join(UPLOAD_ROOT, FOLDERS[kind]);
  await mkdir(directory, { recursive: true });
  const filename = `${randomUUID()}.${extension}`;
  await writeFile(
    path.join(directory, filename),
    Buffer.from(await file.arrayBuffer()),
  );

  return `${PUBLIC_PREFIX}${FOLDERS[kind]}/${filename}`;
}

export async function deleteUpload(url: string | null | undefined) {
  if (!url || !url.startsWith(PUBLIC_PREFIX)) return;

  const resolved = path.resolve(UPLOAD_ROOT, url.slice(PUBLIC_PREFIX.length));
  if (
    resolved !== UPLOAD_ROOT &&
    !resolved.startsWith(UPLOAD_ROOT + path.sep)
  ) {
    return;
  }

  await unlink(resolved);
}
