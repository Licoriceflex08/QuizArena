import React from 'react';
import { Trophy, LogOut, Medal, Sparkles } from 'lucide-react';

export default function Leaderboard({ roomData, onExit }) {
  // Sort players by score
  const sortedPlayers = [...roomData.players].sort((a, b) => b.score - a.score);
  const medals = [
    { icon: '🥇', color: 'from-yellow-500 to-orange-400', bg: 'yellow', border: 'yellow' },
    { icon: '🥈', color: 'from-slate-300 to-slate-400', bg: 'slate', border: 'slate' },
    { icon: '🥉', color: 'from-orange-600 to-yellow-700', bg: 'orange', border: 'orange' }
  ];

  const getMedalEmoji = (idx) => {
    const emojis = ['🥇', '🥈', '🥉'];
    return emojis[idx] || '⭐';
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in zoom-in-95 duration-500 px-0 sm:px-0">
      {/* Trophy Section */}
      <div className="text-center space-y-2 sm:space-y-4">
        <div className="inline-block relative">
          <Trophy className="w-20 h-20 sm:w-32 sm:h-32 text-yellow-400 mx-auto drop-shadow-[0_0_30px_rgba(250,204,21,0.6)] animate-bounce" />
        </div>
        <h2 className="text-3xl py-3 sm:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-200 via-yellow-100 to-orange-200">
          Quiz Complete!
        </h2>
        <p className="text-slate-400 text-sm sm:text-lg">Check out the final standings</p>
      </div>

      {/* Leaderboard */}
      <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-lg sm:rounded-2xl p-4 sm:p-8 shadow-2xl overflow-hidden">
        <div className="space-y-2 sm:space-y-3">
          {sortedPlayers.map((p, idx) => {
            const isTopThree = idx < 3;
            const medal = medals[idx];
            
            return (
              <div 
                key={idx} 
                className={`flex items-center justify-between p-3 sm:p-5 rounded-lg sm:rounded-xl transition-all transform hover:scale-102 ${
                  idx === 0 
                    ? 'bg-gradient-to-r from-yellow-500/30 via-orange-500/20 to-yellow-500/10 border border-yellow-500/40 sm:scale-105 shadow-2xl shadow-yellow-500/20' 
                    : idx === 1 
                    ? 'bg-gradient-to-r from-slate-400/20 to-slate-500/10 border border-slate-400/30 shadow-lg shadow-slate-400/10' 
                    : idx === 2 
                    ? 'bg-gradient-to-r from-orange-700/20 to-orange-600/10 border border-orange-600/30 shadow-lg shadow-orange-600/10'
                    : 'bg-slate-700/20 border border-slate-700/30 opacity-85'
                }`}
              >
                {/* Rank and Player Info */}
                <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
                  <div className={`w-9 h-9 sm:w-12 sm:h-12 flex items-center justify-center font-bold rounded-full text-xl sm:text-2xl flex-shrink-0 ${
                    idx === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-500 text-slate-900 shadow-lg shadow-yellow-500/50' : 
                    idx === 1 ? 'bg-gradient-to-br from-slate-300 to-slate-400 text-slate-900 shadow-lg shadow-slate-400/50' :
                    idx === 2 ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/50' :
                    'bg-slate-700 text-slate-400 shadow-lg shadow-slate-700/50'
                  }`}>
                    {getMedalEmoji(idx)}
                  </div>
                  
                  <div className="min-w-0 flex-1">
                    <p className={`font-bold text-sm sm:text-lg ${idx === 0 ? 'text-yellow-200' : 'text-slate-200'} truncate`}>
                      {p.username}
                    </p>
                    <p className="text-xs text-slate-500">
                      {isTopThree ? ['1st Place', '2nd Place', '3rd Place'][idx] : `${idx + 1}th Place`}
                    </p>
                  </div>
                </div>

                {/* Score */}
                <div className="text-right ml-2 flex-shrink-0">
                  <p className="font-mono text-lg sm:text-2xl font-bold text-white">{p.score}</p>
                  <p className="text-xs text-slate-400">pts</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="bg-gradient-to-br from-violet-600/20 to-indigo-600/10 border border-violet-500/30 rounded-lg sm:rounded-xl p-3 sm:p-4 text-center shadow-lg">
          <p className="text-slate-400 text-xs sm:text-sm mb-1">Total Players</p>
          <p className="text-xl sm:text-2xl font-bold text-violet-200">{roomData.players.length}</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-600/20 to-teal-600/10 border border-emerald-500/30 rounded-lg sm:rounded-xl p-3 sm:p-4 text-center shadow-lg">
          <p className="text-slate-400 text-xs sm:text-sm mb-1">Top Score</p>
          <p className="text-xl sm:text-2xl font-bold text-emerald-200">{sortedPlayers[0]?.score || 0}</p>
        </div>
        <div className="bg-gradient-to-br from-rose-600/20 to-pink-600/10 border border-rose-500/30 rounded-lg sm:rounded-xl p-3 sm:p-4 text-center shadow-lg">
          <p className="text-slate-400 text-xs sm:text-sm mb-1">Questions</p>
          <p className="text-xl sm:text-2xl font-bold text-rose-200">{roomData.questions?.length || 5}</p>
        </div>
      </div>

      {/* Exit Button */}
      <button 
        onClick={onExit} 
        className="w-full bg-gradient-to-r from-slate-700 to-slate-600 hover:from-slate-600 hover:to-slate-500 text-white p-3 sm:p-4 rounded-lg sm:rounded-xl font-bold flex items-center justify-center gap-2 transition-all transform active:scale-95 shadow-lg text-sm sm:text-base"
      >
        <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
        Return to Lobby
      </button>
    </div>
  );
}