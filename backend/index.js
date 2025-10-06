const express = require("express");
const cors = require("cors");
const http = require("http");
const socketIo = require("socket.io");
const path = require("path");
const connectDB = require("./src/config/database");
const errorHandler = require("./src/middleware/errorHandler");
require("dotenv").config();

const app = express();
const server = http.createServer(app);

// Socket.IO configuration
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3004"],
    methods: ["GET", "POST"]
  }
});

// Store io instance in app for use in controllers
app.set('io', io);

// Connect to database (wrap in try-catch to prevent crashes)
(async () => {
  try {
    await connectDB();
  } catch (error) {
    console.error('Database connection failed, continuing without database:', error.message);
  }
})();

// CORS configuration
app.use(cors({
  origin: ["http://localhost:3000", "http://127.0.0.1:3000","http://localhost:3004"],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files with error handling
app.use('/uploads', (req, res, next) => {
  console.log(`Serving file: ${req.path}`);
  next();
}, express.static(path.join(__dirname, 'uploads')));

// Add request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Socket.IO connection handling
const connectedUsers = new Map(); // Store connected users

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);
  let currentUserId = null; // Track the current user for this socket

  // Join user to their own room for private messages
  socket.on('join', (userId) => {
    currentUserId = userId; // Store the user ID for this socket
    socket.join(userId);
    connectedUsers.set(userId, { socketId: socket.id, isOnline: true });
    console.log(`User ${userId} joined their room`);
    
    // Broadcast user online status to relevant chats
    socket.broadcast.emit('userOnline', { userId, isOnline: true });
  });

  // Handle typing indicators
  socket.on('typing', ({ chatId, userId, isTyping }) => {
    socket.to(chatId).emit('userTyping', { userId, isTyping });
  });

  // Video call events
  socket.on('call-offer', (data) => {
    console.log(`Call offer from ${data.from || currentUserId} to ${data.to}`);
    const fromUserId = data.from || currentUserId;
    const targetUser = connectedUsers.get(data.to);
    if (targetUser && fromUserId) {
      io.to(targetUser.socketId).emit('incoming-call', {
        chatId: data.chatId,
        callerName: data.callerName,
        callerId: fromUserId
      });
      io.to(targetUser.socketId).emit('call-offer', {
        offer: data.offer,
        chatId: data.chatId,
        from: fromUserId
      });
    }
  });

  socket.on('call-answer', (data) => {
    console.log(`Call answer from ${data.from || currentUserId} to ${data.to}`);
    const fromUserId = data.from || currentUserId;
    const targetUser = connectedUsers.get(data.to);
    if (targetUser && fromUserId) {
      io.to(targetUser.socketId).emit('call-answer', {
        answer: data.answer,
        chatId: data.chatId,
        from: fromUserId
      });
    }
  });

  socket.on('call-accepted', (data) => {
    console.log(`Call accepted by ${data.from || currentUserId}`);
    const fromUserId = data.from || currentUserId;
    const targetUser = connectedUsers.get(data.to);
    if (targetUser && fromUserId) {
      io.to(targetUser.socketId).emit('call-accepted', {
        chatId: data.chatId,
        from: fromUserId
      });
    }
  });

  socket.on('call-rejected', (data) => {
    console.log(`Call rejected by ${data.from || currentUserId}`);
    const fromUserId = data.from || currentUserId;
    const targetUser = connectedUsers.get(data.to);
    if (targetUser && fromUserId) {
      io.to(targetUser.socketId).emit('call-rejected', {
        chatId: data.chatId,
        from: fromUserId
      });
    }
  });

  socket.on('call-ended', (data) => {
    console.log(`Call ended by ${data.from || currentUserId}`);
    const fromUserId = data.from || currentUserId;
    const targetUser = connectedUsers.get(data.to);
    if (targetUser && fromUserId) {
      io.to(targetUser.socketId).emit('call-ended', {
        chatId: data.chatId,
        from: fromUserId
      });
    }
  });

  socket.on('ice-candidate', (data) => {
    const fromUserId = data.from || currentUserId;
    const targetUser = connectedUsers.get(data.to);
    if (targetUser && fromUserId) {
      io.to(targetUser.socketId).emit('ice-candidate', {
        candidate: data.candidate,
        chatId: data.chatId,
        from: fromUserId
      });
    }
  });

  // Handle message delivery confirmation
  socket.on('messageDelivered', ({ messageId, chatId }) => {
    socket.to(chatId).emit('messageDelivered', { messageId });
  });

  // Handle message read confirmation
  socket.on('messageRead', ({ messageId, chatId }) => {
    socket.to(chatId).emit('messageRead', { messageId });
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    
    // Remove user from connected users and broadcast offline status
    if (currentUserId) {
      connectedUsers.delete(currentUserId);
      socket.broadcast.emit('userOnline', { userId: currentUserId, isOnline: false });
    }
    
    // Fallback: Find and remove user by socket ID if currentUserId is not available
    for (const [userId, userInfo] of connectedUsers.entries()) {
      if (userInfo.socketId === socket.id) {
        connectedUsers.delete(userId);
        socket.broadcast.emit('userOnline', { userId, isOnline: false });
        break;
      }
    }
  });
});

// Store io and connectedUsers in app for use in controllers
app.set('io', io);
app.set('connectedUsers', connectedUsers);

// Routes
app.use("/api/auth", require("./src/routes/auth"));
app.use("/api/users", require("./src/routes/users"));
app.use("/api/matches", require("./src/routes/matches"));
app.use("/api/chats", require("./src/routes/chats"));

// Placeholder image endpoint with better design
app.get('/api/placeholder/:width/:height', (req, res) => {
  const { width, height } = req.params;
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#ec4899;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#8b5cf6;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#grad1)"/>
      <circle cx="50%" cy="40%" r="${Math.min(width, height) * 0.15}" fill="rgba(255,255,255,0.3)"/>
      <text x="50%" y="65%" font-family="Arial, sans-serif" font-size="${Math.min(width, height) * 0.4}" fill="white" text-anchor="middle" dy=".3em">👤</text>
    </svg>
  `;
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(svg);
});

// Personalized avatar endpoint with user initials
app.get('/api/avatar/:initials/:width/:height', (req, res) => {
  const { initials, width, height } = req.params;
  const colors = [
    ['#ec4899', '#8b5cf6'], // pink to purple
    ['#f59e0b', '#ef4444'], // amber to red
    ['#10b981', '#3b82f6'], // emerald to blue
    ['#8b5cf6', '#ec4899'], // purple to pink
    ['#f97316', '#dc2626'], // orange to red
  ];
  
  const colorIndex = initials.charCodeAt(0) % colors.length;
  const [color1, color2] = colors[colorIndex];
  
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="avatarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${color1};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${color2};stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#avatarGrad)" rx="${width * 0.5}"/>
      <text x="50%" y="50%" font-family="Arial, sans-serif" font-weight="bold" font-size="${Math.min(width, height) * 0.4}" fill="white" text-anchor="middle" dy=".3em">${initials.toUpperCase()}</text>
    </svg>
  `;
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(svg);
});

// Health check
app.get("/health", (req, res) => {
  try {
    res.json({ 
      status: "OK", 
      timestamp: new Date().toISOString(),
      port: process.env.PORT || 5000,
      message: "Server is running"
    });
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      message: error.message
    });
  }
});

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 5000;

// Add global error handlers
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error.message);
  console.error(error.stack);
  // Don't exit, just log the error
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  // Don't exit, just log the error
});

// Simple server startup with better error handling
const startServer = (port) => {
  return new Promise((resolve, reject) => {
    const serverInstance = server.listen(port, () => {
      console.log(`🚀 Server running on port ${port}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`🔗 Health check: http://localhost:${port}/health`);
      console.log(`💬 Socket.IO enabled for real-time chat`);
      console.log(`🎮 Server is ready and accepting connections`);
      resolve(serverInstance);
    }).on('error', (err) => {
      console.error(`❌ Failed to start server on port ${port}:`, err.message);
      reject(err);
    });
  });
};

// Try to start the server
startServer(PORT).catch((err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`Port ${PORT} is busy, trying port 5001...`);
    return startServer(5001);
  }
  throw err;
}).catch((err) => {
  console.error('❌ Failed to start server on any port:', err.message);
  process.exit(1);
});