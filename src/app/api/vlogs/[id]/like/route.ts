import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import dbConnect from "@/lib/mongodb";
import { getCurrentUserId } from "@/lib/current-user";
import { VlogModel } from "@/models/vlog";

export async function POST(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json(
      { success: false, error: "Neautorizat" },
      { status: 401 },
    );
  }

  const { id } = await ctx.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { success: false, error: "Id invalid" },
      { status: 400 },
    );
  }

  await dbConnect();

  const vlog = await VlogModel.findById(id).select("likes").lean();
  if (!vlog) {
    return NextResponse.json(
      { success: false, error: "Nu exista" },
      { status: 404 },
    );
  }

  const liked = !(vlog.likes ?? []).some(
    (like: unknown) => String(like) === userId,
  );

  // like or dislike it brah
  const updateOp = liked
    ? { $addToSet: { likes: userId } }
    : { $pull: { likes: userId } };

  const updated = await VlogModel.findByIdAndUpdate(id, updateOp, {
    returnDocument: "after",
  })
    .select("likes")
    .lean();

  return NextResponse.json({
    success: true,
    liked,
    likes: updated?.likes ?? [],
  });
}
