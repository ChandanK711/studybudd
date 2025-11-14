import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh]">
      <h1 className="text-4xl font-bold text-blue-600 mb-4 bg-black">
        Welcome to StudyBudd 
      </h1>
      <p className="text-lg text-gray-600">
        Create or join a study room and stay focused with your buddies!
      </p>
      <p className="flex flex-row pt-4 gap-4">
        <Link to="/joinroom" button className="bg-black rounded text-white hover:shadow-[0_0_15px_3px_rgba(255,255,255,0.8)] transition p-1 border">Join room</Link>
        <Link to="/createroom" button className="bg-black rounded text-white hover:shadow-[0_0_15px_3px_rgba(255,255,255,0.8)] transition p-1 border">Create room</Link>
      </p>


    </div>
  );
}
export default Home;