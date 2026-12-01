import { Suspense } from "react";
import VlogPlayer from "@/components/vlog-player";

export const instant = false;

export default async function VlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <p className="font-montserrat text-[#2B4ED6] text-xl">Se incarca...</p>
      }
    >
      <VlogPlayer id={id} />
    </Suspense>
  );
}
