import { UserModel } from "@/models/user";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import { createSessionToken, MAX_AGE, SESSION_COOKIE } from "@/lib/jwt";
import { readEmail, readHash, readJsonObject } from "@/lib/validate-auth";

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

  try {
    await dbConnect();
    const user = await UserModel.findOne({ email });
    if (!user) {
      // oh oh user doesnt exist
      return NextResponse.json(
        {
          success: false,
          error: "Nu exista un utilizator cu acea adresa de email",
        },
        { status: 401 },
      );
    }
    // compare hashes
    const isMatch = await bcrypt.compare(passwordHash, user.password || "");
    if (!isMatch) {
      return NextResponse.json(
        { success: false, error: "Parola nu este corecta" },
        { status: 401 },
      );
    }
    const token = await createSessionToken({
      sub: String(user._id),
      email: user.email,
    });
    const response = NextResponse.json({ success: true });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: MAX_AGE,
    });
    return response;
  } catch {
    return NextResponse.json(
      { success: false, error: "A aparut o eroare interna" },
      { status: 500 },
    );
  }
}
