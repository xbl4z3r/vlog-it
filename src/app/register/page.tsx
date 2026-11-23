"use client";

import TextInput from "@/components/text-input";
import { hashClientPassword, isEmail } from "@/lib/auth";
import { redirect } from "next/navigation";
import { useState } from "react";

function normalisePhoneNo(input: string): string | null {
  const cleaned = input.trim().replace(/[\s().-]/g, "");

  let national: string;
  if (cleaned.startsWith("+40")) {
    national = `0${cleaned.slice(3)}`;
  } else if (cleaned.startsWith("0040")) {
    national = `0${cleaned.slice(4)}`;
  } else {
    national = cleaned;
  }

  return /^07\d{8}$/.test(national) ? national : null;
}

export default function Register() {
  const [name, setName] = useState<string>("");
  const [phoneNo, setPhoneNo] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);

    if (!name.trim() || !phoneNo.trim() || !email.trim() || !password) {
      setError("Toate campurile sunt obligatorii");
      return;
    }
    if (!isEmail(email)) {
      setError("Email-ul nu este valid");
      return;
    }
    const normalisedPhone = normalisePhoneNo(phoneNo);
    if (!normalisedPhone) {
      setError("Numarul de telefon nu este valid");
      return;
    }
    if (password.length < 8) {
      setError("Parola trebuie sa aiba minim 8 caractere");
      return;
    }
    if (password !== confirmPassword) {
      setError("Parolele trebuie sa fie la fel");
      return;
    }

    setIsSubmitting(true);
    try {
      // hash password & POST to /api/register
      const passwordHash = await hashClientPassword(password);
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          fullName: name,
          phoneNumber: normalisedPhone,
          passwordHash,
        }),
      });

      if (!res.ok) {
        const resJson = await res.json();
        setError(resJson.error);
        return;
      }

      redirect("/login");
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
              <a className="font-montserrat text-white font-bold text-3xl pb-20">
                Pregatit sa devii influencer IT?
              </a>
              <div className="flex flex-col max-w-xl gap-5 pb-10">
                <TextInput
                  icon="/svgs/person.svg"
                  name="Full Name"
                  setValue={setName}
                />
                <TextInput
                  icon="/svgs/phone.svg"
                  name="Telephone"
                  setValue={setPhoneNo}
                />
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
                <TextInput
                  icon="/svgs/lock.svg"
                  name="Confirm Password"
                  type="password"
                  setValue={setConfirmPassword}
                />
                {error && (
                  <p className="font-montserrat text-red-300 text-sm">
                    {error}
                  </p>
                )}
              </div>
              <button
                className="bg-[#322E33] w-sm rounded-[24px] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 mb-5"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                <p className="font-montserrat text-2xl text-white font-bold py-5">
                  SIGN UP
                </p>
              </button>
              <a
                href="/api/auth/google"
                className="bg-white flex items-center justify-center gap-2 rounded-[24px] px-4 py-2 font-medium cursor-pointer"
              >
                Continue with Google
              </a>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
