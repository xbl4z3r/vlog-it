import { Schema, model, InferSchemaType } from "mongoose";

const vlogSchema = new Schema(
  {
    ownerId: String,
    title: String,
    description: String,
    tags: [String],
  },
  { timestamps: true },
);

export type Vlog = InferSchemaType<typeof vlogSchema>;
export const VlogModel = model("Vlog", vlogSchema);
