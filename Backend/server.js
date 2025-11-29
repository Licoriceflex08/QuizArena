const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const Room = require('./models/Room');
const { generateQuestions } = require('./services/aiService');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// --- MongoDB Connection ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB Error:', err));

// --- Socket.io Game Logic ---
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // 1. Create Room
  socket.on('create_room', async ({ username, topic }) => {
    try {
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      
      const newRoom = new Room({
        code,
        topic,
        players: [{ socketId: socket.id, username, isHost: true, score: 0 }]
      });

      await newRoom.save();
      
      socket.join(code);
      console.log(`Room created: ${code} by ${username}`);
      socket.emit('room_created', code);
      io.to(code).emit('update_room', newRoom);
    } catch (err) {
      console.error('Create room error:', err);
      socket.emit('error', 'Failed to create room');
    }
  });

  // 2. Join Room
  socket.on('join_room', async ({ code, username }) => {
    try {
      const room = await Room.findOne({ code });
      if (!room) {
        socket.emit('error', 'Room not found');
        return;
      }
      if (room.status !== 'WAITING') {
        socket.emit('error', 'Game already started');
        return;
      }

      room.players.push({ socketId: socket.id, username, score: 0 });
      await room.save();
      socket.join(code);
      console.log(`${username} joined room ${code}`);
      io.to(code).emit('update_room', room);
    } catch (err) {
      console.error('Join room error:', err);
      socket.emit('error', 'Failed to join room');
    }
  });

  // 3. Start Game (Host Only)
  socket.on('start_game', async (code) => {
    try {
      const room = await Room.findOne({ code });
      if (!room) {
        socket.emit('error', 'Room not found');
        return;
      }

      // Generate Questions via AI
      const questions = await generateQuestions(room.topic);
      room.questions = questions;
      room.status = 'PLAYING';
      room.currentQuestionIndex = 0;
      
      await room.save();
      console.log(`Game started in room ${code} with ${questions.length} questions`);
      io.to(code).emit('game_started', room);
    } catch (err) {
      console.error('Start game error:', err);
      socket.emit('error', 'Failed to start game');
    }
  });

  // 4. Submit Answer
  socket.on('submit_answer', async ({ code, optionIndex }) => {
    try {
      const room = await Room.findOne({ code });
      if (!room) return;

      const currentQ = room.questions[room.currentQuestionIndex];
      const isCorrect = optionIndex === currentQ.correctAnswer;

      // Update player score
      const player = room.players.find(p => p.socketId === socket.id);
      if (player && isCorrect) {
        player.score += 100;
        await room.save();
      }

      // Notify the user who answered (for UI feedback)
      socket.emit('answer_result', { isCorrect, correctAnswer: currentQ.correctAnswer });
      
      // Update leaderboard for everyone
      io.to(code).emit('update_scores', room.players);
    } catch (err) {
      console.error('Submit answer error:', err);
    }
  });

  // 5. Next Question (Host Only)
  socket.on('next_question', async (code) => {
    try {
      const room = await Room.findOne({ code });
      if (!room) return;

      if (room.currentQuestionIndex < room.questions.length - 1) {
        room.currentQuestionIndex += 1;
        await room.save();
        io.to(code).emit('new_question', room);
      } else {
        room.status = 'RESULTS';
        await room.save();
        io.to(code).emit('game_over', room);
      }
    } catch (err) {
      console.error('Next question error:', err);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});