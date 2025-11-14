import express from "express";
import Room from "../models/room.js";
import User from "../models/User.js";

const router = express.Router();

router.post("/joinroom", async (req, res) => {
    try {
        const { roomId: rawRoomId, uid, name, email } = req.body;
        
        // **THIS IS THE CRITICAL BACKEND CORRECTION:**
        // It removes any leading/trailing whitespace a user might paste.
        const roomId = rawRoomId ? rawRoomId.trim() : null;

        if (!roomId || !uid || !name) {
            return res.status(400).json({ message: "Missing required fields (Room ID, User ID, or Name)." });
        }

    // ✅ Check if room exists
    const room = await Room.findById(roomId);

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    const hasProgress = room.participantsProgress.some(p => p.uid === uid);

    if (!hasProgress) {
    room.participantsProgress.push({
      uid,
      completedVideos: 0,
      lastUpdated: Date.now()
    });
  }

    // ✅ Check if user is already in the room
    const alreadyJoined = room.participants.some((p) => p.uid === uid);

    if (!alreadyJoined) {
      // ✅ Add user to participants
      room.participants.push({
        uid,
        name,
        progress: 0,
      });

      await room.save();
    }

    // ✅ Add this room to user's joinedRooms
    let user = await User.findOne({ uid });

    if (!user) {
      // ✅ If user doesn't exist in DB, create user
      user = await User.create({
        uid,
        name,
        email: email || "",
        joinedRooms: [room._id],
      });
    } else {
      // ✅ If user exists, add room to their joined list (if not already)
      if (!user.joinedRooms.includes(room._id)) {
        user.joinedRooms.push(room._id);
        await user.save();
      }
    }

    return res.status(200).json({
      message: "Joined room successfully",
      room,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error", error });
  }

 
});

export default router;