import React, { useState } from "react";
import { getAuth, signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { app } from "../firebase.js"; // make sure firebaseConfig.js exports initialized app
import { useNavigate, Link } from "react-router-dom";

const Login = () => {
  const auth = getAuth(app);
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // 🔹 Handle Login
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      // 1. CAPTURE THE RESULT of the sign-in process
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      // 2. EXTRACT the user object from the credential
      const user = userCredential.user; 
      
      // 3. Store user data in localStorage using the defined 'user' variable
      localStorage.setItem("uid", user.uid);
      localStorage.setItem("name", user.displayName || user.email); // Fallback to email if displayName is null
      localStorage.setItem("email", user.email);

      // 4. Logging and Navigation (Removed undefined variables: uid, displayName, roomName)
      console.log('--- VALIDATION CHECK ---');
      console.log('UID:', user.uid);
      console.log('NAME:', user.displayName || user.email);
      
      navigate("/"); // redirect to home

    } catch (err) {
      alert(err.message);
    }
     
  };

  // 🔹 Handle Forgot Password
  const handleForgotPassword = async () => {
    if (!email) {
      alert("Please enter your email first!");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      alert("Password reset email sent!");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-96">
        <h2 className="text-2xl font-bold text-center mb-6 text-blue-600">Login</h2>

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 mb-4 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 mb-4 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
          >
            Login
          </button>
        </form>

        <p
          onClick={handleForgotPassword}
          className="text-sm text-center text-blue-600 hover:underline mt-3 cursor-pointer"
        >
          Forgot Password?
        </p>

        <p className="text-sm text-center text-gray-500 mt-2">
          Don’t have an account?{" "}
          <Link to="/register" className="text-blue-600 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
