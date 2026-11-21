"use server";

import { UserModel } from "@/models/user";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";

export async function POST(
  request: NextRequest,
): Promise<NextResponse<RegisterResponse>> {
  const body: RegisterRequest = await request.json(); // joke of the day: the fact that we trust the client
  // hash the client's sha-256 with bcrypt for safe storage
  const securePassword = await bcrypt.hash(body.passwordHash, 10);
  try {
    await UserModel.create({
      email: body.email,
      username: body.username,
      fullName: body.fullName,
      phoneNumber: body.phoneNumber,
      password: securePassword,
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to create user" },
      { status: 500 },
    );
  }
}
