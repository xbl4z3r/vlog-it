import { Schema, model, InferSchemaType, models } from "mongoose";

const vlogSchema = new Schema(
  {
    ownerId: String,
    title: String,
    description: String,
    videoUrl: String,
    thumbnailUrl: String,
    viewCount: { type: Number, default: 0 },
    likes: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    comments: {
      type: [
        {
          userId: String,
          message: String,
        },
      ],
      default: [],
    },
  },
  { timestamps: true },
);

export type Vlog = InferSchemaType<typeof vlogSchema>;
export const VlogModel = models.Vlog || model("Vlog", vlogSchema);
