"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Require_id } from "mongoose";
import type { Vlog } from "@/models/vlog";

export default function VlogPlayer({ id }: { id: string }) {
  const [vlog, setVlog] = useState<Require_id<Vlog> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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
            <h1 className="font-montserrat font-bold text-xl sm:text-2xl mt-4">
              {vlog?.title ?? "Fara titlu"}
            </h1>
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
              href="/profile"
              className="self-start font-montserrat text-sm sm:text-base mt-5 underline hover:opacity-80"
            >
              Inapoi la profil
            </Link>
          </section>
        )}
      </main>
    </div>
  );
}
