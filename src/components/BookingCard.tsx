"use client";
import { useRouter } from "next/navigation";
type Booking = {
  _id: string;
  createdAt: string;
  seats: string[];
  showId: {
    _id: string;
    movieId: {
      _id: string;
      title: string;
    };
  };
};

export default function BookingCard({ booking }: { booking: Booking }) {
  const router = useRouter();
  const handleCancel = async () => {
    if (!confirm("Cancel this booking?")) return;
    const res = await fetch(`/api/book/${booking._id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      router.refresh();
    } else {
      alert("Failed to cancel booking");
    }
  };

  return (
    <div
      key={booking._id}
      className="border flex flex-row justify-between p-4 rounded items-end"
    >
      <div>
        <p>Show: {booking.showId?.movieId?.title}</p>
        <p>Seats: {booking.seats.join(",")}</p>
        <p>
          Date:
          {new Date(booking.createdAt).toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
          })}
        </p>
      </div>
      <button
        onClick={handleCancel}
        className="text-red-500 mt-2 cursor-pointer hover:underline"
      >
        Cancel Booking
      </button>
    </div>
  );
}
