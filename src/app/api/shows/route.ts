import { connectDB } from "@/lib/db";
import Show from "@/models/Show";
import { generateSeats } from "@/utils/generateSeats";

export async function POST(req: Request) {
  await connectDB();

  const body = await req.json();

  const seats = generateSeats(5, 10);

  const show = await Show.create({
    movieId: body.movieId,
    showTime: body.showTime,
    seats,
  });

  return Response.json(show);
}
