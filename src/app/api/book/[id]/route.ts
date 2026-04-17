import { getUserFromToken } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Booking from "@/models/Booking";
import Show from "@/models/Show";
import Movie from "@/models/Movie";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  await connectDB();
  const user = await getUserFromToken();

  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const booking = await Booking.findById(id);

  if (!booking) {
    return Response.json(
      {
        error: "No Bookings found",
      },
      {
        status: 404,
      },
    );
  }

  if (booking.userId.toString() !== user.userId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  await Show.updateOne(
    {
      _id: booking.showId,
    },
    {
      $set: {
        "seats.$[elem].isBooked": false,
      },
    },
    {
      arrayFilters: [{ "elem.seatNumber": { $in: booking.seats } }],
    },
  );

  await Booking.findByIdAndDelete(id);

  await fetch("http://localhost:3001/emit-seat-update", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      showId: booking.showId.toString(),
      seats: booking.seats,
      action: "released",
    }),
  });

  return Response.json({ message: "Booking cancelled" });
}
