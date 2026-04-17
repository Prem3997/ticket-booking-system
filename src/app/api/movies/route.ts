import { connectDB } from "@/lib/db";
import Movie from "@/models/Movie";

export async function POST(req: Request) {
  await connectDB();

  const body = await req.json();

  const movie = await Movie.create({
    title: body.title,
    description: body.description,
    duration: body.duration,
  });

  return Response.json(movie);
}
