import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import io from 'socket.io-client';
import './ChatInput.css';

const ChatInput = ({ chatId, onMessageSent, onNewMessage }) => {
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const socketRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Initialize Socket.IO connection
  useEffect(() => {
    if (!chatId || !user?.id) return;

    console.log('🔗 Connecting to Socket.IO for chat:', chatId);
    socketRef.current = io('http://localhost:5000');

    socketRef.current.on('connect', () => {
      console.log('✅ Socket connected:', socketRef.current.id);
      // Join the user's room for receiving messages
      socketRef.current.emit('join', user.id);
    });

    // Listen for new messages
    socketRef.current.on('newMessage', (messageData) => {
      console.log('📨 Received new message:', messageData);
      if (messageData.chatId === chatId && onNewMessage) {
        onNewMessage(messageData.message);
      }
    });

    // Listen for typing indicators
    socketRef.current.on('userTyping', ({ userId, isTyping: userIsTyping }) => {
      if (userId !== user.id) {
        setIsTyping(userIsTyping);
        console.log('👀 Other user typing:', userIsTyping);
      }
    });

    socketRef.current.on('disconnect', () => {
      console.log('❌ Socket disconnected');
    });

    socketRef.current.on('connect_error', (error) => {
      console.error('🚫 Socket connection error:', error);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        console.log('🔌 Socket disconnected on cleanup');
      }
    };
  }, [chatId, user?.id, onNewMessage]);

  // Handle typing indicators
  const handleTyping = (isTyping) => {
    if (socketRef.current && chatId) {
      socketRef.current.emit('typing', {
        chatId,
        userId: user.id,
        isTyping
      });
    }
  };

  // Handle input change with typing indicators
  const handleInputChange = (e) => {
    const value = e.target.value;
    setMessage(value);

    // Send typing indicator
    if (value.trim() && !isTyping) {
      handleTyping(true);
    } else if (!value.trim() && isTyping) {
      handleTyping(false);
    }

    // Clear typing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      handleTyping(false);
    }, 1000);
  };

  // Send message function
  const sendMessage = async () => {
    const trimmedMessage = message.trim();
    
    if (!trimmedMessage || isSending || !chatId) {
      console.log('❌ Cannot send message:', { 
        empty: !trimmedMessage, 
        sending: isSending, 
        noChatId: !chatId 
      });
      return;
    }

    console.log('📤 Sending message:', trimmedMessage);
    setIsSending(true);
    
    // Stop typing indicator
    handleTyping(false);

    // Create temporary message for immediate UI update
    const tempMessage = {
      _id: Date.now(),
      sender: { _id: user.id, name: user.name },
      message: trimmedMessage,
      timestamp: new Date().toISOString(),
      isTemporary: true
    };

    // Add message immediately to UI (optimistic update)
    if (onMessageSent) {
      onMessageSent(tempMessage);
    }

    // Clear input immediately
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      
      // Send to backend API
      const response = await fetch(`http://localhost:5000/api/chats/${chatId}/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          message: trimmedMessage,
          chatId: chatId
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Message sent successfully:', data);
        
        // Update the temporary message with the real one
        if (onMessageSent) {
          onMessageSent({ ...data.message, isTemporary: false, replaceId: tempMessage._id });
        }

        // Emit via Socket.IO for real-time delivery
        if (socketRef.current) {
          socketRef.current.emit('newMessage', {
            chatId: chatId,
            message: data.message
          });
        }
      } else {
        console.error('❌ Failed to send message:', response.status);
        // Mark message as failed
        if (onMessageSent) {
          onMessageSent({ ...tempMessage, isFailed: true, isTemporary: false });
        }
      }
    } catch (error) {
      console.error('❌ Error sending message:', error);
      // Mark message as failed
      if (onMessageSent) {
        onMessageSent({ ...tempMessage, isFailed: true, isTemporary: false });
      }
    } finally {
      setIsSending(false);
    }
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Check if message is valid
  const isValidMessage = message.trim().length > 0 && message.trim().length <= 1000;

  return (
    <div className="chat-input-container">
      {isTyping && (
        <div className="typing-indicator">
          <div className="typing-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <span className="typing-text">Someone is typing...</span>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="chat-input-form">
        <div className="input-wrapper">
          <input
            type="text"
            value={message}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="message-input"
            disabled={isSending}
            maxLength={1000}
            autoComplete="off"
          />
          
          <button
            type="submit"
            disabled={!isValidMessage || isSending}
            className={`send-button ${isValidMessage && !isSending ? 'enabled' : 'disabled'}`}
            title={
              !message.trim() ? "Type a message first" :
              message.length > 1000 ? "Message too long" :
              isSending ? "Sending..." : "Send message"
            }
          >
            {isSending ? (
              <div className="loading-spinner">⏳</div>
            ) : (
              <svg className="send-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </button>
        </div>
        
        {message.length > 900 && (
          <div className="character-count">
            <span className={message.length > 1000 ? 'over-limit' : ''}>
              {message.length}/1000
            </span>
          </div>
        )}
      </form>
    </div>
  );
};

export default ChatInput;
