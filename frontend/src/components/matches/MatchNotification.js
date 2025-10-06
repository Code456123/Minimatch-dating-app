import React, { useState, useEffect } from 'react';
import './MatchNotification.css';

const MatchNotification = ({ match, onClose, onOpenChat }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (match) {
      setIsVisible(true);
    }
  }, [match]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  const handleOpenChat = async () => {
    let chatIdToUse = match.chatId;
    
    console.log('Opening chat with ID:', chatIdToUse);
    
    // If no chatId provided, try to find the latest chat
    if (!chatIdToUse) {
      console.log('No chatId provided, trying to find existing chats...');
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/chats', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          console.log('Available chats:', data.chats);
          
          // Use the most recent chat (first in the sorted list)
          if (data.chats && data.chats.length > 0) {
            chatIdToUse = data.chats[0]._id;
            console.log('Using most recent chat ID:', chatIdToUse);
          }
        }
      } catch (error) {
        console.error('Error fetching chats:', error);
      }
    }
    
    if (onOpenChat && chatIdToUse) {
      console.log('Navigating to chat:', chatIdToUse);
      onOpenChat(chatIdToUse);
    } else {
      console.log('No chat ID available, navigating to messages page');
      // Still navigate to messages page
      if (onOpenChat) {
        onOpenChat(null);
      }
    }
    handleClose();
  };

  const handleKeepSwiping = () => {
    handleClose();
  };

  if (!match) return null;

  return (
    <div className={`match-notification-overlay ${isVisible ? 'visible' : ''}`}>
      <div className={`match-notification ${isVisible ? 'animate-in' : ''}`}>
        <div className="match-header">
          <h2>It's a Match! 💕</h2>
          <button className="close-btn" onClick={handleClose}>×</button>
        </div>
        
        <div className="match-content">
          <div className="match-photos">
            <div className="user-photo">
              <img 
                src={match.userPhoto || 'http://localhost:5000/api/placeholder/150/150'} 
                alt="You" 
              />
            </div>
            <div className="heart-icon">❤️</div>
            <div className="match-photo">
              <img 
                src={match.matchPhoto || 'http://localhost:5000/api/placeholder/150/150'} 
                alt={match.name || 'Match'} 
              />
            </div>
          </div>
          
          <div className="match-message">
            <p>You and <strong>{match.name}</strong> liked each other!</p>
            <p>Start a conversation now or keep swiping.</p>
          </div>
        </div>
        
        <div className="match-actions">
          <button 
            className="btn-secondary" 
            onClick={handleKeepSwiping}
          >
            Keep Swiping
          </button>
          <button 
            className="btn-primary" 
            onClick={handleOpenChat}
          >
            Send Message
          </button>
        </div>
      </div>
    </div>
  );
};

export default MatchNotification;
