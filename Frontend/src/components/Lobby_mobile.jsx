import React, { useState, useEffect } from 'react';
import { Loader2, Sparkles, Users, ArrowRight, Zap } from 'lucide-react';
import { socket } from '../socket';

export default function Lobby({ username, setUsername }) {
  const [loading, setLoading] = useState(false);
  const [topic, setTopic] = useState('');
  const [inputCode, setInputCode] = useState('');
  const [activeTab, setActiveTab] = useState('host');

  useEffect(() => {
    console.log('Socket connected:', socket.connected);
    console.log('Socket ID:', socket.id);
  }, []);

  const createRoom = () => {
    if (!username || !topic) {
      alert('Please enter username and topic');
      return;
    }
    
    if (!socket.connected) {
      alert('Not connected to server. Please refresh the page.');
      return;
    }
    
    setLoading(true);
    socket.emit('create_room', { username, topic });
    setTimeout(() => setLoading(false), 5000);
  };

  const joinRoom = () => {
    if (!username || !inputCode) {
      alert('Please enter username and room code');
      return;
    }
    
    if (!socket.connected) {
      alert('Not connected to server. Please refresh the page.');
      return;
    }
    
    setLoading(true);
    socket.emit('join_room', { code: inputCode, username });
    setTimeout(() => setLoading(false), 5000);
  };

  if (!username) {
     return (
        <div className="flex flex-col items-center justify-center space-y-4 sm:space-y-8 animate-in fade-in duration-700 min-h-screen px-4 py-8">
          <div className="text-center space-y-2 sm:space-y-4 w-full max-w-sm">
            <div className="inline-flex items-center justify-center w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-2xl shadow-violet-500/40">
              <Sparkles className="w-7 h-7 sm:w-10 sm:h-10 text-white" />
            </div>
            <h2 className="text-xl sm:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-200 via-white to-indigo-200">
              Welcome to QuizArena
            </h2>
            <p className="text-slate-400 text-xs sm:text-lg">Test your knowledge with AI-generated questions</p>
          </div>
          
          <div className="w-full max-w-sm space-y-2 sm:space-y-4">
            <div className="relative">
              <input 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                placeholder="Choose your username" 
                onKeyPress={(e) => e.key === 'Enter' && username && setUsername(username)}
                className="w-full bg-slate-800/50 border border-slate-700/50 text-white px-4 sm:px-6 py-2.5 sm:py-4 rounded-lg sm:rounded-xl text-sm sm:text-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none placeholder:text-slate-500 transition-all"
                maxLength={12}
                autoFocus
              />
              {username && (
                <div className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 text-emerald-400 text-lg sm:text-2xl">
                  ✓
                </div>
              )}
            </div>
            {username && (
              <p className="text-center text-slate-400 text-xs sm:text-sm animate-in fade-in">Ready to play! 🎮</p>
            )}
          </div>
        </div>
     )
  }

  return (
    <div className="space-y-4 sm:space-y-8 animate-in slide-in-from-bottom-4 duration-500 px-4 sm:px-0">
      <div className="text-center space-y-1 sm:space-y-2 mb-4 sm:mb-8">
        <h2 className="text-xl sm:text-3xl font-bold text-white">Ready to Challenge?</h2>
        <p className="text-slate-400 text-xs sm:text-base">Choose an option to get started</p>
      </div>

      {/* Mobile Tabs / Desktop Cards */}
      <div className="block sm:hidden space-y-3">
        <div className="flex gap-2 bg-slate-800/50 p-1 rounded-lg border border-slate-700/50">
          <button
            onClick={() => setActiveTab('host')}
            className={`flex-1 py-2 px-3 rounded-md transition-all text-sm font-medium flex items-center justify-center gap-2 ${
              activeTab === 'host'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Zap className="w-4 h-4" />
            Host
          </button>
          <button
            onClick={() => setActiveTab('join')}
            className={`flex-1 py-2 px-3 rounded-md transition-all text-sm font-medium flex items-center justify-center gap-2 ${
              activeTab === 'join'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            Join
          </button>
        </div>

        {activeTab === 'host' && (
          <div className="relative p-4 bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-lg shadow-xl space-y-3 animate-in fade-in">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Host a New Game</h3>
                <p className="text-xs text-slate-400">Create your own quiz</p>
              </div>
            </div>
            <input 
              value={topic} 
              onChange={(e) => setTopic(e.target.value)} 
              placeholder="Enter Quiz Topic"
              onKeyPress={(e) => e.key === 'Enter' && topic && createRoom()}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-lg p-2.5 text-white text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all placeholder:text-slate-500"
            />
            <button 
              onClick={createRoom} 
              disabled={loading || !topic} 
              className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white p-2.5 rounded-lg font-bold transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 shadow-lg shadow-violet-500/20 text-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin w-4 h-4"/> 
                  Generating...
                </>
              ) : (
                <>
                  Create
                  <ArrowRight className="w-3 h-3" />
                </>
              )}
            </button>
          </div>
        )}

        {activeTab === 'join' && (
          <div className="p-4 bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-lg shadow-xl space-y-3 animate-in fade-in">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Join a Game</h3>
                <p className="text-xs text-slate-400">Enter room code</p>
              </div>
            </div>
            <input 
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value.toUpperCase())}
              placeholder="ROOM CODE"
              onKeyPress={(e) => e.key === 'Enter' && inputCode && joinRoom()}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-lg p-2.5 text-white font-mono text-center tracking-widest uppercase focus:ring-2 focus:ring-emerald-500 outline-none placeholder:text-slate-600 text-sm transition-all"
              maxLength={6}
            />
            <button 
              onClick={joinRoom} 
              disabled={loading || !inputCode} 
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white px-4 py-2.5 rounded-lg font-bold transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm"
            >
              {loading ? <Loader2 className="animate-spin w-4 h-4"/> : <>Join<ArrowRight className="w-3 h-3" /></>}
            </button>
          </div>
        )}
      </div>

      {/* Desktop Cards */}
      <div className="hidden sm:space-y-8">
        <div className="group relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
          <div className="relative p-8 bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl shadow-xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Host a New Game</h3>
                <p className="text-xs text-slate-400">Create and manage your own quiz</p>
              </div>
            </div>
            
            <input 
              value={topic} 
              onChange={(e) => setTopic(e.target.value)} 
              placeholder="Enter Quiz Topic (e.g. '80s Music', 'Quantum Physics')"
              onKeyPress={(e) => e.key === 'Enter' && topic && createRoom()}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white focus:ring-2 focus:ring-violet-500 outline-none transition-all placeholder:text-slate-500"
            />
            <button 
              onClick={createRoom} 
              disabled={loading || !topic} 
              className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white p-4 rounded-xl font-bold transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 shadow-lg shadow-violet-500/20 group/btn"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin w-5 h-5"/> 
                  Generating Questions...
                </>
              ) : (
                <>
                  Create & Host Room
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 text-slate-600">
          <div className="h-px bg-gradient-to-r from-slate-800 to-transparent flex-1"></div>
          <span className="text-xs font-bold uppercase tracking-wider">OR</span>
          <div className="h-px bg-gradient-to-l from-slate-800 to-transparent flex-1"></div>
        </div>

        <div className="group relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500"></div>
          <div className="relative p-8 bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl shadow-xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Join Existing Game</h3>
                <p className="text-xs text-slate-400">Enter a room code to join friends</p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <input 
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                placeholder="ROOM CODE"
                onKeyPress={(e) => e.key === 'Enter' && inputCode && joinRoom()}
                className="flex-1 bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white font-mono text-center tracking-widest uppercase focus:ring-2 focus:ring-emerald-500 outline-none placeholder:text-slate-600 transition-all"
                maxLength={6}
              />
              <button 
                onClick={joinRoom} 
                disabled={loading || !inputCode} 
                className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white px-8 py-4 rounded-xl font-bold transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/20 flex items-center gap-2 group/btn"
              >
                {loading ? <Loader2 className="animate-spin w-5 h-5"/> : <>Join<ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" /></>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
