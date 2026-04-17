import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import Booking from "@/models/Booking";
import BookingCard from "@/components/BookingCard";
import "@/models/Movie";

export default async function BookingsPage() {
  const user = await getCurrentUser();
  if (!user) {
    return <p>Unauthorized </p>;
  }

  await connectDB();
  const bookings = await Booking.find({
    userId: user._id,
  }).populate({
    path: "showId",
    populate: {
      path: "movieId",
      select: "title",
    },
  });

  return (
    <div className="p-6">
      <h1 className="text-xl mb-4">My Bookings</h1>
      {bookings.length === 0 ? (
        <p>No Bookings found</p>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingCard
              key={booking}
              booking={JSON.parse(JSON.stringify(booking))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
