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
  const { showId, seats } = await req.json();
  const show = await Show.findOneAndUpdate(
    {
      _id: showId,
      seats: {
        $all: seats.map((seatNum: string) => ({
          $elemMatch: { seatNumber: seatNum, isBooked: false },
        })),
      },
    },
    {
      $set: { "seats.$[elem].isBooked": true },
    },
    {
      arrayFilters: [{ "elem.seatNumber": { $in: seats } }],
      returnDocument: "after",
    },
  );
  if (!show) {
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
