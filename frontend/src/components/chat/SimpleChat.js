import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import io from 'socket.io-client';

const SimpleChat = ({ chatId, onBack }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [chat, setChat] = useState(null);
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);
  const { user } = useAuth();

  useEffect(() => {
    // Get user ID from multiple sources for reliability
    const userId = user?.id || user?._id || localStorage.getItem('userId') || 
                   JSON.parse(localStorage.getItem('user') || '{}')?.id ||
                   JSON.parse(localStorage.getItem('user') || '{}')?._id;
    
    console.log('🔍 SimpleChat useEffect - chatId:', chatId, 'user:', user, 'userId:', userId);
    
    if (!chatId || !userId) {
      console.log('❌ Missing chatId or userId');
      setIsLoading(false);
      setError('Missing chat ID or user ID');
      return;
    }

    // Initialize socket
    socketRef.current = io('http://localhost:5000');
    
    socketRef.current.on('connect', () => {
      console.log('✅ Socket connected');
      socketRef.current.emit('join', userId);
    });

    socketRef.current.on('newMessage', (data) => {
      console.log('📨 New message received:', data);
      if (data.chatId === chatId) {
        setMessages(prev => [...prev, data.message]);
        scrollToBottom();
      }
    });

    // Load chat and messages
    const loadChatData = async () => {
      try {
        console.log('🔍 Loading chat data for chatId:', chatId);
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/chats/${chatId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('📡 Chat response status:', response.status);
        if (response.ok) {
          const data = await response.json();
          console.log('✅ Chat data loaded:', data);
          setChat(data.chat);
        } else {
          console.error('❌ Chat response not ok:', response.status);
          setError('Failed to load chat');
        }
      } catch (error) {
        console.error('❌ Error loading chat:', error);
        setError('Failed to load chat');
      }
    };

    const loadMessagesData = async () => {
      try {
        console.log('🔍 Loading messages for chatId:', chatId);
        setIsLoading(true);
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/chats/${chatId}/messages`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('📡 Messages response status:', response.status);
        if (response.ok) {
          const data = await response.json();
          console.log('✅ Messages loaded:', data.messages?.length || 0, 'messages');
          setMessages(data.messages || []);
          scrollToBottom();
        } else {
          console.error('❌ Messages response not ok:', response.status);
          setError('Failed to load messages');
        }
      } catch (error) {
        console.error('❌ Error loading messages:', error);
        setError('Failed to load messages');
      } finally {
        console.log('✅ Setting isLoading to false');
        setIsLoading(false);
      }
    };

    loadChatData();
    loadMessagesData();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatId, user?.id, user?._id]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const sendMessage = async () => {
    const messageText = newMessage.trim();
    
    if (!messageText) {
      alert('Please type a message!');
      return;
    }

    const currentUserId = user?.id || user?._id || localStorage.getItem('userId') || 
                         JSON.parse(localStorage.getItem('user') || '{}')?.id ||
                         JSON.parse(localStorage.getItem('user') || '{}')?._id;

    console.log('🚀 SENDING MESSAGE:', messageText);
    console.log('📍 Chat ID:', chatId);
    console.log('👤 User ID:', currentUserId);

    // Clear input immediately
    setNewMessage('');

    // Add message to UI immediately
    const tempMessage = {
      _id: 'temp-' + Date.now(),
      sender: { _id: currentUserId, name: user?.name || 'You' },
      message: messageText,
      timestamp: new Date().toISOString(),
      isTemp: true
    };
    setMessages(prev => [...prev, tempMessage]);
    scrollToBottom();

    try {
      const token = localStorage.getItem('token');
      
      console.log('📤 Making API call to:', `http://localhost:5000/api/chats/${chatId}/message`);
      
      const response = await fetch(`http://localhost:5000/api/chats/${chatId}/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: messageText })
      });

      console.log('📨 Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Message sent successfully:', data);
        
        // Replace temp message with real one
        setMessages(prev => prev.map(msg => 
          msg._id === tempMessage._id ? data.message : msg
        ));
      } else {
        const errorData = await response.json();
        console.error('❌ API Error:', errorData);
        alert('Failed to send message: ' + (errorData.message || 'Unknown error'));
        
        // Remove failed message
        setMessages(prev => prev.filter(msg => msg._id !== tempMessage._id));
        setNewMessage(messageText); // Restore message to input
      }
    } catch (error) {
      console.error('❌ Network Error:', error);
      alert('Network error. Check your connection!');
      
      // Remove failed message and restore input
      setMessages(prev => prev.filter(msg => msg._id !== tempMessage._id));
      setNewMessage(messageText);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const currentUserId = user?.id || user?._id || localStorage.getItem('userId') || 
                       JSON.parse(localStorage.getItem('user') || '{}')?.id ||
                       JSON.parse(localStorage.getItem('user') || '{}')?._id;
  
  const otherUser = chat?.participants?.find(p => p._id !== currentUserId);

  if (isLoading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h3>Loading chat...</h3>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h3>Error: {error}</h3>
        <button onClick={onBack}>Go Back</button>
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ 
        padding: '15px 20px', 
        borderBottom: '1px solid #ddd', 
        display: 'flex', 
        alignItems: 'center',
        background: 'white'
      }}>
        <button 
          onClick={onBack}
          style={{ 
            marginRight: '15px', 
            padding: '8px 12px', 
            border: '1px solid #ddd',
            background: 'white',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          ← Back
        </button>
        <div style={{
          width: '45px',
          height: '45px',
          borderRadius: '50%',
          overflow: 'hidden',
          marginRight: '15px',
          flexShrink: 0
        }}>
          <img 
            src={otherUser?.profilePicture 
              ? `http://localhost:5000${otherUser.profilePicture}` 
              : `http://localhost:5000/api/placeholder/45/45`
            } 
            alt={otherUser?.name || 'User'} 
            style={{ 
              width: '100%', 
              height: '100%', 
              objectFit: 'cover'
            }}
          />
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>
            {otherUser?.name || 'Loading...'}
          </h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
            {otherUser?.name ? 'Active now' : 'Connecting...'}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div style={{ 
        flex: 1, 
        overflowY: 'auto', 
        padding: '15px',
        background: '#f5f5f5'
      }}>
        {messages.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#666', marginTop: '50px' }}>
            <p>No messages yet. Start the conversation! 💬</p>
          </div>
        ) : (
          messages.map((message, index) => (
            <div 
              key={message._id || index} 
              style={{
                marginBottom: '15px',
                display: 'flex',
                justifyContent: message.sender._id === currentUserId ? 'flex-end' : 'flex-start'
              }}
            >
              <div style={{
                maxWidth: '70%',
                padding: '12px 16px',
                borderRadius: '18px',
                background: message.sender._id === currentUserId ? '#007bff' : 'white',
                color: message.sender._id === currentUserId ? 'white' : 'black',
                border: message.sender._id !== user.id ? '1px solid #ddd' : 'none',
                opacity: message.isTemp ? 0.7 : 1
              }}>
                <div>{message.message}</div>
                <div style={{ 
                  fontSize: '11px', 
                  marginTop: '5px',
                  opacity: 0.7
                }}>
                  {new Date(message.timestamp).toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                  {message.isTemp && ' (sending...)'}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={{ 
        padding: '15px', 
        borderTop: '1px solid #ddd',
        background: 'white'
      }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            style={{
              flex: 1,
              padding: '12px 16px',
              border: '1px solid #ddd',
              borderRadius: '25px',
              fontSize: '16px',
              outline: 'none'
            }}
          />
          <button
            onClick={sendMessage}
            disabled={!newMessage.trim()}
            style={{
              padding: '12px 20px',
              background: newMessage.trim() ? '#007bff' : '#ccc',
              color: 'white',
              border: 'none',
              borderRadius: '25px',
              cursor: newMessage.trim() ? 'pointer' : 'not-allowed',
              fontSize: '16px'
            }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default SimpleChat;
