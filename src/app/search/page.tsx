"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Require_id } from "mongoose";
import type { Vlog } from "@/models/vlog";
import Leaderboard from "@/components/leaderboard";
import TagFilter from "@/components/tag-filter";
import VlogsView from "@/components/vlogs-view";

const SEARCH_DEBOUNCE_MS = 300;

export default function VlogsPage() {
  const router = useRouter();

  const [vlogs, setVlogs] = useState<Require_id<Vlog>[]>([]);
  const [topVlogs, setTopVlogs] = useState<Require_id<Vlog>[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagsLoading, setTagsLoading] = useState(false);

  const fetchVlogs = useCallback(
    async (signal?: AbortSignal) => {
      setRefreshing(true);
      try {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (selectedTags.length > 0) params.set("tags", selectedTags.join(","));

        const query = params.toString();
        const res = await fetch(`/api/vlogs${query ? `?${query}` : ""}`, {
          cache: "no-store",
          signal,
        });
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) {
          throw new Error(json.error ?? "Nu am putut incarca vlogurile");
        }
        setVlogs(json.vlogs ?? []);
        setError(null);
      } catch (err) {
        if (signal?.aborted) return;
        setError(
          err instanceof Error ? err.message : "A aparut o eroare de retea",
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [router, search, selectedTags],
  );

  const loadTopVlogs = useCallback(async () => {
    try {
      const res = await fetch("/api/vlogs/top?limit=3", {
        cache: "no-store",
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) setTopVlogs(json.vlogs ?? []);
    } catch {
    }
  }, [router]);

  useEffect(() => {
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchVlogs(controller.signal);
    return () => controller.abort();
  }, [fetchVlogs]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadTopVlogs();
  }, [loadTopVlogs]);

  // debounce the main search so we don't spam the poor api
  useEffect(() => {
    const timeout = setTimeout(
      () => setSearch(searchInput.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timeout);
  }, [searchInput]);

  // the dropdown searches the list locally, so we only need all tags once
  useEffect(() => {
    let cancelled = false;

    async function loadTags() {
      setTagsLoading(true);
      try {
        const res = await fetch("/api/tags", { cache: "no-store" });
        const json = await res.json().catch(() => ({}));
        if (!cancelled && res.ok && json.success) setTags(json.tags ?? []);
      } catch {
        // the filter menu can still show the tags we already had
      } finally {
        if (!cancelled) setTagsLoading(false);
      }
    }
    loadTags();

    return () => {
      cancelled = true;
    };
  }, []);

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  }

  const filtersActive = selectedTags.length > 0;
  const hasQuery = filtersActive || Boolean(search);

  return (
    <div className="flex w-full flex-1 flex-col items-center px-3 pb-8 pt-6 font-sans sm:px-5 sm:pb-10 sm:pt-12">
      <main className="flex w-full max-w-6xl flex-col gap-8 sm:gap-12">
        <div className="self-center w-full max-w-lg">
          <div className="relative">
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search"
              aria-label="Cauta vloguri"
              className="w-full rounded-full border border-[#6B6B6B] bg-[#E4E4E4] py-2.5 pl-6 pr-14 font-montserrat text-base text-[#333] placeholder:text-[#555] shadow-sm outline-none transition-colors focus:border-[#2B4ED6] focus:ring-2 focus:ring-[#2B4ED6]/25 sm:text-lg"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="absolute right-5 top-1/2 h-6 w-6 -translate-y-1/2 fill-none stroke-[#333]"
              strokeWidth={2}
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-start gap-5 md:gap-8">
          <section className="order-2 md:order-1 flex w-full min-w-0 flex-1 flex-col rounded-[16px] bg-[#2B4ED6] p-4 sm:p-6 shadow-xl">
            <div className="relative mt-2 flex min-h-9 items-center justify-center sm:mt-6">
              <h2 className="font-montserrat text-xl sm:text-2xl font-extrabold text-white text-center">
                VLOGURI IT
              </h2>

              <div className="absolute right-0 top-1/2 z-40 -translate-y-1/2">
                <TagFilter
                  tags={tags}
                  selectedTags={selectedTags}
                  onToggleTag={toggleTag}
                  onClear={() => setSelectedTags([])}
                  loading={tagsLoading}
                />
              </div>
            </div>

            <div className="mt-1 flex items-center justify-center gap-2">
              {refreshing && !loading && (
                <span className="font-montserrat text-[10px] text-white/60">
                  Se actualizeaza...
                </span>
              )}
            </div>

            {error ? (
              <p className="py-8 text-center font-montserrat text-sm text-red-200">
                {error}
              </p>
            ) : loading ? (
              <p className="py-8 text-center font-montserrat text-sm text-white/80">
                Se incarca vlogurile...
              </p>
            ) : (
              <VlogsView
                vlogs={vlogs}
                scrollable={false}
                carouselOnMobile
                turtleLikes
                gridClassName="grid-cols-1 xl:grid-cols-2"
                activeTag={selectedTags[0] ?? (hasQuery ? "search" : null)}
                emptyMessage="Nu exista niciun vlog inca."
                tagEmptyMessage="Nu am gasit vloguri pentru filtrele tale."
              />
            )}
          </section>

          <div className="order-1 w-full shrink-0 md:order-2 md:w-[300px] xl:w-[340px]">
            <Leaderboard vlogs={topVlogs} loading={loading} />
          </div>
        </div>
      </main>
    </div>
  );
}
