// routes/Createroom.js

import express from "express";
import Room from "../models/room.js";
import User from "../models/User.js";


console.log("--- CREATEROOM ROUTER INITIALIZED ---");
const router = express.Router();

router.post("/createroom", async (req, res) => {
 
  
  try {
   
    const { roomName, playlistUrl, totalVideos, uid, name, email } = req.body;

    if (!roomName || !playlistUrl || !totalVideos || !uid || !name) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // ✅ Create room with NEW required fields
    const newRoom = await Room.create({
      roomName,
      playlistUrl,
      totalVideos, // ✅ added
      createdBy: uid,
      participants: [
        {
          uid,
          name,
          videosWatched: [], // ✅ added
          progress: 0,       // ✅ stays
        },
      ],
    });

    // ✅ Add this room to user's joinedRooms
    let user = await User.findOne({ uid });

    if (!user) {
      // ✅ If user does not exist, create new user document
      user = await User.create({
        uid,
        name,
        email: email || "",
        joinedRooms: [newRoom._id],
      });
    } else {
      user.joinedRooms.push(newRoom._id);
      await user.save();
    }

    return res.status(201).json({
      message: "Room created successfully",
      room: newRoom,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error", error });
  }
});

export default router;
