"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Require_id } from "mongoose";
import type { Vlog } from "@/models/vlog";

export default function VlogPlayer({ id }: { id: string }) {
  const [vlog, setVlog] = useState<Require_id<Vlog> | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [liking, setLiking] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const viewedIdRef = useRef<string | null>(null);
  const pathname = usePathname();

  // prevent video from still playing when navigating via the browser history buttons
  // and it still doesn't work correctly in all browsers idk what to do anymore
  // https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event
  // https://developer.mozilla.org/en-US/docs/Web/API/Window/popstate_event
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const stopVideo = () => {
      video.pause();
      video.currentTime = 0;
      video.removeAttribute("src");
      video.load();
    };
    window.addEventListener("pagehide", stopVideo);
    window.addEventListener("popstate", stopVideo);
    return () => {
      window.removeEventListener("pagehide", stopVideo);
      window.removeEventListener("popstate", stopVideo);
      stopVideo();
    };
  }, [vlog?.videoUrl]);

  // Next.js client-side back/forward does not fire pagehide or unmount for some reason ugh
  useEffect(() => {
    if (pathname.startsWith("/vlog/")) return;
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
  }, [pathname]);

  useEffect(() => {
    // StrictMode runs effects twice in dev; only one fetch should count as a view
    if (viewedIdRef.current === id) return;
    viewedIdRef.current = id;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/vlogs/${id}?view=1`, {
          cache: "no-store",
        });
        const json = await res.json().catch(() => ({}));
        if (viewedIdRef.current !== id) return;
        if (!res.ok || !json.success) {
          setError(json.error ?? "Nu am putut incarca vlogul");
          return;
        }
        setVlog(json.vlog);
        setCurrentUserId(json.userId ?? null);
      } catch {
        if (viewedIdRef.current === id) {
          setError("A aparut o eroare de retea");
        }
      } finally {
        if (viewedIdRef.current === id) {
          setLoading(false);
        }
      }
    }
    load();
  }, [id]);

  const toggleLike = useCallback(async () => {
    if (!vlog || liking || !currentUserId) return;

    const previous = vlog;
    const likes = vlog.likes ?? [];
    const liked = !likes.some((like) => String(like) === currentUserId);
    const nextLikes = liked
      ? [...likes, currentUserId]
      : likes.filter((like) => String(like) !== currentUserId);

    setLiking(true);
    setVlog({ ...vlog, likes: nextLikes });
    try {
      const res = await fetch(`/api/vlogs/${id}/like`, { method: "POST" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(json.error ?? "Nu am putut salva like-ul");
      }
      setVlog((current) =>
        current
          ? { ...current, likes: json.likes ?? current.likes }
          : current,
      );
    } catch {
      setVlog(previous);
      alert("Nu am putut salva like-ul");
    } finally {
      setLiking(false);
    }
  }, [currentUserId, id, liking, vlog]);

  const likes = vlog?.likes ?? [];
  const likedByMe = Boolean(
    currentUserId && likes.some((like) => String(like) === currentUserId),
  );

  return (
    <div className="flex flex-col flex-1 items-center font-sans">
      <main className="relative flex flex-1 w-full max-w-4xl flex-col self-center py-6 px-4 sm:px-6">
        {loading ? (
          <p className="font-montserrat text-[#2B4ED6] text-xl">
            Se incarca...
          </p>
        ) : error ? (
          <p className="font-montserrat text-red-500 text-xl">{error}</p>
        ) : (
          <section className="flex flex-col w-full bg-[#2B4ED6] rounded-[16px] p-4 sm:p-5 md:p-6 text-white shadow-xl">
            {vlog?.videoUrl ? (
              <video
                ref={videoRef}
                controls
                src={String(vlog.videoUrl)}
                className="w-full aspect-video rounded-[8px] bg-black"
              />
            ) : (
              <div className="flex items-center justify-center w-full aspect-video rounded-[8px] bg-[#3F63E0]">
                <Image src="/svgs/play.svg" alt="" width={70} height={70} />
              </div>
            )}
            <div className="flex items-start justify-between gap-4 mt-4">
              <h1 className="font-montserrat font-bold text-xl sm:text-2xl min-w-0">
                {vlog?.title ?? "Fara titlu"}
              </h1>
              <div className="flex items-center gap-3 shrink-0">
                <span className="flex items-center gap-1 font-montserrat text-xs sm:text-sm text-white/90">
                  <Image
                    src="/svgs/play-filled.svg"
                    alt=""
                    width={9}
                    height={14}
                  />
                  {vlog?.viewCount ?? 0}
                </span>
                <button
                  type="button"
                  aria-pressed={likedByMe}
                  aria-label={likedByMe ? "Retrage like-ul" : "Da un like"}
                  title={likedByMe ? "Retrage like-ul" : "Da un like"}
                  disabled={liking}
                  onClick={toggleLike}
                  className={`inline-flex items-center gap-1 rounded-full font-montserrat text-base px-2 py-1 transition-colors cursor-pointer hover:bg-white/10 disabled:cursor-wait disabled:opacity-60 ${
                    likedByMe ? "text-[#FFD166]" : "text-white/90"
                  }`}
                >
                  <svg
                    aria-hidden="true"
                    width={20}
                    height={20}
                    viewBox="0 0 24 24"
                    className={`shrink-0 ${
                      likedByMe ? "fill-[#FFD166]" : "fill-none stroke-current"
                    }`}
                    strokeWidth={2}
                  >
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                  <span className={likedByMe ? "font-semibold" : ""}>
                    {likes.length}
                  </span>
                </button>
              </div>
            </div>
            {vlog?.description && (
              <p className="font-montserrat text-sm sm:text-base text-white/90 mt-2">
                {vlog.description}
              </p>
            )}
            {vlog?.tags && vlog.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {vlog.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-montserrat text-xs bg-white/15 rounded-full px-2.5 py-1"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
            <Link
              href="/search"
              className="self-start font-montserrat text-sm sm:text-base mt-5 underline hover:opacity-80"
            >
              Inapoi la vloguri
            </Link>
          </section>
        )}
      </main>
    </div>
  );
}
