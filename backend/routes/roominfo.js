import express from "express";
import Room from "../models/room.js";
import User from "../models/User.js"; // Import User model to fetch names

const router = express.Router();

const formatParticipantsData = (room, userMap) => {
    return room.participantsProgress.map(progressEntry => {
        const user = userMap[progressEntry.uid];
        const completedCount = progressEntry.completedVideos;
        
        // Calculate the progress percentage based on totalVideos
        const progress = room.totalVideos > 0 
            ? Math.round((completedCount / room.totalVideos) * 100) 
            : 0;

        return {
            uid: progressEntry.uid,
            name: user ? user.name : 'Unknown User', // Include user name
            progress: progress, // Include calculated percentage
            completedVideos: completedCount,
        };
    });
};


// GET /api/rooms/info/room/:roomId
// Fetches room details and formats the participant progress for the frontend
router.get("/room/:roomId", async (req, res) => {
  try {
    const roomId = req.params.roomId.trim();

    // 1. Find room by ID
    const room = await Room.findById(roomId);

    if (!room) {
        return res.status(404).json({ message: "Room not found." });
    }

    // --- 2. Data Merging Logic for Progress List ---
    
    // Collect all UIDs from progress entries
    const uids = room.participantsProgress.map(p => p.uid);

    // Fetch user details (name) using the collected UIDs
    const users = await User.find({ uid: { $in: uids } }).select('uid name -_id');
    const userMap = users.reduce((acc, user) => {
        acc[user.uid] = user;
        return acc;
    }, {});
    
    // Format the progress data into the structure expected by the frontend
    const formattedParticipants = formatParticipantsData(room, userMap);

    // 3. Return the room info including the correctly formatted participant list
    res.json({ 
        room: {
            // Keep existing room properties
            ...room.toObject(),
            // CRITICAL: Replace the simple list with the rich, formatted progress list
            participants: formattedParticipants
        } 
    });

  } catch (error) {
    console.error("Error fetching room info:", error);
    res.status(500).json({ message: "Server error fetching room information." });
  }
});

export default router;