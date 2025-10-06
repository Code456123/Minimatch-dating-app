import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ChatsList from '../components/chat/ChatsList';
import ComprehensiveChat from '../components/chat/ComprehensiveChat';

const Messages = () => {
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [selectedChatData, setSelectedChatData] = useState(null);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    // Check if there's a chat parameter in the URL
    const chatIdFromUrl = searchParams.get('chat');
    if (chatIdFromUrl) {
      console.log('Chat ID from URL:', chatIdFromUrl);
      setSelectedChatId(chatIdFromUrl);
      
      // Fetch chat data from backend instead of using sample data
      const fetchChatData = async () => {
        try {
          const token = localStorage.getItem('token');
          const response = await fetch(`http://localhost:5000/api/chats/${chatIdFromUrl}`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            const chat = data.chat;
            
            // Find the other participant (not the current user)
            const currentUserId = localStorage.getItem('userId') || 
                                JSON.parse(localStorage.getItem('user'))?.id;
            const otherParticipant = chat.participants.find(p => p._id !== currentUserId);
            
            setSelectedChatData({
              id: chatIdFromUrl,
              name: otherParticipant?.name || 'Unknown User',
              avatar: otherParticipant?.profilePicture 
                ? `http://localhost:5000${otherParticipant.profilePicture}` 
                : null
            });
            console.log('Chat data loaded:', otherParticipant?.name);
          } else {
            console.error('Failed to fetch chat data');
            // Fallback to default data
            setSelectedChatData({
              id: chatIdFromUrl,
              name: 'New Match',
              avatar: null
            });
          }
        } catch (error) {
          console.error('Error fetching chat data:', error);
          // Fallback to default data
          setSelectedChatData({
            id: chatIdFromUrl,
            name: 'New Match',
            avatar: null
          });
        }
      };
      
      fetchChatData();
    }
  }, [searchParams]);

  const handleChatSelect = (chatId, chatData = null) => {
    setSelectedChatId(chatId);
    
    // If chat data is provided, use it; otherwise we'll fetch it
    if (chatData) {
      setSelectedChatData(chatData);
    } else {
      // Set temporary data that will be updated when chat loads
      setSelectedChatData({
        id: chatId,
        name: 'Loading...',
        avatar: null
      });
    }
  };

  const handleBackToList = () => {
    setSelectedChatId(null);
    setSelectedChatData(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4 h-screen">
          {/* Chat List - Always visible on desktop, conditionally on mobile */}
          <div className={`lg:col-span-1 border-r border-gray-200 bg-white ${selectedChatId ? 'hidden lg:block' : 'block'}`}>
            <ChatsList onChatSelect={handleChatSelect} />
          </div>
          
          {/* Chat Area */}
          <div className={`lg:col-span-3 ${selectedChatId ? 'block' : 'hidden lg:block'}`}>
            {selectedChatId && selectedChatData ? (
              <div className="h-full flex flex-col">
                {/* Mobile back button */}
                <div className="lg:hidden bg-white border-b p-4">
                  <button
                    onClick={handleBackToList}
                    className="flex items-center text-blue-500 hover:text-blue-600"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back to chats
                  </button>
                </div>
                
                <div className="flex-1">
                  <ComprehensiveChat
                    matchData={{
                      chatId: selectedChatData.id,
                      _id: selectedChatData.id,
                      user: {
                        _id: selectedChatData.id, // This will be corrected when chat loads
                        name: selectedChatData.name,
                        profilePicture: selectedChatData.avatar
                      }
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center bg-gray-50">
                <div className="text-center">
                  <div className="text-6xl mb-4">💬</div>
                  <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                    Select a chat to start messaging
                  </h2>
                  <p className="text-gray-600">
                    Choose from your existing conversations or start a new one
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messages;
