"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Require_id } from "mongoose";
import type { Vlog } from "@/models/vlog";
import type { User } from "@/models/user";
import EditProfileModal from "@/components/profile/edit-profile-modal";
import EditVlogModal from "@/components/profile/edit-vlog-modal";
import ProfileHeader from "@/components/profile/profile-header";
import VlogsView from "@/components/vlogs-view";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [vlogs, setVlogs] = useState<Require_id<Vlog>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editVlogOpen, setEditVlogOpen] = useState(false);
  const [editingVlog, setEditingVlog] = useState<Require_id<Vlog> | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/profile", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error ?? "Nu am putut incarca profilul");
        return;
      }
      setUser(json.user);
      setVlogs(json.vlogs ?? []);
    } catch {
      setError("A aparut o eroare de retea");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    // shut up vsc
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    vlogs.forEach((vlog) => vlog.tags?.forEach((tag) => tags.add(tag)));
    return Array.from(tags);
  }, [vlogs]);

  const visibleVlogs = useMemo(
    () =>
      activeTag
        ? vlogs.filter((vlog) => vlog.tags?.includes(activeTag))
        : vlogs,
    [vlogs, activeTag],
  );

  return (
    <div className="flex h-[calc(100dvh-75px)] w-full flex-col items-center font-sans md:h-[calc(100dvh-100px)]">
      <main className="relative flex min-h-0 w-full flex-1 max-w-4xl flex-col self-center py-6 px-4 sm:px-6">
        {loading ? (
          <p className="font-montserrat text-[#2B4ED6] text-xl">
            Se incarca...
          </p>
        ) : error ? (
          <p className="font-montserrat text-red-500 text-xl">{error}</p>
        ) : (
          <section className="flex min-h-0 w-full flex-1 flex-col bg-[#2B4ED6] rounded-[16px] p-4 sm:p-5 md:p-6 text-white shadow-xl">
            <ProfileHeader
              user={user}
              onEdit={() => setProfileModalOpen(true)}
            />

            <div className="mt-4 sm:mt-5 pt-4 border-t border-white/30">
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingVlog(null);
                    setEditVlogOpen(true);
                  }}
                  className="justify-self-start bg-[#4D4D4D] shadow-2xl text-white font-montserrat font-bold text-xs sm:text-sm md:text-base px-3 sm:px-4 py-1.5 sm:py-2 rounded-[6px] cursor-pointer hover:opacity-90 transition-opacity"
                >
                  Create Post
                </button>
                <h3 className="font-montserrat font-bold text-base sm:text-lg md:text-xl text-center">
                  My Vlogs
                </h3>
                <button
                  type="button"
                  onClick={() => setFiltersOpen((open) => !open)}
                  className="justify-self-end flex items-center gap-1.5 bg-[#4D4D4D] shadow-2xl text-white font-montserrat font-bold text-xs sm:text-sm md:text-base px-3 sm:px-4 py-1.5 sm:py-2 rounded-[6px] cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <Image src="/svgs/filter.svg" alt="" width={14} height={14} />
                  Filters
                </button>
              </div>

              {filtersOpen && allTags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => setActiveTag(null)}
                    className={`text-xs font-montserrat px-2.5 py-1 rounded-full cursor-pointer ${
                      activeTag === null
                        ? "bg-white text-[#2B4ED6]"
                        : "bg-white/15 text-white"
                    }`}
                  >
                    All
                  </button>
                  {allTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setActiveTag(tag)}
                      className={`text-xs font-montserrat px-2.5 py-1 rounded-full cursor-pointer ${
                        activeTag === tag
                          ? "bg-white text-[#2B4ED6]"
                          : "bg-white/15 text-white"
                      }`}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <VlogsView
              vlogs={visibleVlogs}
              activeTag={activeTag}
              canManage
              onEdit={(vlog) => {
                setEditingVlog(vlog);
                setEditVlogOpen(true);
              }}
            />
          </section>
        )}

        {editVlogOpen && (
          <EditVlogModal
            key={editingVlog ? String(editingVlog._id) : "new"}
            vlog={editingVlog}
            onClose={() => setEditVlogOpen(false)}
            onSaved={load}
          />
        )}

        {profileModalOpen && (
          <EditProfileModal
            user={user}
            onClose={() => setProfileModalOpen(false)}
            onSaved={load}
          />
        )}
      </main>
    </div>
  );
}
