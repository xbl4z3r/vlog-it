import Image from "next/image";
import type { User } from "@/models/user";

export default function ProfileHeader({
  user,
  onEdit,
}: {
  user: User | null;
  onEdit: () => void;
}) {
  const displayName = user?.fullName || "Utilizator";
  const subscribers = Array.isArray(user?.followers)
    ? user.followers.length
    : 0;

  return (
    <div className="flex flex-wrap items-center gap-3 sm:gap-4">
      <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full bg-[#C4C4C4] flex items-center justify-center overflow-hidden shrink-0">
        <Image src="/svgs/camera.svg" alt="" width={28} height={28} />
      </div>
      <div className="flex flex-col gap-0.5 min-w-0">
        <h2 className="font-montserrat font-bold text-xl sm:text-2xl md:text-3xl truncate">
          {displayName}
        </h2>
        <p className="font-montserrat text-xs sm:text-sm text-white/90">
          Subscribers: {subscribers}
        </p>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="mt-1 sm:mt-0 sm:ml-2 bg-[#4D4D4D] shadow-2xl text-white font-montserrat font-bold text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-[6px] cursor-pointer hover:opacity-90 transition-opacity"
      >
        Edit Profile
      </button>
    </div>
  );
}
