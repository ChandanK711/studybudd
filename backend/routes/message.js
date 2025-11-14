import express from "express";
import Message from "../models/message.js";

const router = express.Router();

router.get("/:roomId", async (req, res) => {
  try {
    const messages = await Message.find({ roomId: req.params.roomId });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/m", async (req, res) => {
  try {
    console.log("📥 Incoming Message Body:", req.body);

    const { roomId, sender, message } = req.body;

    if (!roomId || !sender || !message) {
      console.log("❌ Missing fields", req.body);
      return res.status(400).json({ error: "Missing required fields" });
    }

    const saved = await Message.create({ roomId, sender, message });

    console.log("💾 Message Saved:", saved);
    res.json(saved);
  } catch (err) {
    console.log("❌ SERVER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
