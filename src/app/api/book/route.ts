import { connectDB } from "@/lib/db";
import Show from "@/models/Show";
import Booking from "@/models/Booking";
import { getUserFromToken } from "@/lib/auth";

export async function POST(req: Request) {
  await connectDB();
  const user = await getUserFromToken();

  if (!user) {
    return Response.json(
      {
        error: "Unauthorized",
      },
      {
        status: 401,
      },
    );
  }
  const { showId, seats, userId } = await req.json();
  const show = await Show.updateOne(
    {
      _id: showId,
    },
    {
      $set: {
        "seats.$[elem].isBooked": true,
        "seats.$[elem].heldBy": null,
        "seats.$[elem].holdExpiresAt": null,
      },
    },
    {
      arrayFilters: [
        {
          "elem.seatNumber": { $in: seats },
          "elem.isBooked": false,
          "elem.heldBy": userId,
        },
      ],
    },
  );

  if (!show) {
    return Response.json(
      { error: "Some seats already booked" },
      { status: 400 },
    );
  }

  if (show.modifiedCount === 0) {
    return Response.json(
      { error: "Some seats already booked" },
      { status: 400 },
    );
  }

  const booking = await Booking.create({
    userId: user.userId,
    showId,
    seats,
  });

  if (show.modifiedCount > 0) {
    await fetch("http://localhost:3001/emit-seat-update", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        showId,
        seats,
        action: "booked",
      }),
    });
  }

  return Response.json(booking);
}

export async function GET() {
  await connectDB();
  const user = await getUserFromToken();

  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bookings = Booking.find({
    userId: user.userId,
  }).populate({
    path: "showId",
    populate: {
      path: "movieId",
      select: "title",
    },
  });

  return Response.json(bookings);
}
