import express from 'express';
import http from 'http';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Server } from 'socket.io';
import { registerSocketHandlers } from './socketHandler.ts';

dotenv.config();

// -------------------- DB --------------------
mongoose
  .connect(process.env.MONGO_URI!)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

// -------------------- Express --------------------
const app = express();
const httpServer = http.createServer(app);

// -------------------- Socket.IO --------------------
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5173',
    credentials: true,
  },
});

// 🔥 attach all socket logic here
registerSocketHandlers(io);

// -------------------- Listen --------------------
const PORT = 3000;
httpServer.listen(PORT, () => {
  console.log(`✅ API + Socket.IO running on http://localhost:${PORT}`);
});
