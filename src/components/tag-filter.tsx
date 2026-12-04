"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";

export default function TagFilter({
  tags,
  selectedTags,
  onToggleTag,
  onClear,
  loading = false,
}: {
  tags: string[];
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  onClear: () => void;
  loading?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const visibleTags = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return tags;
    return tags.filter((tag) => tag.toLowerCase().includes(search));
  }, [query, tags]);

  return (
    <div ref={containerRef} className="relative z-50">
      <button
        type="button"
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-[6px] bg-[#4D4D4D] px-3 py-1.5 font-montserrat text-xs sm:text-sm font-bold text-white shadow-2xl cursor-pointer hover:opacity-90 transition-opacity"
      >
        <Image src="/svgs/filter.svg" alt="" width={14} height={14} />
        Filters
        {selectedTags.length > 0 && (
          <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FFD166] px-1 text-[10px] font-bold text-[#1E3AA8]">
            {selectedTags.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-2.5rem))] rounded-[12px] bg-[#1E3AA8] p-4 text-left shadow-2xl">
          <div className="flex items-center justify-between gap-3">
            <p className="font-montserrat text-sm font-bold tracking-wide text-white">
              FILTER BY TAG
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Inchide filtrele"
              className="text-xl leading-none text-white/80 hover:text-white cursor-pointer"
            >
              x
            </button>
          </div>

          <div className="relative mt-3">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search tags..."
              aria-label="Cauta tag-uri"
              className="w-full rounded-[6px] border border-[#6B6B6B] bg-[#E4E4E4] py-2 pl-3 pr-9 font-montserrat text-sm text-[#333] placeholder:text-[#555] outline-none focus:ring-2 focus:ring-white/40"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 fill-none stroke-[#333]"
              strokeWidth={2.2}
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </div>

          {selectedTags.length > 0 && (
            <div className="mt-3">
              <div className="flex items-center justify-between">
                <span className="font-montserrat text-[10px] uppercase tracking-wide text-white/60">
                  Selectate
                </span>
                <button
                  type="button"
                  onClick={onClear}
                  className="font-montserrat text-[11px] text-white/80 underline hover:text-white cursor-pointer"
                >
                  Sterge filtrele
                </button>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {selectedTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed
                    onClick={() => onToggleTag(tag)}
                    className="font-montserrat text-xs px-2.5 py-1 rounded-full border bg-[#FFD166] border-[#FFD166] text-[#1E3AA8] font-semibold cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-3 border-t border-white/20 pt-3">
            <span className="font-montserrat text-[10px] uppercase tracking-wide text-white/60">
              Tag-uri disponibile
            </span>
            {loading && tags.length === 0 ? (
              <p className="py-4 text-center font-montserrat text-xs text-white/70">
                Se incarca...
              </p>
            ) : visibleTags.length === 0 ? (
              <p className="py-4 text-center font-montserrat text-xs text-white/70">
                Niciun tag gasit.
              </p>
            ) : (
              <div className="mt-2 flex max-h-56 flex-wrap gap-1.5 overflow-y-auto pr-1">
                {visibleTags.map((tag) => {
                  const selected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onToggleTag(tag)}
                      className={`font-montserrat text-xs px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                        selected
                          ? "bg-[#FFD166] border-[#FFD166] text-[#1E3AA8] font-semibold"
                          : "bg-white/10 border-white/25 text-white hover:bg-white/20"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
