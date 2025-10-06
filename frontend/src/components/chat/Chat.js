import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import io from 'socket.io-client';
import './Chat.css';

const Chat = ({ chatId, onBack }) => {
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!chatId) return;

    // Initialize socket connection
    socketRef.current = io('http://localhost:5000');
    
    // Join user's room
    socketRef.current.emit('join', user.id);

    // Listen for new messages
    socketRef.current.on('newMessage', (data) => {
      if (data.chatId === chatId) {
        setMessages(prev => [...prev, data.message]);
      }
    });

    // Listen for typing indicators
    socketRef.current.on('userTyping', ({ userId, isTyping }) => {
      if (userId !== user.id) {
        setOtherUserTyping(isTyping);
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
  }, [chatId, user.id]);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    const timer = setTimeout(() => {
      scrollToBottom();
    }, 100);
    
    return () => clearTimeout(timer);
  }, [messages]);

  const fetchChat = async () => {
    try {
      console.log('Fetching chat with ID:', chatId);
      const token = localStorage.getItem('token');
      
      // First try to get the specific chat
      const response = await fetch(`http://localhost:5000/api/chats/${chatId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('Chat fetch response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Chat data received:', data);
        setChat(data.chat);
        setMessages(data.chat.messages || []);
      } else {
        const errorData = await response.json();
        console.error('Error fetching chat:', errorData);
        
        // If chat not found, try to fetch messages separately
        if (response.status === 404) {
          console.log('Chat not found, trying messages endpoint...');
          const messagesResponse = await fetch(`http://localhost:5000/api/chats/${chatId}/messages`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          
          if (messagesResponse.ok) {
            const messagesData = await messagesResponse.json();
            console.log('Messages data:', messagesData);
            setMessages(messagesData.messages || []);
            
            // Try to get chat info from chats list
            const chatsResponse = await fetch('http://localhost:5000/api/chats', {
              headers: {
                'Authorization': `Bearer ${token}`
              }
            });
            
            if (chatsResponse.ok) {
              const chatsData = await chatsResponse.json();
              const currentChat = chatsData.chats.find(c => c._id === chatId);
              if (currentChat) {
                setChat(currentChat);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Error fetching chat:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    if (e && e.preventDefault) {
      e.preventDefault();
    }
    
    console.log('🚀 Send button clicked!', { 
      newMessage, 
      isSending, 
      chatId, 
      userId: user?.id,
      messageLength: newMessage.trim().length 
    });
    
    // Validate empty message
    if (!newMessage.trim()) {
      console.log('❌ Empty message, not sending');
      return;
    }
    
    if (isSending) {
      console.log('⏳ Already sending, please wait...');
      return;
    }

    if (!chatId) {
      console.log('❌ No chat ID provided');
      alert('Error: No chat ID provided');
      return;
    }

    if (!user?.id) {
      console.log('❌ No user ID available');
      alert('Error: User not authenticated');
      return;
    }

    setIsSending(true);
    const messageText = newMessage.trim();
    console.log('✅ Processing message:', messageText);
    
    setNewMessage(''); // Clear input immediately

    // Create optimistic message for immediate display
    const optimisticMessage = {
      _id: `temp-${Date.now()}`,
      sender: user.id,
      message: messageText,
      timestamp: new Date().toISOString(),
      isOptimistic: true
    };

    // Add message immediately to UI
    setMessages(prev => {
      console.log('📝 Adding optimistic message to UI');
      return [...prev, optimisticMessage];
    });
    
    // Scroll to bottom immediately
    setTimeout(() => scrollToBottom(), 100);

    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        throw new Error('No authentication token found');
      }
      
      console.log('🌐 Sending message to backend:', {
        url: `http://localhost:5000/api/chats/${chatId}/message`,
        message: messageText,
        chatId,
        token: token ? 'Present' : 'Missing'
      });
      
      const response = await fetch(`http://localhost:5000/api/chats/${chatId}/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: messageText })
      });

      console.log('📡 Message send response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Message sent successfully:', data);
        
        // Replace optimistic message with real message
        setMessages(prev => 
          prev.map(msg => 
            msg.isOptimistic && msg.message === messageText 
              ? { ...data.message, isOptimistic: false }
              : msg
          )
        );
      } else {
        const errorData = await response.text();
        console.error('❌ Error sending message - Status:', response.status, 'Response:', errorData);
        
        // Remove optimistic message and restore input
        setMessages(prev => prev.filter(msg => !msg.isOptimistic));
        setNewMessage(messageText);
        
        // Show user-friendly error
        alert(`Failed to send message: ${response.status} - Please try again`);
      }
    } catch (error) {
      console.error('🔥 Network error sending message:', error);
      
      // Remove optimistic message and restore input
      setMessages(prev => prev.filter(msg => !msg.isOptimistic));
      setNewMessage(messageText);
      
      // Show user-friendly error
      alert(`Network error: ${error.message} - Please check your connection and try again`);
    } finally {
      setIsSending(false);
      console.log('🏁 Message sending completed');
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

  const otherUser = chat?.participants?.find(p => p._id !== user.id);

  if (isLoading) {
    return (
      <div className="chat-loading">
        <div className="spinner"></div>
        <p>Loading chat...</p>
      </div>
    );
  }

  if (!chat) {
    return (
      <div className="chat-error">
        <p>Chat not found</p>
        <button onClick={onBack} className="btn-back">Go Back</button>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <button onClick={onBack} className="btn-back">
          ← Back
        </button>
        <div className="chat-user-info">
          <img 
            src={otherUser?.profilePicture && otherUser.profilePicture !== 'null' && otherUser.profilePicture !== null
              ? (otherUser.profilePicture.startsWith('http') 
                  ? otherUser.profilePicture 
                  : `http://localhost:5000${otherUser.profilePicture}`
                )
              : `http://localhost:5000/api/avatar/${(otherUser?.name || 'User').substring(0, 2)}/40/40`
            } 
            alt={otherUser?.name} 
            className="user-avatar"
            onError={(e) => {
              e.target.src = `http://localhost:5000/api/avatar/${(otherUser?.name || 'User').substring(0, 2)}/40/40`;
            }}
          />
          <span className="user-name">{otherUser?.name}</span>
        </div>
        <div></div>
      </div>

      <div className="chat-messages">
        {messages.map((message, index) => (
          <div 
            key={message._id || index} 
            className={`message ${message.sender === user.id ? 'sent' : 'received'} ${message.isOptimistic ? 'sending' : 'message-slide-in'}`}
            style={{
              animationDelay: `${index * 0.1}s`
            }}
          >
            <div className="message-avatar">
              <img 
                src={message.sender === user.id 
                  ? (user.profilePicture && user.profilePicture !== 'null' && user.profilePicture !== null
                      ? (user.profilePicture.startsWith('http') 
                          ? user.profilePicture 
                          : `http://localhost:5000${user.profilePicture}`
                        )
                      : `http://localhost:5000/api/avatar/${(user.name || 'User').substring(0, 2)}/32/32`
                    )
                  : (otherUser?.profilePicture && otherUser.profilePicture !== 'null' && otherUser.profilePicture !== null
                      ? (otherUser.profilePicture.startsWith('http') 
                          ? otherUser.profilePicture 
                          : `http://localhost:5000${otherUser.profilePicture}`
                        )
                      : `http://localhost:5000/api/avatar/${(otherUser?.name || 'User').substring(0, 2)}/32/32`
                    )
                } 
                alt={message.sender === user.id ? user.name : otherUser?.name} 
                className="message-user-avatar"
                onError={(e) => {
                  const userName = message.sender === user.id ? user.name : otherUser?.name;
                  e.target.src = `http://localhost:5000/api/avatar/${(userName || 'User').substring(0, 2)}/32/32`;
                }}
              />
            </div>
            <div className="message-bubble">
              <div className={`message-content ${message.isOptimistic ? 'optimistic' : ''}`}>
                {message.message}
                {message.isOptimistic && (
                  <span className="sending-indicator">
                    <i className="fas fa-clock animate-spin text-xs ml-2 opacity-60"></i>
                  </span>
                )}
              </div>
              <div className="message-time">
                {new Date(message.timestamp).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </div>
            </div>
          </div>
        ))}
        
        {otherUserTyping && (
          <div className="typing-indicator">
            <div className="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <span className="typing-text">{otherUser?.name} is typing...</span>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="chat-input-form">
        <div className="chat-input-container">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => {
              console.log('Input changed:', e.target.value);
              handleTyping(e.target.value);
            }}
            placeholder="Type your message... 💬"
            className="chat-input"
            disabled={isSending}
            maxLength={500}
            onKeyPress={(e) => {
              console.log('Key pressed:', e.key);
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                console.log('Enter pressed, sending message');
                handleSendMessage(e);
              }
            }}
          />
          <div className="input-actions">
            <button 
              type="button"
              className="emoji-button"
              onClick={() => {
                console.log('Emoji button clicked');
                setNewMessage(prev => prev + '❤️');
              }}
            >
              😊
            </button>
            <button 
              type="button" 
              className={`send-button ${!newMessage.trim() || isSending ? 'disabled' : 'active'}`}
              disabled={!newMessage.trim() || isSending}
              onClick={(e) => {
                console.log('Send button clicked directly - calling handleSendMessage');
                e.preventDefault();
                handleSendMessage(e);
              }}
            >
              {isSending ? (
                <i className="fas fa-circle-notch animate-spin"></i>
              ) : (
                <i className="fas fa-paper-plane"></i>
              )}
            </button>
          </div>
        </div>
        {newMessage.trim() && (
          <div className="message-preview">
            <span className="character-count">{newMessage.length}/500</span>
          </div>
        )}
        
        {/* Debug section - remove later */}
        <div className="debug-info" style={{ 
          fontSize: '10px', 
          color: '#666', 
          padding: '5px',
          background: '#f5f5f5',
          margin: '5px 0'
        }}>
          Debug: Message="{newMessage}" | Length={newMessage.length} | Sending={isSending ? 'Yes' : 'No'} | ChatID={chatId} | User={user?.name}
          <br />
          Token: {localStorage.getItem('token') ? 'Present' : 'Missing'}
          <button 
            type="button"
            onClick={() => {
              console.log('Direct test send');
              setNewMessage('Test message ' + new Date().getTime());
              setTimeout(() => {
                const fakeEvent = { preventDefault: () => {} };
                handleSendMessage(fakeEvent);
              }, 100);
            }}
            style={{ marginLeft: '10px', fontSize: '10px', padding: '2px 5px' }}
          >
            Test Send
          </button>
          <button 
            type="button"
            onClick={() => {
              console.log('Testing API connection...');
              fetch(`http://localhost:5000/api/chats/${chatId}`, {
                headers: {
                  'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
              })
              .then(res => res.json())
              .then(data => console.log('API Test Result:', data))
              .catch(err => console.error('API Test Error:', err));
            }}
            style={{ marginLeft: '5px', fontSize: '10px', padding: '2px 5px' }}
          >
            Test API
          </button>
        </div>
      </form>
    </div>
  );
};

export default Chat;
