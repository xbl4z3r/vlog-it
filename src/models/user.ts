import { Schema, model, InferSchemaType, models } from "mongoose";

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: false },
    googleId: { type: String, unique: true, sparse: true },
    fullName: String,
    phoneNumber: { type: String, required: false },
    followers: { type: Array, default: [] },
    following: { type: Array, default: [] },
    role: { type: String, default: "user" },
    resetTokenHash: { type: String, index: true, select: false },
    resetTokenExpiresAt: { type: Date },
  },
  { timestamps: true }, // Mongo handles createdAt and updatedAt
);

// As per https://mongoosejs.com/docs/7.x/docs/typescript/schemas.html we can infer types from schemas
export type User = InferSchemaType<typeof userSchema>;
// hot reload fix
export const UserModel = models.User || model("User", userSchema);
