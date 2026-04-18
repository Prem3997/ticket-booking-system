"use client";
import { useEffect, useMemo, useState } from "react";
import { Seat } from "@/types/seat";
import { socket } from "@/lib/socketClient";
import { useUser } from "@/context/UserContext";

interface SeatUpdateData {
  seats: string[];
  action: "held" | "released" | "booked";
  userId?: string;
  holdExpiresAt?: Date;
}

export default function SeatClient({
  initialSeats,
  showId,
}: {
  initialSeats: Seat[];
  showId: string;
}) {
  const [seats, setSeats] = useState<Seat[]>(initialSeats);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [processingSeats, setProcessingSeats] = useState<string[]>([]);
  const { user } = useUser();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const getRemainingTime = (expiry?: string | Date | null) => {
    if (!expiry) return null;

    const diff = new Date(expiry).getTime() - now;

    if (diff <= 0) return "00:00";

    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  const groupedSeats = useMemo(() => {
    const rows: Record<string, Seat[]> = {};

    seats.forEach((seat) => {
      const row = seat.seatNumber[0]; // A1 → A

      if (!rows[row]) rows[row] = [];
      rows[row].push(seat);
    });

    return rows;
  }, [seats]);

  useEffect(() => {
    const roomId = showId.toString();
    socket.emit("join-show", roomId);

    socket.on("seat-updated", (data: SeatUpdateData) => {
      setSeats((prev) =>
        prev.map((seat) => {
          if (!data.seats.includes(seat.seatNumber)) return seat;

          if (data.action === "held") {
            return {
              ...seat,
              heldBy: data.userId,
              holdExpiresAt: data.holdExpiresAt,
            };
          }

          if (data.action === "released") {
            return {
              ...seat,
              heldBy: undefined,
              holdExpiresAt: undefined,
            };
          }

          if (data.action === "booked") {
            return {
              ...seat,
              isBooked: true,
              heldBy: undefined,
              holdExpiresAt: undefined,
            };
          }

          return seat;
        }),
      );
    });
    return () => {
      socket.off("seat-updated");
    };
  }, [showId]);

  const bookSeats = async () => {
    setProcessingSeats(selected);
    setLoading(true);
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          showId,
          seats: selected,
        }),
      });

      if (!res.ok) {
        throw new Error("Booking failed");
      }
      setSelected([]);
      setProcessingSeats([]);
    } catch {
      setSeats(initialSeats);
      alert("Booking failed");
    } finally {
      setLoading(false);
    }
  };

  const toggleSeat = async (seat: Seat) => {
    if (seat.isBooked) return;
    if (seat.heldBy && seat.heldBy !== user?._id) return;
    if (processingSeats.includes(seat.seatNumber)) return;
    try {
      const res = await fetch("/api/book/hold", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          showId,
          seats: [seat.seatNumber],
          userId: user?._id,
        }),
      });

      if (!res.ok) {
        alert("Seat not available");
        return;
      }
    } catch {
      alert("Hold failed");
    }

    setSelected((prev) =>
      prev.includes(seat.seatNumber)
        ? prev.filter((s) => s !== seat.seatNumber)
        : [...prev, seat.seatNumber],
    );
  };

  const getSeatClass = (seat: Seat) => {
    if (seat.isBooked) return "bg-red-500 text-white cursor-not-allowed";
    if (selected.includes(seat.seatNumber)) {
      return "bg-green-500 text-white cursor-pointer";
    }
    if (seat.heldBy) {
      if (seat.heldBy === user?._id) {
        return "bg-blue-500 text-white cursor-pointer";
      }
      return "bg-yellow-400 text-black cursor-not-allowed";
    }
    return "bg-gray-200 cursor-pointer";
  };

  return (
    <div className="p-6 text-center">
      <h1 className="text-xl mb-6">Select Seats</h1>

      <div className="mb-8">
        <div className="bg-gray-400 h-2 w-1/2 mx-auto rounded"></div>
        <p className="text-sm mt-2">SCREEN</p>
      </div>

      <div className="space-y-4">
        {Object.entries(groupedSeats).map(([row, seats]) => (
          <div key={row} className="flex justify-center gap-2">
            <span className="w-6 mt-1">{row}</span>
            {seats.map((seat) => {
              return (
                <button
                  key={seat.seatNumber}
                  onClick={() => toggleSeat(seat)}
                  className={`w-8 h-8 text-xs rounded ${getSeatClass(seat)}`}
                >
                  <div className="flex flex-col">
                    <span> {seat.seatNumber.slice(1)}</span>
                    {seat.heldBy === user?._id && (
                      <span className="text-[10px]">
                        {getRemainingTime(seat.holdExpiresAt)}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="flex justify-center gap-4 mt-6 text-sm">
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-gray-200"></div> Available
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-yellow-400 cursor-not-allowed"></div> Not
          Available
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-green-500"></div> Selected
        </div>

        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-blue-500"></div> Hold
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-red-500"></div> Booked
        </div>
      </div>

      <button
        onClick={bookSeats}
        disabled={!selected.length || loading}
        className="mt-6 bg-blue-500 text-white px-6 py-2 rounded disabled:opacity-50 cursor-pointer"
      >
        Book {selected.length} Seats
      </button>
    </div>
  );
}
