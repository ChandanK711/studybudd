import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/home.jsx";
import Navbar from "./components/navbar.jsx";
import JoinRoom from "./pages/joinroom.jsx";
import CreateRoom from "./pages/createroom.jsx";
import Login from "./pages/login.jsx";
import Register from "./pages/register.jsx";
import StudyRoom from "./pages/studyroom.jsx";
import Dashboard from './pages/dashboard.jsx';


function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-gray-50 text-gray-800">
        <Navbar />
        <main className="flex-grow bg-black">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/joinroom" element={<JoinRoom />} />
            <Route path="/createroom" element={<CreateRoom />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/studyroom/:roomId" element={<StudyRoom />} />
            <Route path="/dashboard" element={<Dashboard />} />

          </Routes>
        </main>
        
      </div>
    </Router>
  );
}

export default App;