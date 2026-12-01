import dbConnect from "@/lib/mongodb";
import { UserModel } from "@/models/user";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { readHash, readJsonObject } from "@/lib/validate-auth";

export async function POST(
  request: NextRequest,
): Promise<NextResponse<GenericAPIResponse>> {
  const body = await readJsonObject(request);
  if (!body) {
    return NextResponse.json(
      { success: false, error: "Formular invalid" },
      { status: 400 },
    );
  }
  const token = readHash(body.token);
  if (!token) {
    return NextResponse.json(
      { success: false, error: "Token invalid" },
      { status: 400 },
    );
  }
  const newPasswordHash = readHash(body.newPasswordHash);
  if (!newPasswordHash) {
    return NextResponse.json(
      { success: false, error: "Parola nu este valida" },
      { status: 400 },
    );
  }

  try {
    const incomingHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    await dbConnect();
    const user = await UserModel.findOne({
      resetTokenHash: incomingHash,
      resetTokenExpiresAt: { $gt: new Date() },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired link" },
        { status: 404 },
      );
    }

    user.password = await bcrypt.hash(newPasswordHash, 10);
    user.resetTokenHash = undefined;
    user.resetTokenExpiresAt = undefined;
    await user.save();

    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { success: false, error: "A aparut o eroare interna" },
      { status: 500 },
    );
  }
}
