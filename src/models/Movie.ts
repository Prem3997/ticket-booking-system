import mongoose from "mongoose";

const MovieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    duration: Number,
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.Movie || mongoose.model("Movie", MovieSchema);
