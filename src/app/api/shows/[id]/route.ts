import { connectDB } from "@/lib/db";
import Show from "@/models/Show";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  await connectDB();
  const { id } = await context.params;
  const show = await Show.findById(id);

  if (!show) {
    return Response.json({ error: "Show Not Found" }, { status: 404 });
  }

  return Response.json(show);
}
