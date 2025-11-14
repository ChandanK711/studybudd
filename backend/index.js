import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

import CreateRoom from "./routes/Createroom.js";
import JoinRoom from "./routes/joinroom.js";
import Progress from "./routes/progress.js";
import RoomInfo from "./routes/roominfo.js";
import dashboardRouter from "./routes/dashboard.js";
import messageRoutes from "./routes/message.js";   // <-- If you created messages route

app.use("/api/rooms/create", CreateRoom);
app.use("/api/rooms/join", JoinRoom);
app.use("/api/rooms/progress", Progress);
app.use("/api/rooms/info", RoomInfo);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/messages", messageRoutes);

const server = http.createServer(app);

// --------------------------
//  IMPORTANT — CREATE IO HERE
// --------------------------
const io = new Server(server, {
  cors: {
    origin: "https://studybudd.vercel.app",
    methods: ["GET", "POST"],
  },
});

// --------------------------
//  SOCKET EVENTS
// --------------------------
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join_room", (roomId) => {
    socket.join(roomId);
  });

  socket.on("send_message", async (data) => {
    io.to(data.roomId).emit("receive_message", {
      sender: data.sender,
      message: data.message,
      time: new Date(),
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// --------------------------
//  MONGO + START SERVER
// --------------------------
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    console.log("MongoDB Connected");
    server.listen(PORT, () => console.log("SERVER RUNNING ON", PORT));
  })
  .catch((err) => console.log("DB ERROR:", err));
