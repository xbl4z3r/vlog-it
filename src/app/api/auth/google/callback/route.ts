import { createSessionToken, MAX_AGE, SESSION_COOKIE } from "@/lib/jwt";
import dbConnect from "@/lib/mongodb";
import { UserModel } from "@/models/user";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const savedState = req.cookies.get("oauth_state")?.value;

  if (!code || !state || state !== savedState) {
    return NextResponse.redirect(
      new URL("/login?error=invalid_oauth_state", req.url),
    );
  }

  // exchange authorization code for access_token
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: "http://localhost:3000/api/auth/google/callback",
      grant_type: "authorization_code",
    }),
  });

  const tokens = await tokenRes.json();
  if (!tokenRes.ok) {
    return NextResponse.redirect(
      new URL("/login?error=oauth_token_failed", req.url),
    );
  }

  // fetch the user's Google profile
  const profileRes = await fetch(
    "https://www.googleapis.com/oauth2/v3/userinfo",
    {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    },
  );
  const profile = await profileRes.json(); // { sub, email, email_verified, name, picture }

  if (!profile.email_verified) {
    return NextResponse.redirect(
      new URL("/login?error=unverified_google_email", req.url),
    );
  }

  await dbConnect();

  // find existing user by googleId OR email to auto-link
  let user = await UserModel.findOne({
    $or: [{ googleId: profile.sub }, { email: profile.email.toLowerCase() }],
  });

  if (!user) {
    user = await UserModel.create({
      email: profile.email.toLowerCase(),
      googleId: profile.sub,
      name: profile.name,
      avatar: profile.picture,
    });
  } else if (!user.googleId) {
    user.googleId = profile.sub;
    await user.save();
  }

  const response = NextResponse.redirect(new URL("/profile", req.url));

  const token = await createSessionToken({
    sub: user._id.toString(),
    email: user.email,
  });

  response.cookies.delete("oauth_state");
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });

  return response;
}
