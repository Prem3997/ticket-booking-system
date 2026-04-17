import mongoose from "mongoose";

const SeatSchema = new mongoose.Schema({
  seatNumber: { type: String, required: true },
  isBooked: { type: Boolean, default: false },
  heldBy: { type: String, required: false },
  holdExpiresAt: { type: Date, required: false },
});

const ShowSchema = new mongoose.Schema(
  {
    movieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Movie",
    },
    showTime: Date,
    seats: [SeatSchema],
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.Show || mongoose.model("Show", ShowSchema);
