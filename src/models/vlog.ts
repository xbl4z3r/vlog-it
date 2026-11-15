import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const vlogSchema = new Schema(
  {
    ownerId: String,
    title: String,
    description: String,
    tags: [String],
    createdAt: { type: Date, default: Date.now },
  }
);

const Vlog = model('Vlog', vlogSchema);
export default Vlog;

