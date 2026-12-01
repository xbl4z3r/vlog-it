import { cookies } from "next/headers";
import { Types } from "mongoose";
import dbConnect from "@/lib/mongodb";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/jwt";
import { UserModel } from "@/models/user";

export async function getCurrentUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const payload = (await verifySessionToken(token)) as { sub?: string };
    return payload?.sub ?? null;
  } catch {
    return null;
  }
}

export async function getCurrentUserWithRole(): Promise<{
  id: string;
  role: string;
} | null> {
  const id = await getCurrentUserId();
  if (!id || !Types.ObjectId.isValid(id)) return null;

  await dbConnect();
  const user = await UserModel.findById(id).select("role").lean();
  if (!user) return null;

  return { id, role: user.role === "admin" ? "admin" : "user" };
}
