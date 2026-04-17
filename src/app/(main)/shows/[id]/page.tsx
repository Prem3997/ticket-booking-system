import { connectDB } from "@/lib/db";
import Show from "@/models/Show";
import SeatClient from "./SeatClient";

export default async function ShowPage(context: {
  params: Promise<{ id: string }>;
}) {
  await connectDB();
  const { id } = await context.params;
  const show = await Show.findById(id).lean();

  if (!show) {
    return <div>Show Not Found</div>;
  }

  return (
    <SeatClient
      initialSeats={JSON.parse(JSON.stringify(show.seats))}
      showId={id}
    />
  );
}
