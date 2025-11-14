import { useState } from "react";
export const API_URL = import.meta.env.VITE_BACKEND_URL + "/api";
import { useNavigate } from "react-router-dom";


function CreateRoom() {
  const navigate = useNavigate();
  const [roomName, setRoomName] = useState("");
  const [playlistUrl, setPlaylistUrl] = useState("");
  const [totalVideos, setTotalVideos] = useState("");

  const uid = localStorage.getItem("uid");
  const name = localStorage.getItem("name");
  const email = localStorage.getItem("email");



  const handleCreate = async  (e) => {
    e.preventDefault();
   
    if (!roomName.trim() || !playlistUrl.trim()) {
      alert("Please fill all fields");
      return;
    }
    console.log("Creating room:", { roomName, playlistUrl });
    // Later: send POST request to backend
   
    const payload = { roomName, playlistUrl, totalVideos, uid, name, email };
    console.log("Creating room with full payload:", payload);
    
    // 1. Wrap the entire fetch and processing logic in a try block
    try { 
        const response = await fetch(`${API_URL}/rooms/create/createroom`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ roomName, playlistUrl, totalVideos, uid, name, email }),
        });

        // 2. Check for success (201 Created)
        if (response.ok) {
            const data = await response.json();
            const newRoomId = data.room._id;
            
            if (newRoomId) {
                console.log("Room created successfully. Navigating to:", newRoomId);
                navigate(`/studyroom/${newRoomId}`);
              
            } else {
                alert("Room created but ID was missing from response.");
            }
        } else {
            // Handle HTTP errors like 400 Bad Request
            const errorData = await response.json();
            alert(`Failed to create room: ${errorData.message || response.statusText}`);
        }

    } catch (error) {
        // 3. Catch network errors (like ERR_CONNECTION_REFUSED) or JSON parsing errors
        console.error("Network or Processing Error:", error);
        alert("Failed to connect to the server or process the response.");
    }
};
  


  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] bg-gray-50">
      <div className="bg-white shadow-lg rounded-lg p-8 w-[90%] max-w-md">
        <h1 className="text-3xl font-bold text-center text-blue-600 mb-6">
          Create a New Room
        </h1>
        <form onSubmit={handleCreate} className="flex flex-col space-y-4">
          <input
            type="text"
            placeholder="Enter Room Name"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            className="border rounded p-2 text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            placeholder="Enter Playlist URL"
            value={playlistUrl}
            onChange={(e) => setPlaylistUrl(e.target.value)}
            className="border rounded p-2 text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
           <input
            type="number"
            placeholder="Enter Total Number of Videos"
            value={totalVideos}
            onChange={(e) => setTotalVideos(e.target.value)}
            className="border rounded p-2 text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="bg-black text-white rounded py-2 hover:shadow-[0_0_15px_3px_rgba(255,255,255,0.8)] transition"
          >
            Create Room
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateRoom;
