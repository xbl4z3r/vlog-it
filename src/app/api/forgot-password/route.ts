import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { success: false, error: "Ne mai gandim cum facem asta..." },
    { status: 404 },
  );
}
