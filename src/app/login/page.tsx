"use client";

import TextInput from "@/components/text-input";
import { hashClientPassword, isEmail } from "@/lib/auth";
import { redirect } from "next/navigation";
import { useState } from "react";

export default function Login() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);

    if (!email.trim() || !password) {
      setError("Toate campurile sunt obligatorii");
      return;
    }
    if (!isEmail(email)) {
      setError("Email-ul nu este valid");
      return;
    }

    setIsSubmitting(true);
    try {
      const passwordHash = await hashClientPassword(password);
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, passwordHash }),
      });

      if (!res.ok) {
        const resJson = await res.json().catch(() => ({}));
        setError(resJson.error ?? "A aparut o eroare interna");
        return;
      }

      redirect("/profile");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col flex-1 items-center justify-center font-sans">
      <div className="z-20 relative flex flex-1 min-h-[calc(100vh-75px)] md:min-h-[calc(100vh-100px)] w-full max-w-stretch flex-col items-center justify-center object-center sm:items-start">
        <main className="relative flex flex-1 h-full w-full max-w-3xl flex-col items-center self-center justify-center py-12 px-16 sm:items-start">
          <div className="flex flex-col h-full w-full items-center justify-evenly gap-10">
            <div className="flex flex-col w-full max-w-4xl bg-[#2B4ED6] h-full px-10 py-10 rounded-[24px] items-center justify-center">
              <a className="font-[Montserrat] text-white font-bold text-3xl pb-20">
                Bine ai revenit influencer IT!
              </a>
              <div className="flex flex-col max-w-xl gap-5 pb-20">
                <TextInput
                  icon="/svgs/email.svg"
                  name="E-mail"
                  type="email"
                  setValue={setEmail}
                />
                <TextInput
                  icon="/svgs/lock.svg"
                  name="Password"
                  type="password"
                  setValue={setPassword}
                />
                {error && (
                  <p className="font-[Montserrat] text-red-300 text-sm">
                    {error}
                  </p>
                )}
              </div>
              <button
                className="bg-[#322E33] w-sm rounded-[24px] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                onClick={handleSubmit}
                disabled={isSubmitting}
                aria-busy={isSubmitting}
              >
                <p className="font-[Montserrat] text-2xl text-white font-bold py-5">
                  LOG IN
                </p>
              </button>
              <a
                href="/api/auth/google"
                className="bg-white flex items-center justify-center gap-2 rounded-[24px] px-4 py-2 font-medium cursor-pointer mt-5"
              >
                Continue with Google
              </a>
              <div className="flex flex-col items-center justify-center pt-10 pb-5 gap-5">
                <button
                  className="font-[Montserrat] text-white font-bold border-b cursor-pointer"
                  onClick={() => {
                    redirect("/forgot-password");
                  }}
                >
                  Forgot password
                </button>
                <span className="font-[Montserrat] text-white font-bold">
                  No account? Press here to{" "}
                  <a
                    className="font-[Montserrat] text-white font-bold border-b cursor-pointer"
                    onClick={() => {
                      redirect("/register");
                    }}
                  >
                    sign up
                  </a>
                  .
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
