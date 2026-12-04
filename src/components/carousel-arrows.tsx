"use client";

import Image from "next/image";

export default function CarouselArrows({
  onPrev,
  onNext,
  prevLabel = "Inapoi",
  nextLabel = "Inainte",
}: {
  onPrev: () => void;
  onNext: () => void;
  prevLabel?: string;
  nextLabel?: string;
}) {
  const buttonClassName =
    "pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 cursor-pointer";

  return (
    <div className="pointer-events-none absolute inset-x-8 top-0 flex aspect-[16/10] items-center justify-between sm:hidden">
      <button
        type="button"
        onClick={onPrev}
        aria-label={prevLabel}
        className={`${buttonClassName} -translate-x-8`}
      >
        <Image
          src="/svgs/arrow_left.svg"
          alt=""
          width={15}
          height={27}
          className="h-6 w-auto"
        />
      </button>
      <button
        type="button"
        onClick={onNext}
        aria-label={nextLabel}
        className={`${buttonClassName} translate-x-8`}
      >
        <Image
          src="/svgs/arrow_right.svg"
          alt=""
          width={15}
          height={27}
          className="h-6 w-auto"
        />
      </button>
    </div>
  );
}
