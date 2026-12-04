import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { VlogModel } from "@/models/vlog";

export async function GET(request: NextRequest) {
  await dbConnect();

  const requested = Number(new URL(request.url).searchParams.get("limit"));
  const limit = Math.min(Math.max(requested, 1), 10);

  const vlogs = await VlogModel.find().lean();
  vlogs.sort((a, b) => {
    const likeDiff = b.likes?.length - a.likes?.length;
    if (likeDiff !== 0) return likeDiff;
    return b.viewCount - a.viewCount;
  });

  return NextResponse.json({ success: true, vlogs: vlogs.slice(0, limit) });
}
