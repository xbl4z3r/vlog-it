"use server";

import { UserModel } from "@/models/user";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";

export async function POST(
  request: NextRequest,
): Promise<NextResponse<GenericAPIResponse>> {
  const body: RegisterRequest = await request.json(); // joke of the day: the fact that we trust the client
  try {
    await dbConnect();
    const otherUser = await UserModel.findOne({ email: body.email });
    if (otherUser) {
      return NextResponse.json(
        { success: false, error: "Exista deja un utilizator cu acest email" },
        { status: 409 },
      );
    }
    // hash the client's sha-256 with bcryptjs for safe storage
    const securePassword = await bcrypt.hash(body.passwordHash, 10);
    await UserModel.create({
      email: body.email,
      fullName: body.fullName,
      phoneNumber: body.phoneNumber,
      password: securePassword,
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { success: false, error: "A aparut o eroare interna" },
      { status: 500 },
    );
  }
}
