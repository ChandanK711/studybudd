import express from "express";
import Room from "../models/room.js";

const router = express.Router();


router.post("/p", async (req, res) => {
  try {
    const { roomId, uid, videoIndex } = req.body;

    if (!roomId || !uid || videoIndex === undefined) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    // Find participant
    let participant = room.participants.find((p) => p.uid === uid);

    if (!participant) {
      return res.status(404).json({ message: "Participant not found" });
    }

    // If video not already counted → add it
    if (!participant.videosWatched.includes(videoIndex)) {
      participant.videosWatched.push(videoIndex);
    }

    // ✅ Calculate progress %
    const total = room.totalVideos;
    const watched = participant.videosWatched.length;

    participant.progress = Math.round((watched / total) * 100);

    room.markModified('participants');

    await room.save();

    return res.json({
      message: "Progress updated",
      participants: room.participants,
    });

  } catch (error) {
    console.error("Progress update error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
