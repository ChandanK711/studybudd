import { useEffect, useState } from "react";
import { io } from "socket.io-client";
const API = import.meta.env.VITE_BACKEND_URL;
export const API_URL = import.meta.env.VITE_BACKEND_URL + "/api";


const socket = io(import.meta.env.VITE_BACKEND_URL);

export default function Chat({ roomId }) {
  
 // Load info you ACTUALLY store
const uid = localStorage.getItem("uid");
const name = localStorage.getItem("name");
const email = localStorage.getItem("email");

const user = {
  uid,
  username: name,
  email
};

console.log("Loaded user:", user);


  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  // Load messages from MongoDB
  const fetchMessages = async () => {
    try {
      const res = await fetch(`${API_URL}/messages/${roomId}`);
      const data = await res.json();
      setMessages(data);
    } catch (err) {
      console.log("Error fetching chat messages:", err);
    }
  };

  useEffect(() => {
    fetchMessages();

    socket.emit("join_room", roomId);

    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => {
      socket.off("receive_message");
    };
  }, [roomId]);

  // Send message
  const sendMessage = async () => {
    if (!message.trim()) return;

    const msgObj = {
      roomId,
      sender: name,// ALWAYS logged-in user
      message,
    };

    // Save to DB
    await fetch(`${API_URL}/messages/m`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(msgObj),
    });

    // Emit to socket
    socket.emit("send_message", msgObj);

    setMessage("");
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 text-white">

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`p-3 rounded-lg max-w-xs ${
              msg.sender === name ? "bg-blue-600 ml-auto" : "bg-gray-700"
            }`}
          >
            <p className="text-sm font-bold text-yellow-300">
              {msg.sender}
            </p>
            <p>{msg.message}</p>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="p-4 flex gap-2 border-t border-gray-800">
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="flex-1 px-3 py-2 rounded-md bg-gray-800 border border-gray-700"
          placeholder="Type your message..."
        />
        <button
          onClick={sendMessage}
          className="bg-blue-600 px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Send
        </button>
      </div>
    </div>
  );
}
