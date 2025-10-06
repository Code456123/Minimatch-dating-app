import React from "react";

const MatchCard = ({ match, onLike, onPass }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden max-w-sm mx-auto">
      <div className="relative">
        <img
          src={match.profilePicture 
            ? `http://localhost:5000${match.profilePicture}` 
            : "http://localhost:5000/api/placeholder/400/500"
          }
          alt={match.name}
          className="w-full h-96 object-cover"
        />
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
          <h3 className="text-white text-2xl font-bold">{match.name}</h3>
          <p className="text-white/90">{match.age} years old</p>
        </div>
      </div>
      
      <div className="p-6">
        <p className="text-gray-600 mb-4">{match.bio}</p>
        
        {match.interests && (
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              {match.interests.slice(0, 3).map((interest, index) => (
                <span
                  key={index}
                  className="bg-pink-100 text-pink-700 px-3 py-1 rounded-full text-sm"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        )}
        
        <div className="flex gap-4">
          <button
            onClick={() => onPass(match._id)}
            className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
          >
            <i className="fas fa-times mr-2"></i>
            Pass
          </button>
          <button
            onClick={() => onLike(match._id)}
            className="flex-1 bg-pink-500 text-white py-3 rounded-lg font-semibold hover:bg-pink-600 transition-colors"
          >
            <i className="fas fa-heart mr-2"></i>
            Like
          </button>
        </div>
      </div>
    </div>
  );
};

export default MatchCard;
