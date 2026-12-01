"use client";

import { useState } from "react";
import type { User } from "@/models/user";
import Popup from "@/components/popup";

export default function EditProfileModal({
  user,
  onClose,
  onSaved,
}: {
  user: User | null;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [name, setName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phoneNumber ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      const payload: Partial<User> = {
        fullName: name.trim(),
        phoneNumber: phone.trim(),
      };
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setError(json.error ?? "Nu am putut salva profilul");
        return;
      }
      onClose();
      await onSaved();
    } catch {
      setError("A aparut o eroare de retea");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Popup onClose={onClose} className="max-w-lg">
      <h3 className="font-montserrat font-bold text-2xl text-white mb-6">
        Edit Profile
      </h3>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <label className="flex items-end gap-3 border-b border-white pb-1">
          <span className="font-montserrat text-white text-sm sm:text-base whitespace-nowrap">
            Name:
          </span>
          <input
            className="w-full min-w-0 bg-transparent font-montserrat text-white text-sm sm:text-base outline-none"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="flex items-end gap-3 border-b border-white pb-1">
          <span className="font-montserrat text-white text-sm sm:text-base whitespace-nowrap">
            Email:
          </span>
          <input
            className="w-full min-w-0 bg-transparent font-montserrat text-white/70 text-sm sm:text-base outline-none"
            value={user?.email ?? ""}
            readOnly
          />
        </label>
        <label className="flex items-end gap-3 border-b border-white pb-1">
          <span className="font-montserrat text-white text-sm sm:text-base whitespace-nowrap">
            Phone:
          </span>
          <input
            className="w-full min-w-0 bg-transparent font-montserrat text-white text-sm sm:text-base outline-none"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
        {error && (
          <p className="font-montserrat text-red-200 text-sm">{error}</p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="self-center bg-[#4D4D4D] shadow-2xl text-white font-montserrat font-bold text-base px-6 py-2.5 rounded-[8px] cursor-pointer hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? "Se salveaza..." : "Save changes"}
        </button>
      </form>
    </Popup>
  );
}
