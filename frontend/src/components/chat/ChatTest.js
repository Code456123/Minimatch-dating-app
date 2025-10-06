// Simple test file to verify Chat component functionality
import React from 'react';
import Chat from './Chat';

const ChatTest = () => {
  const handleBack = () => {
    console.log('Back button clicked');
  };

  return (
    <div>
      <h1>Chat Component Test</h1>
      <Chat 
        chatId="test-chat-id" 
        onBack={handleBack}
      />
    </div>
  );
};

export default ChatTest;
