// socket/server.ts
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import Show from "../src/models/Show";
import { Seat } from "../src/types/seat";
import dotenv from "dotenv";

dotenv.config({ path: "../.env.local" });

setInterval(async () => {
  const now = new Date();
  const shows = await Show.find({
    "seats.holdExpiresAt": { $lt: now },
  });

  for (const show of shows) {
    const expiredSeats = show.seats.filter(
      (s: Seat) => s.holdExpiresAt && s.holdExpiresAt < now,
    );

    if (!expiredSeats.length) continue;

    const seatNumbers = expiredSeats.map((s: Seat) => s.seatNumber);

    await Show.updateOne(
      { _id: show._id },
      {
        $set: {
          "seats.$[elem].heldBy": null,
          "seats.$[elem].holdExpiresAt": null,
        },
      },
      {
        arrayFilters: [
          {
            "elem.seatNumber": { $in: seatNumbers },
          },
        ],
      },
    );

    io.to(show._id.toString()).emit("seat-updated", {
      seats: seatNumbers,
      action: "released",
    });

    console.log("🧹 released seats:", seatNumbers);
  }
}, 30000);

const app = express();
app.use(express.json());

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: "*" },
});

io.on("connection", (socket) => {
  console.log("user connected:", socket.id);
  socket.on("join-show", (showId) => {
    const roomId = showId.toString();
    socket.join(roomId);
    console.log("joined room:", roomId);
  });
});

app.post("/emit-seat-update", (req, res) => {
  console.log("emit-seat-update HIT:", req.body);
  const { showId, seats, action, userId, holdExpiresAt } = req.body;
  const roomId = showId.toString();

  io.to(roomId).emit("seat-updated", {
    seats,
    action,
    userId,
    holdExpiresAt,
  });

  console.log("emitted to room:", roomId);
  res.json({ success: true });
});

async function start() {
  await mongoose.connect(process.env.MONGODB_URI!);

  httpServer.listen(3001, () => {
    console.log("Socket running on 3001");
  });
}

start();
