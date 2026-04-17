// socket/server.ts
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();
app.use(express.json());

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: "*" },
});

io.on("connection", (socket) => {
  console.log("user connected:", socket.id);
  socket.on("join-show", (showId) => {
    console.log("📥 join-show received:", showId);
    socket.join(showId);
  });
});

app.post("/emit-seat-update", (req, res) => {
  console.log("emit-seat-update HIT:", req.body);
  const { showId, seats, action } = req.body;

  io.to(showId).emit("seat-updated", {
    seats,
    action,
  });

  console.log("emitted to room:", showId);
  res.json({ success: true });
});

httpServer.listen(3001, () => {
  console.log("Socket running on 3001");
});
