import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import './ChatsList.css';

const ChatsList = ({ onChatSelect }) => {
  const [chats, setChats] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchChats();
  }, []);

  const fetchChats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/chats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setChats(data.chats || []);
      }
    } catch (error) {
      console.error('Error fetching chats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getOtherUser = (chat) => {
    return chat.participants.find(p => p._id !== user.id);
  };

  const getLastMessage = (chat) => {
    if (!chat.messages || chat.messages.length === 0) {
      return 'No messages yet...';
    }
    
    const lastMessage = chat.messages[chat.messages.length - 1];
    const isFromCurrentUser = lastMessage.sender === user.id || lastMessage.sender._id === user.id;
    const prefix = isFromCurrentUser ? 'You: ' : '';
    
    return `${prefix}${lastMessage.message}`;
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMs = now - date;
    const diffInHours = diffInMs / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 168) { // 7 days
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  if (isLoading) {
    return (
      <div className="chats-loading">
        <div className="spinner"></div>
        <p>Loading conversations...</p>
      </div>
    );
  }

  if (chats.length === 0) {
    return (
      <div className="no-chats">
        <div className="no-chats-icon">💬</div>
        <h3>No conversations yet</h3>
        <p>Start matching with people to begin chatting!</p>
      </div>
    );
  }

  return (
    <div className="chats-list">
      <div className="chats-header">
        <h2>Messages</h2>
        <span className="chats-count">{chats.length}</span>
      </div>
      
      <div className="chats-container">
        {chats.map(chat => {
          const otherUser = getOtherUser(chat);
          const lastMessage = getLastMessage(chat);
          const lastMessageTime = chat.messages && chat.messages.length > 0 
            ? chat.messages[chat.messages.length - 1].timestamp 
            : chat.lastMessage;

          return (
            <div 
              key={chat._id} 
              className="chat-item"
              onClick={() => {
                const otherUser = getOtherUser(chat);
                onChatSelect(chat._id, {
                  id: chat._id,
                  name: otherUser?.name || 'Unknown User',
                  avatar: otherUser?.profilePicture 
                    ? `http://localhost:5000${otherUser.profilePicture}` 
                    : null
                });
              }}
            >
              <div className="chat-avatar">
                <img 
                  src={otherUser?.profilePicture 
                    ? `http://localhost:5000${otherUser.profilePicture}` 
                    : 'http://localhost:5000/api/placeholder/60/60'
                  } 
                  alt={otherUser?.name} 
                />
              </div>
              
              <div className="chat-info">
                <div className="chat-name">{otherUser?.name}</div>
                <div className="chat-last-message">{lastMessage}</div>
              </div>
              
              <div className="chat-meta">
                <div className="chat-time">
                  {formatTime(lastMessageTime)}
                </div>
                {/* Add unread indicator if needed */}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ChatsList;
