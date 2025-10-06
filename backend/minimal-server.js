const express = require("express");
const cors = require("cors");
const http = require("http");

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 3001;

// Basic middleware
app.use(cors());
app.use(express.json());

// Simple health check
app.get("/health", (req, res) => {
  console.log("Health endpoint hit");
  res.json({ 
    status: "OK", 
    timestamp: new Date().toISOString(),
    port: PORT,
    message: "Minimal server is running"
  });
});

// Test endpoint
app.get("/test", (req, res) => {
  console.log("Test endpoint hit");
  res.json({ message: "Test successful!" });
});

// Root endpoint
app.get("/", (req, res) => {
  console.log("Root endpoint hit");
  res.json({ message: "MiniMatch Backend API" });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({ error: err.message });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ message: "Route not found" });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Minimal Server running on port ${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
}).on('error', (err) => {
  console.error('❌ Server startup error:', err.message);
});
