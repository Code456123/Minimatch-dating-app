import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import io from 'socket.io-client';
import EmojiPicker from 'emoji-picker-react';
import toast from 'react-hot-toast';

const ComprehensiveChat = ({ matchData }) => {
  const { user } = useAuth();
  const token = localStorage.getItem('token');
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadingError, setLoadingError] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [onlineStatus, setOnlineStatus] = useState({});
  
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const matchId = matchData?.chatId || matchData?._id;
  const otherUser = matchData?.user || matchData?.users?.find(u => u._id !== user?.id);

  // Debug logging
  useEffect(() => {
    console.log('🔍 ComprehensiveChat Debug:');
    console.log('📦 matchData:', matchData);
    console.log('🆔 matchId:', matchId);
    console.log('👤 otherUser:', otherUser);
    console.log('🔑 user:', user);
    console.log('🎫 token:', token ? 'Present' : 'Missing');
  }, [matchData, matchId, otherUser, user, token]);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Socket.IO connection
  useEffect(() => {
    if (!token || !user?.id) return;

    socketRef.current = io('http://localhost:5000', {
      auth: { token }
    });

    socketRef.current.on('connect', () => {
      console.log('Connected to socket server');
      if (matchId) {
        socketRef.current.emit('join-chat', matchId);
      }
    });

    socketRef.current.on('newMessage', (message) => {
      console.log('Received new message:', message);
      setMessages(prev => [...prev, {
        id: message._id,
        senderId: message.sender._id || message.sender,
        text: message.message,
        timestamp: message.timestamp
      }]);
      setTimeout(() => scrollToBottom(), 100);
    });

    socketRef.current.on('typing', ({ userId, isTyping: userIsTyping }) => {
      if (userId !== user.id) {
        setOtherUserTyping(userIsTyping);
      }
    });

    socketRef.current.on('userOnline', ({ userId, isOnline }) => {
      setOnlineStatus(prev => ({ ...prev, [userId]: isOnline }));
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [token, user?.id, matchId]);

  // Fetch messages with improved error handling and loading states
  useEffect(() => {
    const fetchMessages = async () => {
      // Reset states when starting fetch
      setIsLoading(true);
      setLoadingError(null);
      setMessages([]); // Clear existing messages
      
      // Don't fetch if we don't have required data
      if (!token || !matchId) {
        console.log('💭 Skipping message fetch - missing token or matchId:', {
          hasToken: !!token,
          hasMatchId: !!matchId
        });
        setIsLoading(false);
        return;
      }

      console.log('📥 Fetching messages for chat:', matchId);

      try {
        const response = await fetch(`http://localhost:5000/api/chats/${matchId}/messages`, {
          method: 'GET',
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        console.log('📡 Messages API Response status:', response.status);

        if (response.ok) {
          const data = await response.json();
          console.log('✅ Messages loaded successfully:', data);
          
          // Transform messages to component format
          const transformedMessages = (data.messages || []).map(msg => ({
            id: msg._id,
            senderId: msg.sender._id || msg.sender,
            text: msg.message,
            timestamp: msg.timestamp
          }));

          setMessages(transformedMessages);
          setLoadingError(null);
          
          // Auto-scroll to bottom after messages are loaded
          setTimeout(() => scrollToBottom(), 100);
          
        } else {
          // Handle API errors (4xx, 5xx)
          const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
          const errorMessage = errorData.message || `Failed to load messages (${response.status})`;
          
          console.error('❌ API Error fetching messages:', {
            status: response.status,
            statusText: response.statusText,
            errorData
          });
          
          setLoadingError(errorMessage);
          toast.error('Failed to load messages');
        }
        
      } catch (error) {
        // Handle network errors, parsing errors, etc.
        console.error('🔥 Network/Parse Error fetching messages:', error);
        
        const errorMessage = error.name === 'TypeError' && error.message.includes('fetch')
          ? 'Network error - please check your connection'
          : 'Failed to load messages';
          
        setLoadingError(errorMessage);
        toast.error('Failed to load messages');
        
      } finally {
        // Always stop loading, regardless of success/failure
        setIsLoading(false);
      }
    };

    // Only fetch when we have a valid matchId and token
    if (matchId && token) {
      fetchMessages();
    } else {
      // If no matchId/token, stop loading immediately
      setIsLoading(false);
    }
    
  }, [token, matchId]); // Re-fetch when token or matchId changes

  // Typing indicator handler
  const handleTyping = () => {
    if (!isTyping) {
      setIsTyping(true);
      socketRef.current?.emit('typing', { 
        chatId: matchId, 
        userId: user.id, 
        isTyping: true 
      });
    }

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      socketRef.current?.emit('typing', { 
        chatId: matchId, 
        userId: user.id, 
        isTyping: false 
      });
    }, 1000);
  };

  // Send message function with complete error handling and optimistic updates
  const sendMessage = async (e) => {
    e.preventDefault();
    
    console.log('🚀 Send message triggered!');
    console.log('📝 Message text:', newMessage);
    console.log('🔑 Token:', token ? 'Present' : 'Missing');
    console.log('💬 Match ID:', matchId);
    console.log('👤 User ID:', user?.id);
    
    // Validation checks
    if (!newMessage.trim()) {
      console.log('❌ Empty message, aborting');
      return;
    }
    
    if (!token || !matchId || !user?.id) {
      console.log('❌ Validation failed:', {
        hasToken: !!token,
        hasMatchId: !!matchId,
        hasUserId: !!user?.id
      });
      toast.error('Missing required information. Please try refreshing the page.');
      return;
    }

    const messageText = newMessage.trim();
    
    // Create temporary message for optimistic update
    const tempMessageId = `temp-${Date.now()}-${Math.random()}`;
    const tempMessage = {
      id: tempMessageId,
      senderId: user.id,
      text: messageText,
      timestamp: new Date().toISOString(),
      isTemporary: true,
      status: 'sending'
    };

    console.log('⚡ Creating optimistic update:', tempMessage);

    // 1. Clear input immediately (as requested)
    setNewMessage('');
    setShowEmojiPicker(false);

    // 2. Add message to UI immediately (optimistic update)
    setMessages(prev => [...prev, tempMessage]);

    // Stop typing indicator
    if (isTyping) {
      setIsTyping(false);
      socketRef.current?.emit('typing', { 
        chatId: matchId, 
        userId: user.id, 
        isTyping: false 
      });
    }

    try {
      console.log('🌐 Sending API request to:', `http://localhost:5000/api/chats/${matchId}/message`);
      
      // 3. Send message to backend with proper API structure
      const response = await fetch(`http://localhost:5000/api/chats/${matchId}/message`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          message: messageText,
          chatId: matchId,
          senderId: user.id,
          timestamp: new Date().toISOString()
        })
      });

      console.log('📡 API Response status:', response.status);
      
      if (response.ok) {
        const responseData = await response.json();
        const savedMessage = responseData.message;
        
        console.log('✅ Message sent successfully:', savedMessage);
        
        // Replace temporary message with real message from server
        setMessages(prev => prev.map(msg => 
          msg.id === tempMessageId 
            ? {
                id: savedMessage._id,
                senderId: savedMessage.sender._id || savedMessage.sender,
                text: savedMessage.message,
                timestamp: savedMessage.timestamp,
                isTemporary: false,
                status: 'sent'
              }
            : msg
        ));
        
        // 5. Auto-scroll to bottom after successful send
        setTimeout(() => scrollToBottom(), 100);
        
      } else {
        const errorData = await response.json();
        console.error('❌ API Error:', errorData);
        
        // 4. Handle API failure - remove failed message and show error
        setMessages(prev => prev.filter(msg => msg.id !== tempMessageId));
        toast.error(errorData.message || 'Failed to send message. Please try again.');
        
        // Restore message in input for retry
        setNewMessage(messageText);
      }
    } catch (error) {
      console.error('🔥 Network Error:', error);
      
      // 4. Handle network failure - remove failed message and show error
      setMessages(prev => prev.filter(msg => msg.id !== tempMessageId));
      toast.error('Network error. Please check your connection and try again.');
      
      // Restore message in input for retry
      setNewMessage(messageText);
    }
  };

  // Handle send button click (separate handler for better debugging)
  const handleSendClick = (e) => {
    console.log('🖱️ Send button clicked!');
    console.log('📝 Current message:', newMessage);
    console.log('🆔 Current matchId:', matchId);
    console.log('👤 Current user:', user);
    sendMessage(e);
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      console.log('⌨️ Enter key pressed!');
      sendMessage(e);
    }
  };

  // Handle emoji selection
  const onEmojiClick = (emojiData) => {
    setNewMessage(prev => prev + emojiData.emoji);
    setShowEmojiPicker(false);
  };

  // Handle input change with typing indicator
  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    handleTyping();
  };

  // Close emoji picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Format timestamp
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  };

  // Format last seen
  const formatLastSeen = (lastSeenTime) => {
    if (!lastSeenTime) return '';
    const date = new Date(lastSeenTime);
    const now = new Date();
    const diffMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  // Loading state - show spinner while fetching messages
  if (isLoading) {
    return (
      <div className="flex flex-col h-full bg-white rounded-lg shadow-lg">
        {/* Chat Header (show even during loading) */}
        {otherUser && (
          <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-pink-50 to-purple-50 rounded-t-lg">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <img
                  src={otherUser.photos?.[0] || '/default-avatar.png'}
                  alt={otherUser.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md"
                />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-lg">{otherUser.name}</h3>
                <p className="text-sm text-gray-600">Loading messages...</p>
              </div>
            </div>
          </div>
        )}
        
        {/* Loading spinner */}
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg font-medium">Loading messages...</p>
            <p className="text-gray-500 text-sm mt-2">Please wait while we fetch your conversation</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state - show error message if loading failed
  if (loadingError) {
    return (
      <div className="flex flex-col h-full bg-white rounded-lg shadow-lg">
        {/* Chat Header (show even during error) */}
        {otherUser && (
          <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-pink-50 to-purple-50 rounded-t-lg">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <img
                  src={otherUser.photos?.[0] || '/default-avatar.png'}
                  alt={otherUser.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md"
                />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-lg">{otherUser.name}</h3>
                <p className="text-sm text-red-600">Failed to load messages</p>
              </div>
            </div>
          </div>
        )}
        
        {/* Error message */}
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load messages</h3>
            <p className="text-gray-600 mb-6">{loadingError}</p>
            <button
              onClick={() => {
                setLoadingError(null);
                setIsLoading(true);
                // Trigger re-fetch by changing a dependency
                setTimeout(() => {
                  const fetchMessages = async () => {
                    if (!token || !matchId) return;
                    
                    try {
                      const response = await fetch(`http://localhost:5000/api/chats/${matchId}/messages`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                      });
                      
                      if (response.ok) {
                        const data = await response.json();
                        setMessages(data.messages.map(msg => ({
                          id: msg._id,
                          senderId: msg.sender._id || msg.sender,
                          text: msg.message,
                          timestamp: msg.timestamp
                        })));
                        setLoadingError(null);
                        setTimeout(() => scrollToBottom(), 100);
                      } else {
                        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
                        setLoadingError(errorData.message || 'Failed to load messages');
                      }
                    } catch (error) {
                      setLoadingError('Network error - please check your connection');
                    } finally {
                      setIsLoading(false);
                    }
                  };
                  fetchMessages();
                }, 100);
              }}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!matchData || !otherUser) {
    return (
      <div className="flex items-center justify-center h-96 text-gray-500">
        <div className="text-center">
          <p className="text-lg font-medium">No chat selected</p>
          <p className="text-sm">Select a match to start chatting</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-pink-50 to-purple-50 rounded-t-lg">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <img
              src={otherUser.photos?.[0] || '/default-avatar.png'}
              alt={otherUser.name}
              className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md"
            />
            {onlineStatus[otherUser._id] && (
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
            )}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-lg">{otherUser.name}</h3>
            <p className="text-sm text-gray-600">
              {onlineStatus[otherUser._id] ? 'Online' : `Last seen ${formatLastSeen(otherUser.lastSeen)}`}
            </p>
          </div>
        </div>
        

      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-lg font-medium">Start your conversation</p>
            <p className="text-sm">Send a message to break the ice!</p>
          </div>
        ) : (
          <>
            {messages.map((message) => {
              const isOwn = message.senderId === user.id;
              return (
                <div key={message.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                    isOwn 
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' 
                      : 'bg-white border shadow-sm text-gray-800'
                  } ${message.isTemporary ? 'opacity-75' : ''}`}>
                    <p className="text-sm leading-relaxed">{message.text}</p>
                    <div className={`flex items-center justify-between mt-1 ${isOwn ? 'text-blue-100' : 'text-gray-500'}`}>
                      <span className="text-xs">{formatTimestamp(message.timestamp)}</span>
                      {isOwn && (
                        <div className="flex items-center space-x-1">
                          {message.status === 'sending' && (
                            <div className="w-3 h-3 border border-blue-200 border-t-transparent rounded-full animate-spin"></div>
                          )}
                          {message.status === 'sent' && (
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            
            {/* Typing Indicator */}
            {otherUserTyping && (
              <div className="flex justify-start">
                <div className="bg-white border shadow-sm rounded-2xl px-4 py-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Area */}
      <div className="border-t bg-gray-50 p-4 rounded-b-lg">
        <form onSubmit={sendMessage} className="flex items-end space-x-2">
          <div className="flex-1 relative">
            {/* Emoji Picker */}
            {showEmojiPicker && (
              <div ref={emojiPickerRef} className="absolute bottom-full mb-2 z-10">
                <EmojiPicker
                  onEmojiClick={onEmojiClick}
                  width={300}
                  height={400}
                  theme="light"
                  searchDisabled={false}
                  skinTonesDisabled={false}
                  previewConfig={{ showPreview: false }}
                />
              </div>
            )}
            
            <div className="flex items-end bg-white border border-gray-300 rounded-full">
              {/* Emoji Button */}
              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="p-2 text-gray-500 hover:text-gray-700 focus:outline-none"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 100-2 1 1 0 000 2zm7-1a1 1 0 11-2 0 1 1 0 012 0zm-.464 5.535a1 1 0 10-1.415-1.414 3 3 0 01-4.242 0 1 1 0 00-1.415 1.414 5 5 0 007.072 0z" clipRule="evenodd" />
                </svg>
              </button>
              
              {/* Text Input */}
              <input
                type="text"
                value={newMessage}
                onChange={handleInputChange}
                onKeyPress={handleKeyPress}
                placeholder="Type a message..."
                className="flex-1 py-2 px-1 bg-transparent border-none outline-none resize-none"
                maxLength={1000}
              />
              

              
              {/* Send Button */}
              <button
                type="submit"
                onClick={handleSendClick}
                disabled={!newMessage.trim()}
                className={`p-2 rounded-full transition-colors ${
                  newMessage.trim()
                    ? 'text-blue-500 hover:text-blue-600'
                    : 'text-gray-400 cursor-not-allowed'
                }`}
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
              </button>
            </div>
          </div>
        </form>
        
        {/* Typing Indicator for Current User */}
        {isTyping && (
          <p className="text-xs text-gray-500 mt-1">Typing...</p>
        )}
      </div>


    </div>
  );
};

export default ComprehensiveChat;
