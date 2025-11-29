const mongoose = require('mongoose');

const PlayerSchema = new mongoose.Schema({
  socketId: String,
  username: String,
  score: { type: Number, default: 0 },
  isHost: { type: Boolean, default: false }
});

const QuestionSchema = new mongoose.Schema({
  id: Number,
  question: String,
  options: [String],
  correctAnswer: Number, // Index 0-3
  explanation: String
});

const RoomSchema = new mongoose.Schema({
  code: { type: String, unique: true, required: true },
  topic: String,
  status: { type: String, enum: ['WAITING', 'PLAYING', 'RESULTS'], default: 'WAITING' },
  players: [PlayerSchema],
  questions: [QuestionSchema],
  currentQuestionIndex: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Room', RoomSchema);