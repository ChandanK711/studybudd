import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// CRITICAL FIX: The previous relative import failed. 
// Assuming the backend is running on the standard port 5000.
// If your backend runs on a different port, update this line.
export const API_URL = import.meta.env.VITE_BACKEND_URL + "/api";


// A reusable card component for room display
const RoomCard = ({ room, isCreator }) => {
    const navigate = useNavigate();
    const isPublic = isCreator ? 'Creator' : 'Participant';
    const bgColor = isCreator ? 'bg-indigo-50' : 'bg-green-50';
    const borderColor = isCreator ? 'border-indigo-400' : 'border-green-400';

    const handleJoin = () => {
        navigate(`/studyroom/${room._id}`);
    };

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    // 

    return (
        <div className={`p-4 border-l-4 ${borderColor} ${bgColor} rounded-lg shadow-md transition hover:shadow-lg flex flex-col justify-between`}>
            <div>
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-semibold text-gray-800">{room.roomName}</h3>
                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${isCreator ? 'bg-indigo-200 text-indigo-800' : 'bg-green-200 text-green-800'}`}>
                        {isPublic}
                    </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                    Total Videos: <span className="font-medium text-gray-700">{room.totalVideos || 'N/A'}</span>
                </p>
                <p className="text-sm text-gray-500 mb-4">
                    Created on: {formatDate(room.createdAt)}
                </p>
            </div>
            <div className="flex justify-between items-center mt-auto">
                {/* User can copy this ID to share with friends */}
                <span className="text-xs text-blue-500 truncate cursor-pointer" title={room._id}>
                    ID: {room._id}
                </span>
                <button
                    onClick={handleJoin}
                    className={`px-4 py-1 text-white text-sm rounded-full transition duration-150 shadow-md 
                        ${isCreator ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-green-600 hover:bg-green-700'}`}
                >
                    View Room
                </button>
            </div>
        </div>
    );
};


const Dashboard = () => {
    const [createdRooms, setCreatedRooms] = useState([]);
    const [joinedRooms, setJoinedRooms] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // IMPORTANT: Assuming UID is stored in localStorage after authentication
    const uid = localStorage.getItem('uid'); 

    useEffect(() => {
        if (!uid) {
            setError("User is not authenticated. Please log in.");
            setIsLoading(false);
            return;
        }

        const fetchDashboardData = async () => {
            try {
                // Now uses the fixed local API_URL constant
                const response = await fetch(`${API_URL}/dashboard/rooms`, {
                    method: 'POST', // Use POST to securely send UID in the body
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ uid }),
                });

                if (response.ok) {
                    const data = await response.json();
                    setCreatedRooms(data.createdRooms);
                    setJoinedRooms(data.joinedRooms);
                } else {
                    const errorData = await response.json();
                    setError(errorData.message || "Failed to fetch dashboard data.");
                }
            } catch (err) {
                console.error("Network Error:", err);
                setError("Network error. Could not connect to the server. Ensure the Express server is running on port 5000.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, [uid]);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <div className="text-xl font-semibold text-blue-600">Loading Dashboard...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <div className="p-6 bg-red-100 border border-red-400 text-red-700 rounded-lg shadow-md">
                    Error: {error}
                </div>
            </div>
        );
    }
    
    // 

    return (
        <div className="container mx-auto p-4 md:p-8 min-h-screen bg-gray-50">
            <h1 className="text-4xl font-extrabold text-gray-900 mb-8 border-b-4 border-blue-500 pb-2">
                Your Study Dashboard
            </h1>

            {/* Created Rooms Section */}
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                Rooms You Created
                <span className="ml-3 text-sm font-medium bg-indigo-500 text-white px-3 py-1 rounded-full">{createdRooms.length}</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                {createdRooms.length > 0 ? (
                    createdRooms.map((room) => (
                        <RoomCard key={room._id} room={room} isCreator={true} />
                    ))
                ) : (
                    <p className="col-span-3 text-gray-500">You haven't created any rooms yet.</p>
                )}
            </div>

            {/* Joined Rooms Section */}
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                Rooms You Joined
                <span className="ml-3 text-sm font-medium bg-green-500 text-white px-3 py-1 rounded-full">{joinedRooms.length}</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {joinedRooms.length > 0 ? (
                    joinedRooms.map((room) => (
                        <RoomCard key={room._id} room={room} isCreator={false} />
                    ))
                ) : (
                    <p className="col-span-3 text-gray-500">You haven't joined any rooms yet.</p>
                )}
            </div>
        </div>
    );
};

export default Dashboard;