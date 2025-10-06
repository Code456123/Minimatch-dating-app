import React from 'react';
import { useAuth } from '../context/AuthContext';
import ComprehensiveChat from '../components/chat/ComprehensiveChat';

const Messages = () => {
  const { user } = useAuth();

  // Sample match data for demonstration
  const sampleMatch = {
    id: '507f1f77bcf86cd799439011', // Sample MongoDB ObjectId
    name: 'Sarah Johnson',
    avatar: null, // Will show initials instead
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please Login</h2>
          <p className="text-gray-600">You need to be logged in to access messages.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Messages</h1>
          <p className="text-gray-600">Chat with your matches in real-time</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chat List Sidebar (Future Enhancement) */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Your Matches</h2>
              <div className="space-y-3">
                <div className="flex items-center p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="w-12 h-12 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-lg">
                      {sampleMatch.name.charAt(0)}
                    </span>
                  </div>
                  <div className="ml-3">
                    <h3 className="font-semibold text-gray-900">{sampleMatch.name}</h3>
                    <p className="text-sm text-gray-500">Click to chat</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-2">
            <ComprehensiveChat
              matchId={sampleMatch.id}
              matchName={sampleMatch.name}
              matchAvatar={sampleMatch.avatar}
            />
          </div>
        </div>

        {/* Features Information */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Chat Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl mb-2">💬</div>
              <h3 className="font-semibold text-gray-900">Real-time Messaging</h3>
              <p className="text-sm text-gray-600">Instant message delivery</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl mb-2">😊</div>
              <h3 className="font-semibold text-gray-900">Emoji Picker</h3>
              <p className="text-sm text-gray-600">Express with emojis</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl mb-2">⚡</div>
              <h3 className="font-semibold text-gray-900">Typing Indicators</h3>
              <p className="text-sm text-gray-600">See when typing</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl mb-2">🔔</div>
              <h3 className="font-semibold text-gray-900">Toast Notifications</h3>
              <p className="text-sm text-gray-600">Never miss messages</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messages;
