import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { UserModel, type User } from "@/models/user";
import { VlogModel } from "@/models/vlog";
import { readJsonObject, readPhone, readText } from "@/lib/validate-auth";
import { getCurrentUserId } from "@/lib/current-user";

async function getCurrentUser() {
  const sub = await getCurrentUserId();
  if (!sub) return null;
  await dbConnect();
  return UserModel.findById(sub).select("-password");
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Neautorizat" },
      { status: 401 },
    );
  }

  const vlogs = await VlogModel.find({ ownerId: String(user._id) })
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ success: true, user, vlogs });
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Neautorizat" },
      { status: 401 },
    );
  }

  const body = await readJsonObject(request);
  if (!body) {
    return NextResponse.json(
      { success: false, error: "Formular invalid" },
      { status: 400 },
    );
  }

  const update: Partial<User> = {};
  if (body.fullName !== undefined) {
    const fullName = readText(body.fullName);
    if (!fullName) {
      return NextResponse.json(
        { success: false, error: "Numele nu este valid" },
        { status: 400 },
      );
    }
    update.fullName = fullName;
  }
  if (body.phoneNumber !== undefined) {
    const phoneNumber = readPhone(body.phoneNumber, true);
    if (phoneNumber === null) {
      return NextResponse.json(
        { success: false, error: "Numarul de telefon nu este valid" },
        { status: 400 },
      );
    }
    update.phoneNumber = phoneNumber;
  }

  await UserModel.findByIdAndUpdate(user._id, update, { new: true });
  return NextResponse.json({ success: true });
}
