import React, { useState } from 'react';
import { Play, Copy, Loader2, Users, Zap, Star } from 'lucide-react';
import { socket } from '../socket';

export default function Room({ user, roomData, roomCode }) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const startGame = () => {
    setLoading(true);
    socket.emit('start_game', roomCode);
    // Note: The 'game_started' event listener in App.jsx will handle the view change
  };

  const copyCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Check if current user is the host
  const isHost = roomData.players.find(p => p.username === user.username)?.isHost;

  return (
    <div className="space-y-4 sm:space-y-8 animate-in fade-in zoom-in-95 duration-300 px-0 sm:px-0">
      {/* Header Section */}
      <div className="text-center space-y-2 sm:space-y-4">
        <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-gradient-to-r from-violet-500/20 to-indigo-500/20 text-violet-300 text-xs sm:text-sm font-bold tracking-wider uppercase border border-violet-500/30 shadow-lg shadow-violet-500/10">
          🎮 Waiting Lobby
        </span>
        <h2 className="text-2xl sm:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-200 via-white to-indigo-200 px-2">
          {roomData.topic} Quiz
        </h2>
        
        {/* Room Code Card */}
        <div 
          className="mx-auto inline-flex items-center gap-2 sm:gap-3 bg-gradient-to-r from-slate-800/60 to-slate-700/60 px-3 sm:px-6 py-2 sm:py-4 rounded-lg sm:rounded-2xl cursor-pointer hover:from-slate-800 hover:to-slate-700 transition-all border border-slate-600/50 shadow-xl backdrop-blur-sm group"
          onClick={copyCode}
        >
          <div className="text-left min-w-0">
            <p className="text-slate-400 text-xs sm:text-sm">Room Code</p>
            <p className="font-mono text-lg sm:text-2xl font-bold text-white tracking-widest break-all">{roomCode}</p>
          </div>
          <Copy className={`w-4 h-4 sm:w-5 sm:h-5 transition-all flex-shrink-0 ${copied ? 'text-emerald-400' : 'text-slate-500 group-hover:text-white'}`} />
          {copied && <span className="text-xs text-emerald-400 font-semibold animate-pulse hidden sm:inline">Copied!</span>}
        </div>
      </div>

      {/* Players Section */}
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-lg sm:rounded-2xl p-4 sm:p-8 shadow-xl space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg flex-shrink-0">
              <Users className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-white text-sm sm:text-lg">Players Connected</h3>
              <p className="text-slate-400 text-xs sm:text-sm">{roomData.players.length} ready to play</p>
            </div>
          </div>
          {isHost && (
            <span className="flex items-center gap-2 text-xs text-yellow-300 font-bold px-2 sm:px-3 py-1 bg-yellow-500/10 rounded-full border border-yellow-500/20 w-fit">
              <Star className="w-3 h-3 sm:w-4 sm:h-4 fill-current" />
              Host
            </span>
          )}
        </div>

        {/* Players Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
          {roomData.players.map((p, idx) => (
            <div 
              key={idx} 
              className="flex flex-col items-center p-3 sm:p-5 rounded-lg sm:rounded-xl bg-gradient-to-br from-slate-700/50 to-slate-900/50 border border-slate-600/50 hover:border-slate-500 transition-all group cursor-default shadow-lg"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center font-bold text-white text-sm sm:text-lg mb-2 shadow-lg group-hover:scale-110 transition-transform flex-shrink-0">
                {p.username.charAt(0).toUpperCase()}
              </div>
              <span className="text-slate-200 font-semibold text-center break-words text-xs sm:text-sm mb-2 line-clamp-2">{p.username}</span>
              {p.isHost && (
                <div className="flex items-center gap-1 text-yellow-400 text-xs font-bold">
                  <Zap className="w-3 h-3 fill-current" />
                  Host
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Action Section */}
      {isHost ? (
        <div className="space-y-2 sm:space-y-4 px-0">
          <button 
            onClick={startGame} 
            disabled={loading} 
            className="w-full bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-500 hover:via-purple-500 hover:to-indigo-500 text-white p-3 sm:p-5 rounded-lg sm:rounded-xl font-bold shadow-2xl shadow-violet-500/30 flex justify-center items-center gap-2 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed group text-sm sm:text-base"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin w-5 h-5" />
                <span className="hidden sm:inline">Generating AI Questions...</span>
                <span className="sm:hidden">Generating...</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span className="hidden sm:inline">Start Game</span>
                <span className="sm:hidden">Start</span>
              </>
            )}
          </button>
          <p className="text-center text-slate-400 text-xs sm:text-sm">You are the host. Click to begin!</p>
        </div>
      ) : (
        <div className="text-center p-3 sm:p-6 bg-gradient-to-r from-slate-800/50 to-slate-700/50 rounded-lg sm:rounded-xl border border-slate-600/50 animate-pulse shadow-lg">
           <div className="flex items-center justify-center gap-2 mb-1 sm:mb-2">
             <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce"></div>
             <p className="text-slate-300 font-semibold text-xs sm:text-base">Waiting for host to start...</p>
           </div>
           <p className="text-slate-500 text-xs">Everyone is ready. We're all set!</p>
        </div>
      )}
    </div>
  );
}