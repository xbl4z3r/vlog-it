import { Schema, model, InferSchemaType, models } from "mongoose";

const userSchema = new Schema(
  {
    email: String,
    password: String,
    fullName: String,
    phoneNumber: String,
    followers: { type: Array, default: [] },
    following: { type: Array, default: [] },
    role: { type: String, default: "user" },
    resetTokenHash: { type: String, default: "" },
    resetTokenExpiresAt: { type: Date, default: "" },
  },
  { timestamps: true }, // Mongo handles createdAt and updatedAt
);

// As per https://mongoosejs.com/docs/7.x/docs/typescript/schemas.html we can infer types from schemas
export type User = InferSchemaType<typeof userSchema>;
// hot reload fix
export const UserModel = models.User || model("User", userSchema);
