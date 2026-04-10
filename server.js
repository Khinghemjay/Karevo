import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Make io available to routes
app.set('io', io);

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/karevo';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Import Routes
import authRoutes from './routes/auth.js';
import appointmentRoutes from './routes/appointments.js';
import drugRoutes from './routes/drugs.js';
import ehrRoutes from './routes/ehr.js';
import userRoutes from './routes/users.js';

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/drugs', drugRoutes);
app.use('/api/ehr', ehrRoutes);
app.use('/api/users', userRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Socket.io for Real-time Updates
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  // Join rooms based on user role
  socket.on('join', (userId, role) => {
    socket.join(role);
    if (userId) socket.join(`user:${userId}`);
    console.log(`👤 User ${userId} joined ${role} room`);
  });

  // Handle appointment events
  socket.on('appointment:created', (appointment) => {
    io.to('admin').emit('appointment:new', appointment);
    io.to('provider').emit('appointment:new', appointment);
    console.log('📅 New appointment created:', appointment._id);
  });

  socket.on('appointment:updated', (appointment) => {
    io.to('admin').emit('appointment:updated', appointment);
    io.to('provider').emit('appointment:updated', appointment);
    io.to(`user:${appointment.userId}`).emit('appointment:updated', appointment);
    console.log('📅 Appointment updated:', appointment._id);
  });

  socket.on('appointment:cancelled', (appointmentId) => {
    io.to('admin').emit('appointment:cancelled', appointmentId);
    io.to('provider').emit('appointment:cancelled', appointmentId);
    console.log('📅 Appointment cancelled:', appointmentId);
  });

  // Handle drug verification events
  socket.on('drug:verified', (drugData) => {
    io.to('admin').emit('drug:verification', drugData);
    console.log('💊 Drug verified:', drugData.name);
  });

  // Handle real-time notifications
  socket.on('notification:send', (data) => {
    if (data.toUserId) {
      io.to(`user:${data.toUserId}`).emit('notification:new', data);
    }
    if (data.toRole) {
      io.to(data.toRole).emit('notification:new', data);
    }
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// Export io for use in routes
export { io };

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
