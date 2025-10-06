import React, { useEffect, useState } from "react";
import { useMatch } from "../context/MatchContext";
import { useAuth } from "../context/AuthContext";
import MatchCard from "../components/matches/MatchCard";
import MatchNotification from "../components/matches/MatchNotification";
import { matchService } from "../services/matchService";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const { matches, fetchMatches, loading } = useMatch();
  const { user } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [matchNotification, setMatchNotification] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMatches();
  }, []);

  const handleLike = async (userId) => {
    try {
      const response = await matchService.likeUser(userId);
      
      if (response.isMatch) {
        // Show match notification
        const matchedUser = matches[currentIndex];
        setMatchNotification({
          name: matchedUser.name,
          userPhoto: user.profilePicture,
          matchPhoto: matchedUser.profilePicture,
          chatId: response.chatId
        });
        
        // Auto-navigate to chat after a short delay to show the notification
        setTimeout(() => {
          if (response.chatId) {
            console.log('Auto-navigating to chat:', response.chatId);
            navigate(`/messages?chat=${response.chatId}`);
          } else {
            console.log('No chatId in response, navigating to messages');
            navigate('/messages');
          }
        }, 2000); // Show notification for 2 seconds
      }
      
      setCurrentIndex(prev => prev + 1);
    } catch (error) {
      console.error("Error liking user:", error);
    }
  };

  const handlePass = async (userId) => {
    try {
      await matchService.passUser(userId);
      setCurrentIndex(prev => prev + 1);
    } catch (error) {
      console.error("Error passing user:", error);
    }
  };

  const handleCloseMatchNotification = () => {
    setMatchNotification(null);
  };

  const handleOpenChat = (chatId) => {
    if (chatId) {
      navigate(`/messages?chat=${chatId}`);
    } else {
      navigate('/messages');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <i className="fas fa-spinner fa-spin text-4xl text-pink-500 mb-4"></i>
          <p className="text-gray-600">Finding your matches...</p>
        </div>
      </div>
    );
  }

  const currentMatch = matches[currentIndex];

  return (
    <div className="min-h-screen gradient-bg py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            Discover Your Matches
          </h1>
          <p className="text-white/80 text-xl">
            Swipe through potential connections
          </p>
        </div>

        <div className="flex justify-center">
          {currentMatch ? (
            <MatchCard
              match={currentMatch}
              onLike={handleLike}
              onPass={handlePass}
            />
          ) : (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center max-w-md">
              <i className="fas fa-heart text-pink-500 text-6xl mb-6"></i>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                No More Matches
              </h3>
              <p className="text-gray-600">
                Check back later for new potential connections!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Match Notification */}
      {matchNotification && (
        <MatchNotification
          match={matchNotification}
          onClose={handleCloseMatchNotification}
          onOpenChat={handleOpenChat}
        />
      )}
    </div>
  );
};

export default Dashboard;
