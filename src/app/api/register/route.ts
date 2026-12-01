import { UserModel } from "@/models/user";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import {
  readEmail,
  readHash,
  readJsonObject,
  readPhone,
  readText,
} from "@/lib/validate-auth";

export async function POST(
  request: NextRequest,
): Promise<NextResponse<GenericAPIResponse>> {
  const body = await readJsonObject(request);

  // since we validate vlogs might as well update the auth endpoints to validate the input :p
  if (!body) {
    return NextResponse.json(
      { success: false, error: "Formular invalid" },
      { status: 400 },
    );
  }
  const email = readEmail(body.email);
  if (!email) {
    return NextResponse.json(
      { success: false, error: "Email-ul nu este valid" },
      { status: 400 },
    );
  }
  const passwordHash = readHash(body.passwordHash);
  if (!passwordHash) {
    return NextResponse.json(
      { success: false, error: "Parola nu este valida" },
      { status: 400 },
    );
  }
  const fullName = readText(body.fullName);
  if (!fullName) {
    return NextResponse.json(
      { success: false, error: "Numele nu este valid" },
      { status: 400 },
    );
  }
  const phoneNumber = readPhone(body.phoneNumber);
  if (!phoneNumber) {
    return NextResponse.json(
      { success: false, error: "Numarul de telefon nu este valid" },
      { status: 400 },
    );
  }

  try {
    await dbConnect();
    const otherUser = await UserModel.findOne({ email });
    if (otherUser) {
      return NextResponse.json(
        { success: false, error: "Exista deja un utilizator cu acest email" },
        { status: 409 },
      );
    }
    // hash the client's sha-256 with bcryptjs for safe storage
    const securePassword = await bcrypt.hash(passwordHash, 10);
    await UserModel.create({
      email,
      fullName,
      phoneNumber,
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
