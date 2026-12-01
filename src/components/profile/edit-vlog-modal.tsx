"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Require_id } from "mongoose";
import type { Vlog } from "@/models/vlog";
import Popup from "@/components/popup";
import { generateThumbnail } from "@/lib/generate-thumbnail";

const fileInputClass =
  "w-full min-w-0 font-montserrat text-white text-xs sm:text-sm file:mr-3 file:rounded-[6px] file:border-0 file:bg-white/15 file:px-3 file:py-1 file:font-montserrat file:text-white file:cursor-pointer";

export default function EditVlogModal({
  vlog,
  canEdit = true,
  onClose,
  onSaved,
}: {
  vlog: Require_id<Vlog> | null;
  canEdit?: boolean;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [title, setTitle] = useState(vlog?.title ?? "");
  const [description, setDescription] = useState(vlog?.description ?? "");
  const [tags, setTags] = useState((vlog?.tags ?? []).join(", "));
  const [video, setVideo] = useState<File | null>(null);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const generationRef = useRef(0);
  const customThumbnailRef = useRef(false);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  async function handleVideoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    const generation = ++generationRef.current;
    setVideo(file);
    setFormError(null);
    if (!file) {
      if (!customThumbnailRef.current) {
        setThumbnail(null);
        setPreviewUrl(null);
      }
      return;
    }
    // keep a thumbnail the user picked themselves
    if (customThumbnailRef.current) return;

    const generated = await generateThumbnail(file);
    if (generation !== generationRef.current) return;
    setThumbnail(generated);
    setPreviewUrl(generated ? URL.createObjectURL(generated) : null);
  }

  function handleThumbnailChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    generationRef.current++;
    customThumbnailRef.current = Boolean(file);
    setThumbnail(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
    setFormError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit || submitting) return;
    setFormError(null);
    if (!title.trim()) {
      setFormError("Titlul este obligatoriu");
      return;
    }
    setSubmitting(true);
    try {
      const body = new FormData();
      body.set("title", title.trim());
      body.set("description", description.trim());
      body.set("tags", tags);
      if (video) body.set("video", video);
      if (thumbnail) body.set("thumbnail", thumbnail);

      const url = vlog ? `/api/vlogs/${vlog._id}` : "/api/vlogs";
      const res = await fetch(url, {
        method: vlog ? "PUT" : "POST",
        body,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setFormError(json.error ?? "Nu am putut salva vlogul");
        return;
      }
      onClose();
      await onSaved();
    } catch {
      setFormError("A aparut o eroare de retea");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!vlog) return;
    if (!confirm("Sigur vrei sa stergi acest vlog?")) return;
    try {
      const res = await fetch(`/api/vlogs/${vlog._id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        alert(json.error ?? "Nu am putut sterge vlogul");
        return;
      }
      onClose();
      await onSaved();
    } catch {
      alert("A aparut o eroare de retea");
    }
  }

  return (
    <Popup onClose={onClose} className="max-w-2xl">
      <form onSubmit={handleSubmit} className="flex flex-col">
        <div className="flex flex-col md:flex-row gap-5 md:gap-8 mt-4">
          <div className="relative flex items-center justify-center w-full md:w-1/2 aspect-video rounded-[16px] bg-[#3F63E0] overflow-hidden">
            {previewUrl || vlog?.thumbnailUrl ? (
              <Image
                src={previewUrl ?? String(vlog?.thumbnailUrl)}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <Image src="/svgs/play.svg" alt="" width={70} height={70} />
            )}
          </div>
          <div className="flex flex-col justify-center gap-3 w-full md:w-1/2">
            <label className="flex items-end gap-3 border-b border-white pb-1">
              <span className="font-montserrat text-white text-sm sm:text-base whitespace-nowrap">
                Video name:
              </span>
              <input
                className="w-full min-w-0 bg-transparent font-montserrat text-white text-sm sm:text-base outline-none disabled:opacity-70"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={!canEdit}
              />
            </label>
            <label className="flex items-end gap-3 border-b border-white pb-1">
              <span className="font-montserrat text-white text-sm sm:text-base whitespace-nowrap">
                Description:
              </span>
              <input
                className="w-full min-w-0 bg-transparent font-montserrat text-white text-sm sm:text-base outline-none disabled:opacity-70"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={!canEdit}
              />
            </label>
            <label className="flex items-end gap-3 border-b border-white pb-1">
              <span className="font-montserrat text-white text-sm sm:text-base whitespace-nowrap">
                Tags:
              </span>
              <input
                className="w-full min-w-0 bg-transparent font-montserrat text-white text-sm sm:text-base outline-none disabled:opacity-70"
                placeholder="NONE"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                disabled={!canEdit}
              />
            </label>
            {canEdit && !vlog && (
              <label className="flex flex-col gap-1">
                <span className="font-montserrat text-white text-sm">
                  Video file (optional):
                </span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/ogg"
                  onChange={handleVideoChange}
                  className={fileInputClass}
                />
              </label>
            )}
            {canEdit && (
              <label className="flex flex-col gap-1">
                <span className="font-montserrat text-white text-sm">
                  Thumbnail (optional):
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleThumbnailChange}
                  className={fileInputClass}
                />
              </label>
            )}
            {!canEdit && (
              <p className="font-montserrat text-white/80 text-sm">
                Poti doar sa stergi acest vlog
              </p>
            )}
            {formError && (
              <p className="font-montserrat text-red-200 text-sm">
                {formError}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
          {vlog && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={submitting}
              className="bg-[#4D4D4D] shadow-2xl text-white font-montserrat font-bold text-base px-6 py-2.5 rounded-[8px] cursor-pointer hover:opacity-90 disabled:opacity-60"
            >
              Delete video
            </button>
          )}
          {canEdit && (
            <button
              type="submit"
              disabled={submitting}
              className="bg-[#4D4D4D] shadow-2xl text-white font-montserrat font-bold text-base px-6 py-2.5 rounded-[8px] cursor-pointer hover:opacity-90 disabled:opacity-60"
            >
              {submitting
                ? "Se salveaza..."
                : vlog
                  ? "Save changes"
                  : "Post video"}
            </button>
          )}
        </div>
      </form>
    </Popup>
  );
}
