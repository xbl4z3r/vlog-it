"use client";

import Image from "next/image";
import Link from "next/link";
import type { Require_id } from "mongoose";
import type { Vlog } from "@/models/vlog";

export default function VlogsView({
  vlogs,
  onEdit,
  canManage = false,
  activeTag = null,
  emptyMessage = "Nu exista niciun vlog inca.",
  tagEmptyMessage = "Nu exista vloguri cu acest tag.",
}: {
  vlogs: Require_id<Vlog>[];
  onEdit?: (vlog: Require_id<Vlog>) => void;
  canManage?: boolean;
  activeTag?: string | null;
  emptyMessage?: string;
  tagEmptyMessage?: string;
}) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      {vlogs.length === 0 ? (
        <p className="font-montserrat text-white/80 text-sm text-center py-8">
          {activeTag ? tagEmptyMessage : emptyMessage}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4 sm:mt-5">
          {vlogs.map((vlog) => (
            <article key={String(vlog._id)} className="flex flex-col">
              <Link href={`/vlog/${vlog._id}`} className="block">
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
                <Link
                  href={`/vlog/${vlog._id}`}
                  className="flex flex-col min-w-0"
                >
                  <p className="font-montserrat text-xs sm:text-sm text-white truncate">
                    {vlog.title ?? "Fara titlu"}
                  </p>
                  <span className="flex items-center gap-1 mt-0.5 text-[10px] sm:text-xs text-white/90">
                    <Image
                      src="/svgs/play-filled.svg"
                      alt=""
                      width={8}
                      height={12}
                    />
                    {vlog.viewCount ?? 0}
                  </span>
                </Link>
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
          ))}
        </div>
      )}
    </div>
  );
}
