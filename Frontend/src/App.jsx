import React, { useState, useEffect } from 'react';
import { socket } from './socket';
import { Brain, Loader2, Sparkles } from 'lucide-react';

// Import Components
import Lobby from './components/Lobby';
import Room from './components/Room';
import QuestionCard from './components/QuestionCard';
import Leaderboard from './components/Leaderboard';

export default function App() {
  const [username, setUsername] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [roomData, setRoomData] = useState(null);
  const [gameState, setGameState] = useState('LOBBY'); // LOBBY, WAITING, PLAYING, RESULTS
  const [isConnected, setIsConnected] = useState(socket.connected);

  useEffect(() => {
    // 1. Connection Listeners
    function onConnect() {
      setIsConnected(true);
      console.log('Connected to socket server');
    }

    function onDisconnect() {
      setIsConnected(false);
      console.log('Disconnected from socket server');
    }

    function onRoomCreated(code) {
      setRoomCode(code);
      setGameState('WAITING');
    }

    function onUpdateRoom(value) {
      setRoomData(value);
      // Sync game state based on server room status
      if (value.status === 'PLAYING') setGameState('PLAYING');
      if (value.status === 'RESULTS') setGameState('RESULTS');
      if (value.status === 'WAITING') setGameState('WAITING');
    }

    function onError(message) {
      alert(message); // Simple error handling
    }

    // Attach listeners
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('room_created', onRoomCreated);
    socket.on('update_room', onUpdateRoom);
    socket.on('game_started', onUpdateRoom);
    socket.on('new_question', onUpdateRoom);
    socket.on('game_over', onUpdateRoom);
    socket.on('update_scores', (players) => {
        setRoomData(prev => ({ ...prev, players }));
    });
    socket.on('error', onError);

    // Socket is auto-connecting now, no need to manually connect

    // Cleanup
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('room_created', onRoomCreated);
      socket.off('update_room', onUpdateRoom);
      socket.off('game_started', onUpdateRoom);
      socket.off('new_question', onUpdateRoom);
      socket.off('game_over', onUpdateRoom);
      socket.off('update_scores');
      socket.off('error', onError);
    };
  }, []);

  // Handle Exit
  const exitGame = () => {
    setGameState('LOBBY');
    setRoomCode('');
    setRoomData(null);
    window.location.reload(); 
  };

  // Load KaTeX CSS globally for Math rendering
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css';
    link.crossOrigin = "anonymous";
    document.head.appendChild(link);
    
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js';
    script.crossOrigin = "anonymous";
    script.defer = true;
    document.head.appendChild(script);
  }, []);

  // Helper to bundle user info for components
  const user = { username };

  if (!isConnected) {
     return (
        <div className="w-screen h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-900 flex flex-col items-center justify-center text-white relative overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-blob"></div>
            <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
          </div>
          
          <div className="relative z-10 text-center space-y-6">
            <div className="flex justify-center mb-8">
              <div className="relative">
                <Loader2 className="animate-spin w-16 h-16 text-violet-500" />
                <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-violet-300 opacity-50" />
              </div>
            </div>
            <p className="font-bold text-xl">Connecting to Game Server...</p>
            <p className="text-slate-400 text-sm">Ensure backend is running on localhost:3001</p>
          </div>
        </div>
     );
  }

  return (
    <div className="w-screen h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-900 text-slate-100 font-sans selection:bg-violet-500/30 overflow-hidden flex flex-col relative">
      {/* Animated background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/3 w-96 h-96 bg-violet-500/5 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute top-1/3 right-1/3 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-fuchsia-500/5 rounded-full blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      <header className="p-3 sm:p-4 border-b border-slate-800/50 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10 relative">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="bg-gradient-to-tr from-violet-600 to-indigo-500 p-1.5 sm:p-2 rounded-lg shadow-lg shadow-violet-500/30 flex-shrink-0">
              <Brain className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-200 via-violet-100 to-indigo-200 truncate">
                QuizArena
              </h1>
              <p className="text-xs text-slate-500 font-mono hidden sm:block">Powered by AI</p>
            </div>
          </div>
          {username && (
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="text-xs sm:text-sm text-slate-400 hidden sm:block">Playing as</div>
              <div className="px-2 sm:px-4 py-1 sm:py-2 bg-gradient-to-r from-violet-600/20 to-indigo-600/20 rounded-full border border-violet-500/30 text-xs sm:text-sm font-bold text-violet-200 truncate">
                {username}
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 overflow-hidden max-w-6xl mx-auto w-full p-3 sm:p-6 relative z-10 flex items-center justify-center">
        {gameState === 'LOBBY' && (
          <Lobby 
            username={username} 
            setUsername={setUsername} 
          />
        )}

        {gameState === 'WAITING' && roomData && (
          <Room 
            user={user} 
            roomData={roomData} 
            roomCode={roomCode} 
          />
        )}

        {gameState === 'PLAYING' && roomData && (
          <QuestionCard 
            user={user} 
            roomData={roomData} 
            roomCode={roomCode} 
          />
        )}

        {gameState === 'RESULTS' && roomData && (
           <Leaderboard 
             roomData={roomData} 
             onExit={exitGame}
           />
        )}
      </main>
    </div>
  );
}