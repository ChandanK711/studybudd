import { useState } from "react";
// Assuming API_URL is correctly available here
export const API_URL = import.meta.env.VITE_BACKEND_URL + "/api";
import { useNavigate } from "react-router-dom";

function JoinRoom() {
    const [roomCode, setRoomCode] = useState("");
    const [joinMessage, setJoinMessage] = useState("");
    const navigate = useNavigate();

    const handleJoin = async (e) => {
        e.preventDefault();
        setJoinMessage(""); // Clear previous messages

        // 1. CRITICAL FIX: Trim the input immediately
        const trimmedRoomCode = roomCode.trim();

        if (!trimmedRoomCode) {
            setJoinMessage("Please enter a valid room code.");
            return;
        }

        // Using localStorage as requested
        const uid = localStorage.getItem("uid");
        const name = localStorage.getItem("name");
        const email = localStorage.getItem('email');
        
        if (!uid || !name) {
             // CRITICAL FIX: Use custom message instead of alert()
             setJoinMessage("You must be logged in to join a room.");
             return;
        }

        try {
            const res = await fetch(`${API_URL}/rooms/join/joinroom`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    // Send the clean, trimmed ID to the server
                    roomId: trimmedRoomCode,
                    uid,
                    name,
                    email,
                }),
            });

            // 2. CRITICAL FIX: Check the response status
            if (!res.ok) {
                const errorData = await res.json();
                setJoinMessage(`Failed to join room: ${errorData.message || res.statusText}`);
                console.error("Join Room Error:", errorData);
                return;
            }

            const data = await res.json();
            console.log("Joined room successfully:", data);
            
            // 3. Navigate with the clean, trimmed ID
            navigate(`/studyroom/${trimmedRoomCode}`);

        } catch (error) {
            console.error("Network or parsing error during join:", error);
            setJoinMessage("An unexpected error occurred. Check your network connection.");
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] bg-gray-50">
            <div className="bg-white shadow-lg rounded-lg p-8 w-[90%] max-w-md">
                <h1 className="text-3xl font-bold text-center text-blue-600 mb-6">
                    Join a Study Room
                </h1>
                <form onSubmit={handleJoin} className="flex flex-col space-y-4">
                    <input
                        type="text"
                        placeholder="Enter Room Code"
                        value={roomCode}
                        onChange={(e) => setRoomCode(e.target.value)}
                        className="border rounded p-3 text-center focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-150"
                    />
                    <button
                        type="submit"
                        className="bg-blue-600 text-white rounded-lg py-3 font-semibold shadow-md hover:bg-blue-700 transition duration-150"
                    >
                        Join Room
                    </button>
                </form>

                {joinMessage && (
                    <div className="mt-4 text-center text-red-500 font-medium">
                        {joinMessage}
                    </div>
                )}
            </div>
        </div>
    );
}

export default JoinRoom;