"use client";

import TextInput from "@/components/text-input";
import { hashClientPassword } from "@/lib/auth";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function ResetPasswordForm() {
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [message, setMessage] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const searchParams = useSearchParams();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    setMessage(null);

    const token = searchParams.get("token");

    if (password.length < 8) {
      setMessage({
        type: "error",
        message: "Parola trebuie sa aiba minim 8 caractere",
      });
      return;
    }
    if (password !== confirmPassword) {
      setMessage({ type: "error", message: "Parolele trebuie sa fie la fel" });
      return;
    }

    setIsSubmitting(true);
    try {
      const passwordHash = await hashClientPassword(password);
      const res = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: token, newPasswordHash: passwordHash }),
      });

      if (!res.ok) {
        const resJson = await res.json().catch(() => ({}));
        setMessage({
          type: "error",
          message: resJson.error ?? "A aparut o eroare interna",
        });
      } else {
        setMessage({
          type: "success",
          message:
            "Parola ta a fost resetata, te redirectam spre login in 3 secunde.",
        });
        setTimeout(() => {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign("/login");
        }, 3000);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div className="flex flex-col flex-1 items-center justify-center font-sans">
        <div className="z-20 relative flex flex-1 min-h-[calc(100vh-75px)] md:min-h-[calc(100vh-100px)] w-full max-w-stretch flex-col items-center justify-center object-center sm:items-start">
          <main className="relative flex flex-1 h-full w-full max-w-3xl flex-col items-center self-center justify-center py-12 px-16 sm:items-start">
            <div className="flex flex-col h-full w-full items-center justify-evenly gap-10">
              <div className="flex flex-col w-full max-w-4xl bg-[#2B4ED6] h-full px-10 py-10 rounded-[24px] items-center justify-center">
                <a className="font-[Montserrat] text-white font-bold text-3xl pb-20">
                  Reset password
                </a>
                <div className="flex flex-col max-w-xl gap-5 pb-20">
                  <TextInput
                    icon="/svgs/lock.svg"
                    name="Password"
                    type="password"
                    setValue={setPassword}
                  />
                  <TextInput
                    icon="/svgs/lock.svg"
                    name="Confirm password"
                    type="password"
                    setValue={setConfirmPassword}
                  />
                  {message && (
                    <p
                      className={`font-[Montserrat] ${message.type == "error" ? "text-red-300" : "text-green-300"} text-sm`}
                    >
                      {message.message}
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
                    SEND
                  </p>
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    </Suspense>
  );
}

export default function ResetPassword() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
