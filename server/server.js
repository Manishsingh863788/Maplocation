import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import { connectDatabase } from './models/modelRegistry.js';
import { seedDatabase } from './utils/seeder.js';

import authRoutes from './routes/authRoutes.js';
import propertyRoutes from './routes/propertyRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import Message from './models/Message.js';

// Resolve directory paths for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env variables from root directory
dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // Allow all origins for dev simplicity
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let dbInitPromise = null;
const initDb = () => {
  if (!dbInitPromise) {
    dbInitPromise = connectDatabase().then(() => seedDatabase());
  }
  return dbInitPromise;
};

// Middleware to ensure DB is connected and seeded before handling request
app.use(async (req, res, next) => {
  try {
    await initDb();
    next();
  } catch (err) {
    console.error('Database initialization failed:', err);
    res.status(500).json({ message: 'Database initialization failed', error: err.message });
  }
});

// Serve static mock files if needed
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/upload', uploadRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date() });
});

// Socket.io Real-time Event Handlers
io.on('connection', (socket) => {
  console.log(`🔌 Client connected to Socket.io: ${socket.id}`);

  // Register client to a room named after their User ID for targeted delivery
  socket.on('join_room', (userId) => {
    socket.join(userId);
    console.log(`👤 User joined individual room: ${userId}`);
  });

  // Handle incoming messages
  socket.on('send_message', async (data) => {
    try {
      const { senderId, receiverId, propertyId, text, attachments } = data;

      // Save to database (works in Mongoose and Mock DB fallback)
      const savedMessage = await Message.create({
        senderId,
        receiverId,
        propertyId,
        text: text || '',
        attachments: attachments || [],
        read: false
      });

      // Emit to receiver's room and sender's room
      io.to(receiverId).emit('receive_message', savedMessage);
      io.to(senderId).emit('message_sent', savedMessage);

      // Emit notification to receiver
      io.to(receiverId).emit('new_notification', {
        type: 'chat',
        title: 'New Message',
        message: text ? (text.length > 50 ? text.substring(0, 50) + '...' : text) : 'Sent an attachment',
        senderId,
        propertyId
      });
    } catch (err) {
      console.error('Socket send_message error:', err.message);
    }
  });

  // Handle typing indicator
  socket.on('typing', (data) => {
    const { senderId, receiverId, isTyping } = data;
    io.to(receiverId).emit('typing_status', { senderId, isTyping });
  });

  // Handle appointment changes alerts
  socket.on('appointment_update', (data) => {
    const { buyerId, ownerId, status, propertyName } = data;
    const recipient = buyerId; // notify buyer
    io.to(recipient).emit('new_notification', {
      type: 'appointment',
      title: `Visit Request ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: `Your visit request for "${propertyName}" has been ${status}.`
    });
  });

  // Broadcast when a new property is uploaded
  socket.on('new_property_listed', (data) => {
    // Notify all connected sockets
    socket.broadcast.emit('new_notification', {
      type: 'property',
      title: 'New Listing Nearby!',
      message: `A new ${data.propertyType} has been listed in ${data.area}, ${data.city} for $${data.price.toLocaleString()}.`,
      propertyId: data._id
    });
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected from Socket.io: ${socket.id}`);
  });
});

// Connect database and run seeder before launching server
const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  initDb().then(() => {
    server.listen(PORT, () => {
      console.log(`🚀 EstateFinder backend running on port ${PORT} (${process.env.MONGODB_URI ? 'MongoDB' : 'Mock DB'})`);
    });
  }).catch(err => {
    console.error('Failed to start server:', err.message);
  });
}

export default app;

