const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Check if MONGODB_URI is provided
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/minimatch';
    console.log(`Attempting to connect to MongoDB with URI: ${mongoUri}`);
    
    // Try connecting to the provided MongoDB URI first
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    });
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    
    // In development, try to fall back to an in-memory database
    if (process.env.NODE_ENV === 'development' || !process.env.MONGODB_URI) {
      console.log('🔄 Attempting to use MongoDB Memory Server fallback...');
      try {
        const { MongoMemoryServer } = require("mongodb-memory-server");
        
        // Create an in-memory MongoDB instance
        const mongod = await MongoMemoryServer.create({
          instance: {
            dbName: 'minimatch'
          }
        });
        
        const uri = mongod.getUri();
        console.log(`🎯 Using MongoDB Memory Server: ${uri}`);
        
        const conn = await mongoose.connect(uri, {
          serverSelectionTimeoutMS: 5000,
        });
        
        console.log(`✅ MongoDB Memory Server Connected: ${conn.connection.host}`);
        
        // Store mongod instance for potential cleanup
        global.mongod = mongod;
        
      } catch (devError) {
        console.error("❌ Development fallback also failed:", devError.message);
        // Don't exit in development, let the server continue without database
        if (process.env.NODE_ENV === 'production') {
          process.exit(1);
        } else {
          console.log('⚠️ Continuing without database connection...');
        }
      }
    } else {
      process.exit(1);
    }
  }
};

module.exports = connectDB;