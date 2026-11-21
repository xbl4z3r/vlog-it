/* eslint-disable @next/next/no-img-element */
import Image from "next/image";

// !!! it's all hacked together because I HATE FRONTEND SO MUCH !!!
export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center font-sans">
      <div className="-z-20 relative flex flex-1 min-h-[calc(100vh-75px)] md:min-h-[calc(100vh-100px)] w-full max-w-stretch flex-col items-center justify-center object-center sm:items-start">
        <Image
          src="/images/frame.png"
          fill
          alt=""
          className="pointer-events-none object-fill p-5 min-w-screen"
        />
        <main className="relative flex flex-1 h-full w-full max-w-3xl flex-col items-center self-center justify-center py-32 px-16 sm:items-start">
          <div className="flex flex-col h-full w-full items-center justify-evenly gap-10">
            <div
              aria-hidden="true"
              className="w-25 h-25 md:w-50 md:h-50 bg-[#2B4ED6] mask-[url('/svgs/logo.svg')] mask-no-repeat mask-contain mask-center"
            />
            <a className="font-[Finger_Paint] text-7xl">VLOGS</a>
          </div>
        </main>
      </div>

      <div className="flex flex-col items-center justify-center w-full h-45 bg-[#2B4ED6]">
        <a className="font-[Montserrat] text-2xl max-w-xl text-center font-extrabold text-white">
          Bine ai venit la platforma de vloguri a departamentului de IT!
        </a>
      </div>
      <section className="relative flex flex-col justify-end items-center min-h-[calc(100vh-75px)] md:min-h-[calc(100vh-100px)] w-full bg-white overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none w-full h-full"
        >
          <img
            src="/svgs/turtle.svg"
            alt=""
            className="
      absolute
      top-[10%] md:top-[14%] lg:top-[15%]
      left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-[25%] lg:right-[30%]
      w-44 sm:w-56 md:w-72 lg:w-87.5
      h-auto mix-blend-multiply
    "
          />

          <img
            src="/svgs/characters.svg"
            alt=""
            className="
      absolute
      bottom-[5%] md:bottom-[6%] lg:bottom-[5%]
      right-[-45%] sm:right-[-28%] md:right-[-24%] lg:right-[-22%]
      -rotate-45
      w-96 sm:w-125 md:w-160 lg:w-200
      h-auto
    "
          />

          <img
            src="/svgs/phone-stand.svg"
            alt=""
            className="
      absolute
      bottom-0
      left-[-8%] sm:left-[-2%] md:left-[3%] lg:left-[5%]
      -scale-x-100
      w-52 sm:w-72 md:w-96 lg:w-130
      h-auto
    "
          />
        </div>
        <div className="relative bottom-0 flex flex-1 h-full w-full max-w-3xl flex-col items-center self-center justify-center px-16">
          <div className="absolute z-10 flex flex-row items-center justify-center gap-12 bottom-0 pb-4 pt-80 text-[#2B4ED6]">
            <a href="https://instagram.com/..." target="_blank">
              <img
                src="/svgs/instagram.svg"
                alt=""
                className="w-10 md:w-12 h-auto"
              />
            </a>
            <a href="https://facebook.com/..." target="_blank">
              <img
                src="/svgs/facebook.svg"
                alt=""
                className="w-10 md:w-12 h-auto"
              />
            </a>
            <a href="https://youtube.com/..." target="_blank">
              <img
                src="/svgs/youtube.svg"
                alt=""
                className="w-10 md:w-12 h-auto"
              />
            </a>
            <a href="https://twitch.tv/..." target="_blank">
              <img
                src="/svgs/twitch.svg"
                alt=""
                className="w-10 md:w-12 h-auto"
              />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
