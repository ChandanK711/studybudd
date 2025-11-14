import React from "react";
import VideoPlayer from "../components/videoplayer";
import ProgressList from "../components/progress";
import ChatBox from "../components/chat";
export const API_URL = import.meta.env.VITE_BACKEND_URL + "/api";
import { useParams } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import { io } from "socket.io-client";



const StudyRoom = () => {
  const { roomId } = useParams();
  const [playlistUrl, setPlaylistUrl] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0); // Tracks which video in the playlist is currently playing
  


  const userId = localStorage.getItem("uid");
  const userName = localStorage.getItem("name");

useEffect(() => {
  if (!roomId) {
    console.log("Waiting for Room ID to be defined...");
    return;
  }

  const fetchRoom = async () => {
    try {
      const res = await fetch(`${API_URL}/rooms/info/room/${roomId}`);
      if (!res.ok) throw new Error("Failed to fetch room data.");
      const data = await res.json();

      setPlaylistUrl(data.room.playlistUrl);
      setParticipants(data.room.participants || []);

      // --- Auto-join logic: if logged-in user is not already in participants, call join ---
      // Guard: ensure we have a logged-in user id & name
      if (userId && userName) {
        const alreadyInRoom = (data.room.participants || []).some(p => p.uid === userId);
        if (!alreadyInRoom) {
          try {
            const joinRes = await fetch(`${API_URL}/rooms/join/joinroom`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                roomId,
                uid: userId,
                name: userName,
                email: localStorage.getItem("email") || "" // optional
              }),
            });

            if (joinRes.ok) {
              const joinData = await joinRes.json();
              // joinData.room should include updated participants array
              const updatedRoom = joinData.room || joinData;
              setParticipants(updatedRoom.participants || []);
              // Optionally update playlist if join response includes it
              if (!playlistUrl && updatedRoom.playlistUrl) setPlaylistUrl(updatedRoom.playlistUrl);
              console.log("Auto-joined room successfully");
            } else {
              const err = await joinRes.json().catch(() => ({}));
              console.warn("Auto-join failed:", err);
            }
          } catch (err) {
            console.error("Network error during auto-join:", err);
          }
        } // end if not alreadyInRoom
      } else {
        console.log("No userId/userName in localStorage — cannot auto-join");
      }
    } catch (error) {
      console.error("Error fetching room data:", error);
    }
  };

  fetchRoom();
}, [roomId]); // keep dependencies minimal


  // Function called by VideoPlayer when a video finishes
  const updateProgress = useCallback(async (videoIndex) => {
    console.log(`Video Index ${videoIndex} completed. Sending update to server.`);

    try {
      const response = await fetch(`${API_URL}/rooms/progress/p`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
        roomId,
        uid: userId,
        videoIndex: videoIndex // send real progress count
      }),
      });

      const data = await response.json();

      if (response.ok) {
        console.log("Progress update successful:", data.msg);
        // Update local state with the new list of participants and their progress
        setParticipants(data.participants); 
      } else {
        console.error("Progress update failed:", data.msg);
      }
    } catch (error) {
      console.error("Network error during progress update:", error);
    }
  }, [roomId, userId, userName]);


  if (!playlistUrl) {
    return <div className="p-4 text-center text-lg font-semibold text-gray-600">Loading Study Room...</div>;
  }

  return (
    <div className="flex flex-col md:flex-row gap-6 p-6 bg-gray-50 min-h-screen">
      {/* Left side — Video + Progress */}
      <div className="flex flex-col gap-6 w-full md:w-2/3">
        
        <VideoPlayer 
          playlistUrl={playlistUrl} 
          currentVideoIndex={currentVideoIndex}
          setCurrentVideoIndex={setCurrentVideoIndex} // Allows player to navigate
          onVideoComplete={updateProgress} // Triggers backend update on video end
        />
        
        <ProgressList participants={participants} />
      </div>

      {/* Right side — Chat */}
      <div className="w-full md:w-1/3">
        <ChatBox roomId={roomId} userId={userId} userName={userName}/>
      </div>
    </div>
  );
};

export default StudyRoom;