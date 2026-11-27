import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import 'express-async-errors'; 
import dotenv from 'dotenv';

import connectDB from './config/db.js';

import complaintRoutes from './routes/complaintRoutes.js';
import './workers/complaintWorker.js';
import authRoutes from './routes/authRoutes.js'
import adminRoutes from './routes/adminRoutes.js';


dotenv.config();

connectDB();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PATCH"]
  }
});

const PORT = process.env.PORT || 5000;


app.use(cors()); 
app.use(express.json()); 


app.set('socketio', io);


io.on('connection', (socket) => {
  console.log(` Secure real-time network link active with Client: ${socket.id}`);
  
  socket.on('disconnect', () => {
    console.log(`Client dropped real-time connection link: ${socket.id}`);
  });
});


app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ 
    success: true, 
    status: "active",
    architecture: "MERN Stack Core (ES Modules)",
    message: "The application backend infrastructure is fully operational!" 
  });
});


app.use('/api/v1/complaints', complaintRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/admin', adminRoutes); 


app.use((err, req, res, next) => {
  console.error(" Critical Guard Layer Caught System Error:", err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "An unexpected error occurred in the core server background."
  });
});


server.listen(PORT, () => {
  console.log(`Secure Server running on port http://localhost:${PORT}`);
});
