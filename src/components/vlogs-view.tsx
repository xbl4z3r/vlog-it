"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Require_id } from "mongoose";
import type { Vlog } from "@/models/vlog";
import CarouselArrows from "@/components/carousel-arrows";

export default function VlogsView({
  vlogs,
  onEdit,
  canManage = false,
  activeTag = null,
  emptyMessage = "Nu exista niciun vlog inca.",
  tagEmptyMessage = "Nu exista vloguri cu acest tag.",
  scrollable = true,
  gridClassName = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  carouselOnMobile = false, // why are there so many inconsistencies between pages in figma...
  turtleLikes = false,
}: {
  vlogs: Require_id<Vlog>[];
  onEdit?: (vlog: Require_id<Vlog>) => void;
  canManage?: boolean;
  activeTag?: string | null;
  emptyMessage?: string;
  tagEmptyMessage?: string;
  scrollable?: boolean;
  gridClassName?: string;
  carouselOnMobile?: boolean;
  turtleLikes?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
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

  // the list can shrink when a filter is applied
  const safeIndex = Math.min(activeIndex, Math.max(vlogs.length - 1, 0));

  const cards = vlogs.map((vlog) => {
    const vlogId = String(vlog._id);
    const likes = vlog.likes ?? [];
    return (
      <article
        key={vlogId}
        className={
          carouselOnMobile
            ? "flex w-full shrink-0 snap-center flex-col px-8 sm:w-auto sm:min-w-0 sm:px-0"
            : "flex flex-col min-w-0"
        }
      >
        <Link href={`/vlog/${vlogId}`} className="block">
          <div className="relative flex items-center justify-center aspect-[16/10] w-full rounded-[8px] bg-[#D9D9D9] overflow-hidden">
            {vlog.thumbnailUrl ? (
              <Image
                src={String(vlog.thumbnailUrl)}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <Image src="/svgs/play.svg" alt="" width={50} height={50} />
            )}
          </div>
        </Link>
        <div className="flex items-start justify-between gap-2 mt-1.5">
          <div className="flex flex-col min-w-0 flex-1">
            {turtleLikes ? (
              <div className="flex items-start justify-between gap-2">
                <Link href={`/vlog/${vlogId}`} className="block min-w-0 flex-1">
                  <p className="font-montserrat text-xs sm:text-sm text-white leading-tight line-clamp-2">
                    {vlog.title ?? "Fara titlu"}
                  </p>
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
            ) : (
              <Link href={`/vlog/${vlogId}`} className="block min-w-0">
                <p className="font-montserrat text-xs sm:text-sm text-white leading-tight line-clamp-2">
                  {vlog.title ?? "Fara titlu"}
                </p>
              </Link>
            )}
            <div className="flex items-center gap-2 mt-0.5">
              <span className="flex items-center gap-1 text-[10px] sm:text-xs text-white/90">
                <Image
                  src="/svgs/play-filled.svg"
                  alt=""
                  width={8}
                  height={12}
                />
                {vlog.viewCount ?? 0}
              </span>
              {!turtleLikes && (
                <span
                  title={`${likes.length} like-uri`}
                  className="inline-flex items-center gap-1 font-montserrat text-[10px] sm:text-xs text-white/90"
                >
                  <svg
                    aria-hidden="true"
                    width={14}
                    height={14}
                    viewBox="0 0 24 24"
                    className="shrink-0 fill-none stroke-current"
                    strokeWidth={2}
                  >
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                  {likes.length}
                </span>
              )}
            </div>
            {vlog.tags && vlog.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1 mt-1">
                <span className="font-montserrat text-[9px] sm:text-[10px] text-white/60">
                  Tags:
                </span>
                {vlog.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="font-montserrat text-[9px] sm:text-[10px] text-white/85 bg-[#4D4D4D] rounded-full px-2 py-0.5"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
          {onEdit && canManage && (
            <button
              type="button"
              onClick={() => onEdit(vlog)}
              aria-label="Deschide actiunile vlogului"
              className="shrink-0 p-1 cursor-pointer hover:opacity-70 transition-opacity"
            >
              <Image src="/svgs/dots.svg" alt="" width={5} height={18} />
            </button>
          )}
        </div>
      </article>
    );
  });

  return (
    <div
      className={
        scrollable ? "min-h-0 flex-1 overflow-y-auto" : "w-full min-w-0"
      }
    >
      {vlogs.length === 0 ? (
        <p className="font-montserrat text-white/80 text-sm text-center py-8">
          {activeTag ? tagEmptyMessage : emptyMessage}
        </p>
      ) : carouselOnMobile ? (
        <div className="relative mt-4 sm:mt-5">
          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            className={`hide-scrollbar relative flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:grid sm:gap-4 sm:overflow-visible sm:pb-0 ${gridClassName}`}
          >
            {cards}
          </div>
          {vlogs.length > 1 && (
            <CarouselArrows
              onPrev={() => scrollToVlog(safeIndex - 1)}
              onNext={() => scrollToVlog(safeIndex + 1)}
              prevLabel="Vlogul anterior"
              nextLabel="Vlogul urmator"
            />
          )}
        </div>
      ) : (
        <div className={`grid ${gridClassName} gap-4 mt-4 sm:mt-5`}>
          {cards}
        </div>
      )}
    </div>
  );
}
