//room.js
import mongoose from "mongoose";

const participantSchema = new mongoose.Schema({
  uid: { type: String, required: true },
  name: { type: String, required: true },
  videosWatched: { type: [Number], default: [] }, // like [0,1,2]
  progress: { type: Number, default: 0 }, // auto calc
});

const roomSchema = new mongoose.Schema({
  roomName: { type: String, required: true },
  playlistUrl: { type: String, required: true },
  totalVideos: { type: Number, required: true },   // ✅ stored
  createdBy: { type: String, required: true },
  participants: [participantSchema],

  participantsProgress: [
    {
      uid: String,
      completedVideos: { type: Number, default: 0 },
      lastUpdated: { type: Date, default: Date.now }
    }
  ]
});

const Room = mongoose.model("Room", roomSchema);
export default Room;
