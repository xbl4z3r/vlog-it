import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { getCurrentUserId } from "@/lib/current-user";
import { VlogModel } from "@/models/vlog";
import { deleteUpload, saveUpload } from "@/lib/uploads";
import { parseVlogForm } from "@/lib/vlog-form";

export async function GET(request: NextRequest) {
  await dbConnect();

  const { searchParams } = new URL(request.url);
  const ownerId = searchParams.get("ownerId");
  const query = ownerId ? { ownerId } : {};

  const vlogs = await VlogModel.find(query).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ success: true, vlogs });
}

export async function POST(request: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json(
      { success: false, error: "Neautorizat" },
      { status: 401 },
    );
  }

  let fields: ReturnType<typeof parseVlogForm>["fields"];
  let video: File | null;
  let thumbnail: File | null;
  try {
    ({ fields, video, thumbnail } = parseVlogForm(await request.formData()));
  } catch {
    return NextResponse.json(
      { success: false, error: "Formular invalid" },
      { status: 400 },
    );
  }

  if (!fields.title) {
    return NextResponse.json(
      { success: false, error: "Titlul este obligatoriu" },
      { status: 400 },
    );
  }
  await dbConnect();

  let videoUrl: string | null = null;
  let thumbnailUrl: string | null = null;
  try {
    if (video) videoUrl = await saveUpload(video, "video");
    try {
      if (thumbnail) thumbnailUrl = await saveUpload(thumbnail, "thumbnail");
      const vlog = await VlogModel.create({
        ownerId: userId,
        title: fields.title,
        description: fields.description,
        tags: fields.tags,
        videoUrl: videoUrl ?? undefined,
        thumbnailUrl: thumbnailUrl ?? undefined,
      });
      return NextResponse.json({ success: true, vlog }, { status: 201 });
    } catch (error) {
      if (thumbnailUrl) await deleteUpload(thumbnailUrl);
      throw error;
    }
  } catch (error) {
    await deleteUpload(videoUrl);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Nu am putut salva vlogul",
      },
      { status: 400 },
    );
  }
}
