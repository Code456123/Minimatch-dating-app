import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import io from 'socket.io-client';
import toast, { Toaster } from 'react-hot-toast';
import './EnhancedChat.css';

const EnhancedChat = ({ chatId, onBack }) => {
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!chatId || !user) return;

    // Initialize socket connection
    socketRef.current = io('http://localhost:5000');
    
    // Join user's room
    socketRef.current.emit('join', user.id);

    // Listen for new messages
    socketRef.current.on('newMessage', (data) => {
      if (data.chatId === chatId) {
        const isFromCurrentUser = data.message.sender === user.id || data.message.sender._id === user.id;
        
        setMessages(prev => [...prev, data.message]);
        
        // Show notification for incoming messages (not from current user)
        if (!isFromCurrentUser) {
          const otherUser = chat?.participants?.find(p => p._id !== user.id);
          toast.success(
            `${otherUser?.name || 'Someone'}: ${data.message.message.substring(0, 50)}${data.message.message.length > 50 ? '...' : ''}`,
            {
              duration: 4000,
              position: 'top-right',
              style: {
                background: '#10b981',
                color: 'white',
                borderRadius: '12px',
                padding: '12px 16px',
                fontSize: '14px',
                maxWidth: '320px',
              },
              icon: '💬',
            }
          );
        }
      }
    });

    // Listen for typing indicators
    socketRef.current.on('userTyping', ({ userId, isTyping: typing }) => {
      if (userId !== user.id) {
        setOtherUserTyping(typing);
      }
    });

    // Listen for user online status
    socketRef.current.on('userOnline', ({ userId, isOnline: online }) => {
      const otherUser = chat?.participants?.find(p => p._id !== user.id);
      if (userId === otherUser?._id) {
        setIsOnline(online);
      }
    });

    // Fetch chat data
    fetchChat();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [chatId, user, chat?.participants]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchChat = async () => {
    if (!chatId) return;
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/chats/${chatId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setChat(data.chat);
        setMessages(data.chat.messages || []);
      } else {
        toast.error('Failed to load chat', {
          position: 'top-center',
          style: {
            background: '#ef4444',
            color: 'white',
            borderRadius: '12px',
          },
        });
      }
    } catch (error) {
      console.error('Error fetching chat:', error);
      toast.error('Network error occurred', {
        position: 'top-center',
        style: {
          background: '#ef4444',
          color: 'white',
          borderRadius: '12px',
        },
      });
    } finally {
      setIsLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim() || isSending) return;

    setIsSending(true);
    const messageText = newMessage.trim();
    setNewMessage('');

    // Optimistically add message to UI
    const optimisticMessage = {
      _id: Date.now(),
      sender: user.id,
      message: messageText,
      timestamp: new Date().toISOString(),
      isRead: false,
      isOptimistic: true
    };
    setMessages(prev => [...prev, optimisticMessage]);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/chats/${chatId}/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: messageText })
      });

      if (response.ok) {
        const data = await response.json();
        
        // Remove optimistic message and add real message
        setMessages(prev => {
          const filtered = prev.filter(msg => !msg.isOptimistic || msg.message !== messageText);
          return [...filtered, data.message];
        });
        
        toast.success('Message sent!', {
          duration: 2000,
          position: 'bottom-center',
          style: {
            background: '#10b981',
            color: 'white',
            borderRadius: '8px',
            fontSize: '12px',
            padding: '8px 12px',
          },
        });
      } else {
        // Remove optimistic message on error
        setMessages(prev => prev.filter(msg => !msg.isOptimistic));
        setNewMessage(messageText);
        toast.error('Failed to send message', {
          position: 'top-center',
          style: {
            background: '#ef4444',
            color: 'white',
            borderRadius: '12px',
          },
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => prev.filter(msg => !msg.isOptimistic));
      setNewMessage(messageText);
      toast.error('Network error', {
        position: 'top-center',
        style: {
          background: '#ef4444',
          color: 'white',
          borderRadius: '12px',
        },
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleTyping = (value) => {
    setNewMessage(value);

    if (!isTyping) {
      setIsTyping(true);
      socketRef.current?.emit('typing', { 
        chatId, 
        userId: user.id, 
        isTyping: true 
      });
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      socketRef.current?.emit('typing', { 
        chatId, 
        userId: user.id, 
        isTyping: false 
      });
    }, 1000);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString([], { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  const shouldShowDateDivider = (currentIndex) => {
    if (currentIndex === 0) return true;
    
    const currentDate = new Date(messages[currentIndex].timestamp).toDateString();
    const previousDate = new Date(messages[currentIndex - 1].timestamp).toDateString();
    
    return currentDate !== previousDate;
  };

  const otherUser = chat?.participants?.find(p => p._id !== user.id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading chat...</p>
        </div>
      </div>
    );
  }

  if (!chat) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="bg-white rounded-lg p-8 shadow-lg">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Chat not found</h3>
            <p className="text-gray-600 mb-4">This conversation doesn't exist or you don't have access to it.</p>
            <button 
              onClick={onBack}
              className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Toaster />
      
      {/* Chat Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center space-x-3 shadow-sm">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        
        <div className="flex items-center space-x-3 flex-1">
          <div className="relative">
            <img 
              src={otherUser?.profilePicture 
                ? `http://localhost:5000${otherUser.profilePicture}` 
                : 'http://localhost:5000/api/placeholder/40/40'
              } 
              alt={otherUser?.name} 
              className="w-10 h-10 rounded-full object-cover"
            />
            {isOnline && (
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
            )}
          </div>
          
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">{otherUser?.name}</h3>
            {otherUserTyping ? (
              <p className="text-sm text-green-600">typing...</p>
            ) : (
              <p className="text-sm text-gray-500">
                {isOnline ? 'online' : 'offline'}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {messages.map((message, index) => {
          const isFromCurrentUser = message.sender === user.id || message.sender._id === user.id;
          const showDate = shouldShowDateDivider(index);
          
          return (
            <div key={message._id || index}>
              {showDate && (
                <div className="flex justify-center my-4">
                  <span className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
                    {formatDate(message.timestamp)}
                  </span>
                </div>
              )}
              
              <div className={`flex ${isFromCurrentUser ? 'justify-end' : 'justify-start'} mb-1`}>
                <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl relative group ${
                  isFromCurrentUser 
                    ? 'bg-pink-500 text-white rounded-br-md' 
                    : 'bg-white text-gray-800 border border-gray-200 rounded-bl-md shadow-sm'
                } ${message.isOptimistic ? 'opacity-70' : ''}`}>
                  <p className="text-sm break-words">{message.message}</p>
                  <div className={`text-xs mt-1 flex items-center justify-end space-x-1 ${
                    isFromCurrentUser ? 'text-pink-100' : 'text-gray-500'
                  }`}>
                    <span>{formatTime(message.timestamp)}</span>
                    {isFromCurrentUser && (
                      <div className="flex">
                        {message.isOptimistic ? (
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        ) : message.isRead ? (
                          <div className="flex">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            <svg className="w-3 h-3 -ml-1" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        ) : (
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        
        {otherUserTyping && (
          <div className="flex justify-start mb-4">
            <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-3">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
          <button
            type="button"
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </button>
          
          <div className="flex-1 relative">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => handleTyping(e.target.value)}
              placeholder="Type a message..."
              className="w-full px-4 py-3 bg-gray-100 border-none rounded-full focus:outline-none focus:ring-2 focus:ring-pink-500 focus:bg-white transition-colors"
              disabled={isSending}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-gray-500 hover:text-gray-700 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8m-6 4h6m2-8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2z" />
              </svg>
            </button>
          </div>
          
          <button
            type="submit"
            disabled={!newMessage.trim() || isSending}
            className={`p-3 rounded-full transition-all duration-200 ${
              newMessage.trim() && !isSending
                ? 'bg-pink-500 hover:bg-pink-600 text-white hover:scale-105'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isSending ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EnhancedChat;
