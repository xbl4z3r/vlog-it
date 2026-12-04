"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

function HeaderItem(props: {
  name: string;
  redirect: string;
  highlighted?: boolean;
}) {
  const { name, redirect, highlighted } = props;
  return (
    <Link
      href={`/${redirect}`}
      className={`font-montserrat p-2 text-white font-semibold text-[24px] hover:opacity-80 transition-opacity ${highlighted ? "border-2 border-white" : ""}`}
    >
      {name}
    </Link>
  );
}

function AuthItems({
  isLoggedIn,
  pathname,
}: {
  isLoggedIn: boolean;
  pathname: string;
}) {
  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    // full reload so the header gets updated
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  }
  if (isLoggedIn)
    return (
      <>
        <HeaderItem
          name="Profile"
          redirect="profile"
          highlighted={pathname == "/profile" || pathname == "/profile/"}
        />
        <button
          type="button"
          onClick={logout}
          className="font-montserrat p-2 text-white font-semibold text-[24px] hover:opacity-80 transition-opacity cursor-pointer"
        >
          Logout
        </button>
      </>
    );

  return (
    <>
      <HeaderItem
        name="Login"
        redirect="login"
        highlighted={pathname.startsWith("/login")}
      />
      <HeaderItem
        name="Register"
        redirect="register"
        highlighted={pathname.startsWith("/register")}
      />
    </>
  );
}

export default function Header({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="relative z-[60] w-full">
      <div className="flex flex-row justify-between items-center w-full bg-[#2B4ED6] md:h-25 h-18.75 shadow-xl shadow-gray-500 rounded-b-[24px] px-7.5">
        <Link href="/" className="flex flex-row items-center gap-3">
          <h1 className="font-montserrat-alternates text-white font-bold md:text-[30px] text-[24px]">
            Vlog
          </h1>
          <div className="flex md:w-12 md:h-12 w-9.5 h-9.5 relative">
            <Image src="/svgs/logo.svg" fill alt="" />
          </div>
        </Link>
        {/* Desktop Nav / we hide it when viewing on mobile */}
        <nav className="md:flex md:flex-row items-center gap-10 hidden">
          <HeaderItem
            name="Search"
            redirect="search"
            highlighted={pathname.startsWith("/search")}
          />
          <AuthItems isLoggedIn={isLoggedIn} pathname={pathname} />
        </nav>
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          className="md:hidden flex items-center justify-center p-2 cursor-pointer"
        >
          <Image src="/svgs/burger.svg" width={24} height={24} alt="" />
        </button>
      </div>
      {/* Mobile Burger Menu - who would win Allison Burgers or Ladis Washerum? */}
      {menuOpen && (
        <nav className="md:hidden absolute top-full right-0 mx-6 bg-[#2B4ED6] py-3 px-7.5 flex flex-col gap-2 z-50">
          <HeaderItem
            name="Search"
            redirect="search"
            highlighted={pathname.startsWith("/search")}
          />
          <AuthItems isLoggedIn={isLoggedIn} pathname={pathname} />
        </nav>
      )}
    </header>
  );
}
