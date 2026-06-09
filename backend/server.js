require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const startOverdueChecker = require('./jobs/overdueChecker');

const app = express();
const server = http.createServer(app);

// Allow both Vite dev (5173) and React dev (3000) origins
const allowedOrigins = ['http://localhost:5173', 'http://localhost:3000'];

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  }
});

// Middleware
app.use(cors({
  origin: allowedOrigins
}));
app.use(express.json());

// Make io accessible in routes
app.set('io', io);

// Health check endpoint (works without DB)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // When a user logs in, they should join a room with their user ID
  socket.on('joinRoom', (userId) => {
    socket.join(userId);
    console.log(`Socket ${socket.id} joined room ${userId}`);
  });

  socket.on('leaveRoom', (userId) => {
    socket.leave(userId);
    console.log(`Socket ${socket.id} left room ${userId}`);
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/taskapp';

// Connect to MongoDB
console.log('Connecting to MongoDB Atlas...');
mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 15000, family: 4 })
  .then(() => {
    console.log('✅ Connected to MongoDB Atlas successfully!');
    console.log(`   Database: ${mongoose.connection.db.databaseName}`);
    console.log(`   Host: ${mongoose.connection.host}`);
    
    // Start background jobs after successful DB connection
    startOverdueChecker(io);

    server.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📋 API endpoints:`);
      console.log(`   POST /api/auth/signup`);
      console.log(`   POST /api/auth/login`);
      console.log(`   GET  /api/tasks`);
      console.log(`   POST /api/tasks`);
      console.log(`   PUT  /api/tasks/:id`);
      console.log(`   PUT  /api/tasks/:id/extend`);
      console.log(`   DEL  /api/tasks/:id`);
      console.log(`   GET  /api/health`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    console.error('');
    console.error('Troubleshooting tips:');
    console.error('  1. Whitelist your IP in MongoDB Atlas → Network Access → Add Current IP');
    console.error('  2. Check your username/password in the .env MONGODB_URI');
    console.error('  3. Make sure the cluster name in the URI is correct');
    process.exit(1);
  });
