"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Require_id } from "mongoose";
import type { User } from "@/models/user";
import type { Vlog } from "@/models/vlog";
import EditProfileModal from "@/components/profile/edit-profile-modal";
import EditVlogModal from "@/components/profile/edit-vlog-modal";
import ProfileHeader from "@/components/profile/profile-header";
import TagFilter from "@/components/tag-filter";
import VlogsView from "@/components/vlogs-view";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [vlogs, setVlogs] = useState<Require_id<Vlog>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editVlogOpen, setEditVlogOpen] = useState(false);
  const [editingVlog, setEditingVlog] = useState<Require_id<Vlog> | null>(
    null,
  );
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const [selectedTags, setSelectedTags] = useState<string[]>([]);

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
      selectedTags.length === 0
        ? vlogs
        : vlogs.filter((vlog) =>
            vlog.tags?.some((tag) => selectedTags.includes(tag)),
          ),
    [vlogs, selectedTags],
  );

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  }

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
                  className="justify-self-start bg-[#4D4D4D] shadow-2xl text-white font-montserrat font-bold text-xs sm:text-sm px-3 py-1.5 rounded-[6px] cursor-pointer hover:opacity-90 transition-opacity"
                >
                  Create Post
                </button>
                <h3 className="font-montserrat font-bold text-base sm:text-lg md:text-xl text-center">
                  My Vlogs
                </h3>
                <div className="justify-self-end">
                  <TagFilter
                    tags={allTags}
                    selectedTags={selectedTags}
                    onToggleTag={toggleTag}
                    onClear={() => setSelectedTags([])}
                  />
                </div>
              </div>

            </div>

            <VlogsView
              vlogs={visibleVlogs}
              activeTag={selectedTags[0] ?? null}
              tagEmptyMessage="Nu exista vloguri cu aceste tag-uri."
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
