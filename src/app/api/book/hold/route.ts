import Show from "@/models/Show";

export async function POST(req: Request) {
  const { showId, seats, userId } = await req.json();

  const now = new Date();
  const expiry = new Date(Date.now() + 5 * 60 * 1000);

  const result = await Show.updateOne(
    {
      _id: showId,
    },
    {
      $set: {
        "seats.$[elem].heldBy": userId,
        "seats.$[elem].holdExpiresAt": expiry,
      },
    },
    {
      arrayFilters: [
        {
          $and: [
            { "elem.seatNumber": { $in: seats } },
            {
              $or: [
                { "elem.isBooked": false, "elem.heldBy": { $exists: false } },
                { "elem.holdExpiresAt": { $lt: now } },
              ],
            },
          ],
        },
      ],
    },
  );

  if (result.modifiedCount === 0) {
    return Response.json({ error: "Seats not available" }, { status: 409 });
  }

  await fetch("http://localhost:3001/emit-seat-update", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      showId,
      seats,
      action: "held",
      userId,
      holdExpiresAt: expiry,
    }),
  });

  return Response.json({ success: true });
}
