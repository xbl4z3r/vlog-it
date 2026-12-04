"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Require_id } from "mongoose";
import type { Vlog } from "@/models/vlog";
import CarouselArrows from "@/components/carousel-arrows";

export default function Leaderboard({
  vlogs,
  loading = false,
}: {
  vlogs: Require_id<Vlog>[];
  loading?: boolean;
}) {
  const trackRef = useRef<HTMLOListElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  function handleTrackScroll() {
    const track = trackRef.current;
    if (!track) return;

    const center = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    Array.from(track.children).forEach((child, index) => {
      const element = child as HTMLElement;
      const childCenter = element.offsetLeft + element.offsetWidth / 2;
      const distance = Math.abs(childCenter - center);
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = index;
      }
    });

    setActiveIndex(closest);
  }

  function scrollToVlog(index: number) {
    const track = trackRef.current;
    if (!track || vlogs.length === 0) return;

    // wrap around so the carousel loops instead of stopping at the ends
    const wrappedIndex =
      ((index % vlogs.length) + vlogs.length) % vlogs.length;
    const child = track.children[wrappedIndex] as HTMLElement | undefined;
    if (!child) return;

    track.scrollTo({
      left: child.offsetLeft - (track.clientWidth - child.offsetWidth) / 2,
      behavior: "smooth",
    });
  }

  const safeIndex = Math.min(activeIndex, Math.max(vlogs.length - 1, 0));

  const cards = vlogs.map((vlog) => {
    const vlogId = String(vlog._id);
    const likes = vlog.likes ?? [];
    return (
      <li
        key={vlogId}
        className="w-full shrink-0 snap-center px-8 sm:w-auto sm:min-w-0 sm:px-0"
      >
        <Link href={`/vlog/${vlogId}`} className="group block">
          <div className="relative flex items-center justify-center aspect-[16/10] w-full rounded-[8px] bg-[#D9D9D9] overflow-hidden">
            {vlog.thumbnailUrl ? (
              <Image
                src={String(vlog.thumbnailUrl)}
                alt=""
                fill
                unoptimized
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <Image src="/svgs/play.svg" alt="" width={44} height={44} />
            )}
          </div>
        </Link>
        <div className="flex items-start justify-between gap-2 mt-1.5">
          <Link href={`/vlog/${vlogId}`} className="min-w-0 flex-1">
            <p className="font-montserrat text-xs sm:text-sm text-white leading-tight line-clamp-2">
              {vlog.title ?? "Fara titlu"}
            </p>
            <span className="flex items-center gap-1 mt-0.5 text-[10px] text-white/80">
              <Image src="/svgs/play-filled.svg" alt="" width={8} height={11} />
              {vlog.viewCount ?? 0} views
            </span>
          </Link>
          <span
            title={`${likes.length} like-uri`}
            aria-label={`${likes.length} like-uri`}
            className="inline-flex shrink-0 items-center gap-1 font-montserrat text-xs leading-none text-white/90 sm:text-sm"
          >
            <span aria-hidden="true">🐢</span>
            {likes.length}
          </span>
        </div>
        {vlog.tags && vlog.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 mt-1">
            <span className="font-montserrat text-[9px] text-white/60">
              Tags:
            </span>
            {vlog.tags.map((tag) => (
              <span
                key={tag}
                className="font-montserrat text-[9px] text-white/85 bg-[#4D4D4D] rounded-full px-2 py-0.5"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </li>
    );
  });

  return (
    <aside className="flex w-full flex-col rounded-[16px] bg-[#08446E] p-4 sm:p-5 shadow-xl">
      <h2 className="font-montserrat font-extrabold text-white text-lg sm:text-xl text-center tracking-wide">
        MOST LIKED
      </h2>

      {loading && vlogs.length === 0 ? (
        <p className="font-montserrat text-white/70 text-sm text-center py-8">
          Se incarca...
        </p>
      ) : vlogs.length === 0 ? (
        <p className="font-montserrat text-white/70 text-sm text-center py-8">
          Niciun vlog nu are like-uri inca
        </p>
      ) : (
        <div className="relative mt-8">
          <ol
            ref={trackRef}
            onScroll={handleTrackScroll}
            className="hide-scrollbar relative flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:flex-col sm:gap-4 sm:overflow-visible sm:pb-0"
          >
            {cards}
          </ol>
          {vlogs.length > 1 && (
            <CarouselArrows
              onPrev={() => scrollToVlog(safeIndex - 1)}
              onNext={() => scrollToVlog(safeIndex + 1)}
              prevLabel="Vlogul anterior"
              nextLabel="Vlogul urmator"
            />
          )}
        </div>
      )}
    </aside>
  );
}
