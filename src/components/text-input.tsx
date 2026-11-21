"use client";

import Image from "next/image";

export default function TextInput(props: {
  icon?: string;
  name: string;
  type?: "password" | "email" | "text";
  setValue: (value: string) => void;
}) {
  const { icon, name, type, setValue } = props;

  return (
    <div className="flex flex-row w-full h-full border-b-2 border-white py-3 gap-3">
      {icon && <Image src={icon} width={16} height={16} alt="" />}
      <span className="font-montserrat text-white">{name}</span>
      <input
        className="outline-none font-montserrat text-white"
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          setValue(e.currentTarget.value);
        }}
        type={type}
      />
    </div>
  );
}
