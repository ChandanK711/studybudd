import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAuth, onAuthStateChanged, signOut } from "firebase/auth";
import { app } from "../firebase.js";

function Navbar() {
  const auth = getAuth(app);
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe(); // cleanup on unmount
  }, [auth]);

  // ✅ Handle logout
  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <nav className="bg-gray-900 py-4">
      <div className="max-w-6xl mx-auto px-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-600">StudyBudd</h1>
        <div className="space-x-6">
          <Link to="/" button className="bg-black text-white rounded p-1 shadow-[0_0_10px_2px_rgba(37,99,235,0.6)] hover:shadow-[0_0_15px_3px_rgba(37,99,235,0.8)] transition">Home</Link>
          
          {!user ? (
          <>
            <Link to="/login" button className="bg-black text-white rounded p-1 shadow-[0_0_10px_2px_rgba(37,99,235,0.6)] hover:shadow-[0_0_15px_3px_rgba(37,99,235,0.8)] transition">
              Login
            </Link>
            <Link to="/register" button className="bg-black text-white rounded p-1 shadow-[0_0_10px_2px_rgba(37,99,235,0.6)] hover:shadow-[0_0_15px_3px_rgba(37,99,235,0.8)] transition">
              Register
            </Link>
          </>
        ) : (
          <>
            <button
              onClick={handleLogout}
              className="bg-black text-white rounded p-1 shadow-[0_0_10px_2px_rgba(37,99,235,0.6)] hover:shadow-[0_0_15px_3px_rgba(37,99,235,0.8)] transition"
            >
              Logout
            </button>
            <Link to="/dashboard" button className="bg-black text-white rounded p-1 shadow-[0_0_10px_2px_rgba(37,99,235,0.6)] hover:shadow-[0_0_15px_3px_rgba(37,99,235,0.8)] transition">Dashboard</Link>
          </>
        )}
        </div>
      </div>
    </nav>
  );
}
export default Navbar;
