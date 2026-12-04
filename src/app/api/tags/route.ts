import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { VlogModel } from "@/models/vlog";

export async function GET(request: NextRequest) {
  await dbConnect();

  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("query") ?? "").toLowerCase();

  // mongoose is so peak
  const rawTags = await VlogModel.distinct("tags");

  // dedupe case sensitive tags and check against query
  const tagsByKey = new Map<string, string>();
  for (const tag of rawTags) {
    if (query && !tag.toLowerCase().includes(query)) continue;
    const key = tag.toLowerCase();
    if (!tagsByKey.has(key)) tagsByKey.set(key, tag);
  }

  const tags = Array.from(tagsByKey.values()).sort((a, b) =>
    a.localeCompare(b),
  );

  return NextResponse.json({ success: true, tags });
}
