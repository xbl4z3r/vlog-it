"use server";

import { UserModel } from "@/models/user";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";

export async function POST(
  request: NextRequest,
): Promise<NextResponse<LoginResponse>> {
  const body: LoginRequest = await request.json();
  try {
    const user = await UserModel.findOne({ email: body.email });
    if (!user) {
      // oh oh user doesnt exist
      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 401 },
      );
    }
    // compare hashes
    const isMatch = await bcrypt.compare(
      body.passwordHash,
      user.password || "",
    );
    if (!isMatch) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 401 },
      );
    }
    // TODO: Add JWTs
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { success: false, error: "Something went wrong, please try again!" },
      { status: 500 },
    );
  }
}
