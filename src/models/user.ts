import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const userSchema = new Schema(
  {
    email: String,
    password: String,
    username: String,
    fullName: String,
    phoneNumber: String,
    createdAt: Date,
  }
);

const User = model('User', userSchema);
export default User;

