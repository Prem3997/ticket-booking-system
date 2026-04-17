import mongoose from "mongoose";

const BookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    showId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Show",
    },
    seats: [String],
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.Booking ||
  mongoose.model("Booking", BookingSchema);
