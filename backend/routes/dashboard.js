import express from "express";
import Room from "../models/room.js"; // Assuming your Room model is here
import User from "../models/User.js"; 
import { Types } from "mongoose";

const router = express.Router();

// POST /api/dashboard/rooms
// Fetches rooms the user created AND rooms the user joined.
router.post("/rooms", async (req, res) => {
    try {
        // We expect the UID to be sent in the request body for verification
        const { uid } = req.body; 

        if (!uid) {
            return res.status(401).json({ message: "Authentication required (UID missing)" });
        }

        // 1. Find the User document to get the list of joined room IDs
        const user = await User.findOne({ uid: uid });

        if (!user) {
            // This case should ideally not happen if authentication is correct
            return res.status(404).json({ message: "User not found." });
        }

        // 2. Fetch all rooms where the user is the creator
        const createdRooms = await Room.find({ uid: uid })
            .select('roomName playlistUrl totalVideos uid createdAt'); // Select relevant fields

        // 3. Convert the joinedRooms array of ObjectIds into an array of Strings for easy use
        const joinedRoomIds = user.joinedRooms.map(id => new Types.ObjectId(id));
        
        // 4. Fetch the full room details for all joined rooms
        // We use $in to find rooms whose _id is in the joinedRoomIds array
        const joinedRooms = await Room.find({ 
                _id: { $in: joinedRoomIds },
                uid: { $ne: uid } // Exclude rooms the user created (already in createdRooms)
            })
            .select('roomName playlistUrl totalVideos uid createdAt');

        return res.status(200).json({
            message: "Dashboard data fetched successfully.",
            createdRooms: createdRooms,
            joinedRooms: joinedRooms
        });

    } catch (error) {
        console.error("Dashboard data fetch error:", error);
        res.status(500).json({ message: "Server error fetching dashboard data.", error: error.message });
    }
});

export default router;