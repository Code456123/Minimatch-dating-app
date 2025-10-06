const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongod;

const connectDB = async () => {
  try {
    // If we're in development and no MongoDB URI is provided or it's localhost, use in-memory DB
    if (process.env.NODE_ENV === 'development' && 
        (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes('localhost'))) {
      
      console.log('🔧 Starting MongoDB Memory Server for development...');
      
      // Create an in-memory MongoDB instance
      mongod = await MongoMemoryServer.create({
        instance: {
          port: 27017, // Use the default MongoDB port
          dbName: 'minimatch'
        }
      });
      
      const uri = mongod.getUri();
      console.log(`🎯 Using MongoDB Memory Server: ${uri}`);
      
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
      });
      
      console.log(`✅ MongoDB Memory Server Connected: ${conn.connection.host}`);
      
    } else {
      // Use the provided MongoDB URI (production or Atlas)
      const conn = await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
      });
      
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    }
    
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    
    // If external connection fails, fall back to in-memory DB
    if (!mongod) {
      console.log('🔄 Falling back to MongoDB Memory Server...');
      try {
        mongod = await MongoMemoryServer.create({
          instance: {
            dbName: 'minimatch'
          }
        });
        
        const uri = mongod.getUri();
        const conn = await mongoose.connect(uri, {
          serverSelectionTimeoutMS: 5000,
        });
        
        console.log(`✅ Fallback MongoDB Memory Server Connected: ${conn.connection.host}`);
      } catch (fallbackError) {
        console.error("❌ Fallback connection also failed:", fallbackError.message);
        process.exit(1);
      }
    } else {
      process.exit(1);
    }
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongod) {
      await mongod.stop();
    }
  } catch (error) {
    console.error("Error disconnecting from database:", error);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Gracefully shutting down...');
  await disconnectDB();
  process.exit(0);
});

module.exports = { connectDB, disconnectDB };
