import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import dbConnect from "@/lib/mongodb";
import { getCurrentUserId, getCurrentUserWithRole } from "@/lib/current-user";
import { VlogModel } from "@/models/vlog";
import { deleteUpload, saveUpload } from "@/lib/uploads";
import { parseVlogForm } from "@/lib/vlog-form";

export async function GET(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { success: false, error: "Id invalid" },
      { status: 400 },
    );
  }

  // extra flag to be sure we don't count views just by fetching data about a vlog
  const shouldCountView = request.nextUrl.searchParams.get("view") === "1";

  await dbConnect();
  const userId = await getCurrentUserId();
  const vlog = shouldCountView
    ? await VlogModel.findByIdAndUpdate(
        id,
        { $inc: { viewCount: 1 } },
        { new: true },
      ).lean()
    : await VlogModel.findById(id).lean();
  if (!vlog) {
    return NextResponse.json(
      { success: false, error: "Nu exista" },
      { status: 404 },
    );
  }

  return NextResponse.json({ success: true, vlog, userId });
}

export async function PUT(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json(
      { success: false, error: "Neautorizat" },
      { status: 401 },
    );
  }
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { success: false, error: "Id invalid" },
      { status: 400 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { success: false, error: "Formular invalid" },
      { status: 400 },
    );
  }
  const { fields, video, thumbnail } = parseVlogForm(formData);
  if (!fields.title) {
    return NextResponse.json(
      { success: false, error: "Titlul este obligatoriu" },
      { status: 400 },
    );
  }

  await dbConnect();
  const vlog = await VlogModel.findById(id);
  if (!vlog) {
    return NextResponse.json(
      { success: false, error: "Nu exista" },
      { status: 404 },
    );
  }
  if (String(vlog.ownerId) !== String(userId)) {
    return NextResponse.json(
      { success: false, error: "Nu ai permisiunea" },
      { status: 403 },
    );
  }

  let newVideoUrl: string | null = null;
  let newThumbnailUrl: string | null = null;
  try {
    if (video) newVideoUrl = await saveUpload(video, "video");
    if (thumbnail) newThumbnailUrl = await saveUpload(thumbnail, "thumbnail");
  } catch (error) {
    await deleteUpload(newVideoUrl);
    await deleteUpload(newThumbnailUrl);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Nu am putut salva fisierul",
      },
      { status: 400 },
    );
  }

  const oldVideoUrl = vlog.videoUrl ? String(vlog.videoUrl) : null;
  const oldThumbnailUrl = vlog.thumbnailUrl ? String(vlog.thumbnailUrl) : null;

  vlog.title = fields.title;
  vlog.description = fields.description ?? "";
  vlog.tags = fields.tags ?? [];
  if (newVideoUrl) vlog.videoUrl = newVideoUrl;
  if (newThumbnailUrl) vlog.thumbnailUrl = newThumbnailUrl;
  await vlog.save();

  if (newVideoUrl) await deleteUpload(oldVideoUrl);
  if (newThumbnailUrl) await deleteUpload(oldThumbnailUrl);

  return NextResponse.json({ success: true, vlog });
}

export async function PATCH(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  return PUT(request, ctx);
}

export async function DELETE(
  _request: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json(
      { success: false, error: "Neautorizat" },
      { status: 401 },
    );
  }
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { success: false, error: "Id invalid" },
      { status: 400 },
    );
  }

  await dbConnect();
  const vlog = await VlogModel.findById(id);
  if (!vlog) {
    return NextResponse.json(
      { success: false, error: "Nu exista" },
      { status: 404 },
    );
  }

  if (String(vlog.ownerId) !== String(userId)) {
    // let admins delete any vlog
    const currentUser = await getCurrentUserWithRole();
    if (
      !currentUser ||
      currentUser.id !== String(userId) ||
      currentUser.role !== "admin"
    ) {
      return NextResponse.json(
        { success: false, error: "Nu ai permisiunea" },
        { status: 403 },
      );
    }
  }

  await vlog.deleteOne();

  // cleanup artifacts
  await deleteUpload(vlog.videoUrl ? String(vlog.videoUrl) : null);
  await deleteUpload(vlog.thumbnailUrl ? String(vlog.thumbnailUrl) : null);

  return NextResponse.json({ success: true });
}
