import React, { useState, useEffect } from 'react';
import { Brain, CheckCircle, XCircle, Info, Clock } from 'lucide-react';
import { socket } from '../socket';
import FormattedText from './FormattedText';

const QUESTION_TIME_LIMIT = 30; // seconds per question

export default function QuestionCard({ user, roomData, roomCode }) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctAnswerIndex, setCorrectAnswerIndex] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(QUESTION_TIME_LIMIT);
  const [isTimeUp, setIsTimeUp] = useState(false);

  const currentQuestion = roomData.questions[roomData.currentQuestionIndex];
  const progressPercentage = (timeRemaining / QUESTION_TIME_LIMIT) * 100;
  const isHost = roomData.players.find(p => p.username === user.username)?.isHost;

  // Timer effect
  useEffect(() => {
    setTimeRemaining(QUESTION_TIME_LIMIT);
    setIsTimeUp(false);
  }, [roomData.currentQuestionIndex]);

  useEffect(() => {
    // Only run timer if question not answered yet
    if (hasAnswered || isTimeUp) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        const newTime = prev - 1;
        if (newTime <= 0) {
          setIsTimeUp(true);
          return 0;
        }
        return newTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [hasAnswered, isTimeUp]);

  // Auto advance to next question when time is up
  useEffect(() => {
    if (isTimeUp && isHost) {
      const autoAdvanceTimer = setTimeout(() => {
        socket.emit('next_question', roomCode);
      }, 2000); // Show "Time's up" for 2 seconds before auto-advance
      return () => clearTimeout(autoAdvanceTimer);
    }
  }, [isTimeUp, isHost, roomCode]);

  useEffect(() => {
    // Reset state when question changes
    setSelectedOption(null);
    setHasAnswered(false);
    setIsCorrect(false);
    setCorrectAnswerIndex(null);
    setIsTimeUp(false);

    // Listen for answer result
    const handleResult = ({ isCorrect, correctAnswer }) => {
      setIsCorrect(isCorrect);
      setCorrectAnswerIndex(correctAnswer);
    };

    socket.on('answer_result', handleResult);
    return () => socket.off('answer_result', handleResult);
  }, [roomData.currentQuestionIndex]);

  const submitAnswer = (optionIndex) => {
    if (hasAnswered) return;
    setSelectedOption(optionIndex);
    setHasAnswered(true);
    socket.emit('submit_answer', { code: roomCode, optionIndex });
  };

  const nextQuestion = () => {
    socket.emit('next_question', roomCode);
  };

  return (
    <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto animate-in fade-in slide-in-from-right-8 px-0 sm:px-0">
      {/* Timer Slider and Progress Bar */}
      <div className="space-y-2 sm:space-y-2">
        <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-wider mb-2 sm:mb-3 px-2 sm:px-0">
          <span>Q {roomData.currentQuestionIndex + 1}/{roomData.questions.length}</span>
          <div className="flex items-center gap-2">
            <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-violet-400" />
            <span className={`font-mono text-xs sm:text-sm ${
              isTimeUp ? 'text-rose-400' : timeRemaining <= 5 ? 'text-yellow-400' : 'text-violet-400'
            }`}>
              {timeRemaining}s
            </span>
          </div>
        </div>
        
        {/* Interactive Slider (Timer Progress) */}
        <div className="relative px-2 sm:px-0">
          <div className="h-1.5 sm:h-2 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-300 ease-linear ${
                isTimeUp 
                  ? 'bg-rose-500' 
                  : timeRemaining <= 5 
                  ? 'bg-gradient-to-r from-yellow-500 to-orange-500' 
                  : 'bg-gradient-to-r from-violet-500 to-fuchsia-500'
              }`}
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Question Progress Bar */}
        <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500 ease-out"
            style={{ width: `${((roomData.currentQuestionIndex + 1) / roomData.questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700/50 rounded-lg sm:rounded-2xl p-4 sm:p-6 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-2 sm:p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Brain className="w-16 h-16 sm:w-24 sm:h-24 text-white" />
        </div>

        {/* Time's Up Message */}
        {isTimeUp && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 rounded-lg sm:rounded-2xl">
            <div className="text-center px-4">
              <Clock className="w-10 h-10 sm:w-12 sm:h-12 text-rose-400 mx-auto mb-2 sm:mb-3 animate-pulse" />
              <p className="text-lg sm:text-2xl font-bold text-white">Time's Up!</p>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 sm:mt-2">Moving to next question...</p>
            </div>
          </div>
        )}

        <h2 className="text-lg sm:text-2xl font-bold text-white leading-tight mb-5 sm:mb-8 relative z-10">
          <FormattedText text={currentQuestion.question} />
        </h2>

        <div className="grid gap-2 sm:gap-3 relative z-10">
          {currentQuestion.options.map((option, idx) => {
            let stateStyle = "bg-slate-700/50 border-slate-600 hover:bg-slate-700 hover:border-slate-500";
            
            // Show results logic
            if (hasAnswered && correctAnswerIndex !== null) {
              if (idx === correctAnswerIndex) {
                stateStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-100";
              } else if (idx === selectedOption) {
                stateStyle = "bg-rose-500/20 border-rose-500 text-rose-100";
              } else {
                stateStyle = "opacity-50 grayscale";
              }
            } else if (selectedOption === idx) {
               stateStyle = "bg-violet-600 border-violet-500 text-white";
            }

            return (
              <button
                key={idx}
                onClick={() => submitAnswer(idx)}
                disabled={hasAnswered || isTimeUp}
                className={`w-full p-3 sm:p-4 rounded-lg sm:rounded-xl border-2 text-left transition-all duration-200 font-medium flex items-center justify-between text-sm sm:text-base ${stateStyle} ${
                  (hasAnswered || isTimeUp) ? 'cursor-not-allowed' : 'cursor-pointer active:scale-95'
                }`}
              >
                <div className="flex-1 min-w-0"><FormattedText text={option} /></div>
                {hasAnswered && idx === correctAnswerIndex && (
                  <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500 flex-shrink-0 ml-2" />
                )}
                {hasAnswered && idx === selectedOption && idx !== correctAnswerIndex && (
                  <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-rose-500 flex-shrink-0 ml-2" />
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation Section */}
        {hasAnswered && correctAnswerIndex !== null && (
          <div className={`mt-4 sm:mt-6 p-3 sm:p-4 rounded-lg sm:rounded-xl border relative z-10 animate-in fade-in slide-in-from-top-2 text-xs sm:text-sm ${
            isCorrect 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' 
              : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
          }`}>
            <div className="flex gap-2 sm:gap-3">
              <Info className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0 mt-0.5 sm:mt-1" />
              <div>
                <h3 className="font-bold text-sm sm:text-lg mb-1">
                  {isCorrect ? "Correct!" : "Incorrect"}
                </h3>
                <div className="text-xs sm:text-sm opacity-90 leading-relaxed">
                  <FormattedText text={currentQuestion.explanation || "No explanation available."} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Admin Controls */}
      {isHost && (
        <div className="flex justify-end pt-2 sm:pt-4 px-2 sm:px-0 w-full">
          <button 
            onClick={nextQuestion} 
            className="px-4 sm:px-6 py-2 sm:py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg sm:rounded-xl font-bold shadow-lg transition-all active:scale-95 text-sm sm:text-base"
          >
            {roomData.currentQuestionIndex < roomData.questions.length - 1 ? 'Next' : 'Finish'}
          </button>
        </div>
      )}
      
      {!isHost && (
        <p className="text-center text-slate-500 text-xs sm:text-sm px-2 sm:px-0">
          {hasAnswered ? "Waiting for host..." : "Select an answer"}
        </p>
      )}
    </div>
  );
}