import React from "react";

/**
 * Renders a list of participants and their study progress in the room.
 * * Assumes 'participants' prop is an array of objects like:
 * [{ name: 'User A', progress: 50, uid: '...' }, ...]
 */
const ProgressList = ({ participants }) => {
  // Sort participants by progress descending
  const sortedParticipants = participants.slice().sort((a, b) => b.progress - a.progress);

  return (
    <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg mx-auto border border-blue-100">
      <h2 className="text-2xl font-bold text-blue-700 mb-5 border-b pb-2">Study Progress</h2>
      
      {sortedParticipants.length === 0 ? (
        <p className="text-gray-500 italic">No participants have started tracking progress yet.</p>
      ) : (
        <ul className="space-y-4">
          {sortedParticipants.map((p, index) => (
            <li key={p.uid || index} className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-2 border-b last:border-b-0">
              
              <span className="font-medium text-gray-800 truncate w-full sm:w-1/4 mb-1 sm:mb-0">
                {p.name}
              </span>
              
              <div className="flex items-center w-full sm:w-3/4">
                <div className="flex-grow bg-gray-200 rounded-full h-3.5 mr-3 overflow-hidden">
                  <div
                    className="bg-blue-600 h-3.5 rounded-full transition-all duration-500 ease-out shadow-inner"
                    style={{ width: `${p.progress}%` }}
                    aria-valuenow={p.progress}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  ></div>
                </div>
                
                <span className="text-sm font-semibold text-blue-700 w-12 text-right">
                  {p.progress}%
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ProgressList;