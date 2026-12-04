"use client";

import { usePathname } from "next/navigation";

/* eslint-disable @next/next/no-img-element */
export default function GlobalBackground() {
  const pathname = usePathname();
  // on the search page the bg is stationary while scrolling
  const position = pathname.startsWith("/search") ? "fixed" : "absolute";

  return (
    <div
      aria-hidden="true"
      className={`${position} inset-x-0 top-0 h-screen -z-10 overflow-hidden pointer-events-none`}
    >
      {/* i had to manually remove the svg background since figma exported it with an off-white background */}
      <img
        src="/svgs/turtle.svg"
        alt=""
        className="absolute top-[20%] left-[-5%] lg:left-[7%] w-50 md:w-82.5 lg:w-87.5 h-auto"
      />
      <img
        src="/svgs/characters.svg"
        alt=""
        className="absolute bottom-0 left-[-6%] lg:left-0 w-187.5 md:w-300 lg:w-200 h-auto"
      />
      <img
        src="/svgs/phone-stand.svg"
        alt=""
        className="absolute bottom-[15%] lg:bottom-0 right-[-45%] md:right-0 w-75 md:w-125 lg:w-140 h-auto"
      />
    </div>
  );
}
