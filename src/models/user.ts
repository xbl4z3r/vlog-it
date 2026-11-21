import { Schema, model, InferSchemaType } from "mongoose";

const userSchema = new Schema(
  {
    email: String,
    password: String,
    username: String,
    fullName: String,
    phoneNumber: String,
    role: String,
  },
  { timestamps: true }, // Mongo handles createdAt and updatedAt
);

// As per https://mongoosejs.com/docs/7.x/docs/typescript/schemas.html we can infer types from schemas
export type User = InferSchemaType<typeof userSchema>;
export const UserModel = model("User", userSchema);
