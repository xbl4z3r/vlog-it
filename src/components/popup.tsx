"use client";

import { useEffect } from "react";

export default function Popup(props: {
  children: React.ReactNode;
  onClose: () => void;
  className?: string;
}) {
  const { children, onClose, className = "" } = props;

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={onClose}
    >
      <div
        className={`relative w-full bg-[#2B4ED6] rounded-[24px] p-5 sm:p-8 shadow-2xl ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Inchide"
          className="absolute top-4 right-4 text-white text-2xl leading-none cursor-pointer hover:opacity-70"
        >
          x
        </button>
        {children}
      </div>
    </div>
  );
}
