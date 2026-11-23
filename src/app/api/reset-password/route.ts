import dbConnect from "@/lib/mongodb";
import { UserModel } from "@/models/user";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import crypto from "node:crypto";

export async function POST(
  request: NextResponse<ResetPasswordRequest>,
): Promise<NextResponse<GenericAPIResponse>> {
  const body: ResetPasswordRequest = await request.json();

  try {
    const incomingHash = crypto
      .createHash("sha256")
      .update(body.token)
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

    user.password = await bcrypt.hash(body.newPasswordHash, 10);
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
