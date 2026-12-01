import type { Vlog } from "@/models/vlog";

export function parseVlogForm(formData: FormData): {
  fields: Partial<Vlog>;
  video: File | null;
  thumbnail: File | null;
} {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const tags = String(formData.get("tags") ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  const video = formData.get("video");
  const thumbnail = formData.get("thumbnail");

  return {
    fields: { title, description, tags },
    video: video instanceof File && video.size > 0 ? video : null,
    thumbnail:
      thumbnail instanceof File && thumbnail.size > 0 ? thumbnail : null,
  };
}
