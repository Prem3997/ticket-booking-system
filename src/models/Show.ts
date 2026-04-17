import mongoose from "mongoose";

const SeatSchema = new mongoose.Schema({
  seatNumber: String,
  isBooked: { type: Boolean, default: false },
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
