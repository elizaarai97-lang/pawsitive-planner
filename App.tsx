
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, UserProfile, Task, MoodLog, Note, PetStats, ChatMessage, AppTheme } from './types';
import Dashboard from './components/Dashboard';
import Onboarding from './components/Onboarding';
import BottomNav from './components/BottomNav';
import NoteManager from './components/NoteManager';
import FocusTimer from './components/FocusTimer';
import TherapyCorner from './components/TherapyCorner';
import { getMotivationalQuote } from './services/geminiService';
import { THEME_CONFIGS } from './constants.tsx';
import { Camera, Upload, Trophy, Clock, Medal, Palette, Volume2, Fingerprint, Download, Trash2, GraduationCap, Sparkles, Star, TrendingUp, Coins } from 'lucide-react';
import confetti from 'canvas-confetti';

const STORAGE_KEY = 'pawsitive_planner_state_v7';

const DEFAULT_PET_STATS: PetStats = {
  love: 50,
  hunger: 50,
  energy: 80,
  level: 1,
  exp: 0,
  lastFed: new Date().toISOString(),
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'focus' | 'journal' | 'healing' | 'settings'>('home');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.petStats) parsed.petStats = DEFAULT_PET_STATS;
      if (!parsed.petCoins) parsed.petCoins = 0;
      if (!parsed.inventory) parsed.inventory = [];
      if (!parsed.chatHistory) parsed.chatHistory = [];
      if (!parsed.focusMinutes) parsed.focusMinutes = 0;
      if (!parsed.notes) parsed.notes = [];
      if (!parsed.settings) parsed.settings = { theme: 'pink', soundsEnabled: true, hapticsEnabled: true };
      return parsed;
    }
    return {
      user: { name: '', school: '', avatar: 'cat', streak: 0, onboarded: false },
      tasks: [],
      moods: [],
      notes: [],
      petStats: DEFAULT_PET_STATS,
      petCoins: 50, // Starting bonus
      inventory: [],
      chatHistory: [],
      focusMinutes: 0,
      settings: { theme: 'pink', soundsEnabled: true, hapticsEnabled: true }
    };
  });

  const currentTheme = THEME_CONFIGS[state.settings.theme];

  const getRankInfo = () => {
    const completedTasks = state.tasks.filter(t => t.completed).length;
    const score = state.focusMinutes + (completedTasks * 10);
    const levels = [
      { min: 0, name: 'Newbie Nester', emoji: '🥚', color: 'text-gray-400', next: 100 },
      { min: 101, name: 'Studious Sprout', emoji: '🌱', color: 'text-green-500', next: 300 },
      { min: 301, name: 'Smarty Scholar', emoji: '📚', color: 'text-blue-500', next: 700 },
      { min: 701, name: 'Focus Wizard', emoji: '🧙‍♂️', color: 'text-purple-500', next: 1500 },
      { min: 1501, name: 'Zen Sage', emoji: '🧘', color: 'text-pink-500', next: Infinity },
    ];
    const currentLevel = levels.find((l, i) => score >= l.min && score < (levels[i+1]?.min || Infinity)) || levels[0];
    const progress = currentLevel.next === Infinity ? 100 : ((score - currentLevel.min) / (currentLevel.next - currentLevel.min)) * 100;
    return { ...currentLevel, score, progress };
  };

  const rank = getRankInfo();

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const updatePetMessage = useCallback(async () => {
    if (!state.user.onboarded) return;
    const todayMood = state.moods.find(m => new Date(m.date).toDateString() === new Date().toDateString());
    const quote = await getMotivationalQuote(
      state.user.name,
      state.tasks.filter(t => !t.completed).length,
      todayMood?.emoji || 'okay'
    );
    setPetMessage(quote);
  }, [state.user.name, state.user.onboarded, state.tasks, state.moods]);

  const [petMessage, setPetMessage] = useState('Welcome back! ✨');

  useEffect(() => {
    if (state.user.onboarded) {
      updatePetMessage();
    }
  }, [state.user.onboarded]);

  const handleAddTask = (taskData: Omit<Task, 'id' | 'completed'>) => {
    const newTask: Task = { ...taskData, id: crypto.randomUUID(), completed: false };
    setState(prev => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
  };

  const handleToggleTask = (id: string) => {
    const task = state.tasks.find(t => t.id === id);
    const isNowCompleted = task ? !task.completed : false;
    
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t),
      petStats: { ...prev.petStats, love: Math.min(100, prev.petStats.love + 2) },
      petCoins: isNowCompleted ? prev.petCoins + 5 : prev.petCoins // Earn coins on complete
    }));
    
    if (isNowCompleted) {
      confetti({ particleCount: 30, spread: 40, colors: ['#ffd1dc', '#ffd700'] });
    }
    setTimeout(updatePetMessage, 1000);
  };

  const handleDeleteTask = (id: string) => {
    setState(prev => ({ ...prev, tasks: prev.tasks.filter(t => t.id !== id) }));
  };

  const handleUpdatePetStats = (newStats: PetStats) => {
    setState(prev => ({ ...prev, petStats: newStats }));
  };

  const handleUpdateCoins = (newAmount: number) => {
    setState(prev => ({ ...prev, petCoins: newAmount }));
  };

  const handleSendMessage = (text: string, response: string) => {
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: 'user', text, timestamp: new Date().toISOString() };
    const modelMsg: ChatMessage = { id: crypto.randomUUID(), role: 'model', text: response, timestamp: new Date().toISOString() };
    setState(prev => ({
      ...prev,
      chatHistory: [...prev.chatHistory, userMsg, modelMsg].slice(-50)
    }));
  };

  const handleFocusFinish = (minutes: number) => {
    const coinReward = Math.floor(minutes / 5) * 2; // 2 coins per 5 mins
    setState(prev => ({
      ...prev,
      focusMinutes: prev.focusMinutes + minutes,
      petCoins: prev.petCoins + coinReward,
      petStats: { ...prev.petStats, energy: Math.max(0, prev.petStats.energy - 10), love: Math.min(100, prev.petStats.love + 5) }
    }));
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'focus':
        return (
          <div className="max-w-4xl mx-auto px-4 py-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24 text-center">
            <h2 className="text-3xl font-black text-gray-800 mb-2">Focus Garden 🌿</h2>
            <p className="text-gray-500 mb-8 font-medium">Deep work makes the brain bloom.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <FocusTimer onFinishSession={handleFocusFinish} />
              <div className="space-y-6">
                <div className="bg-white/80 p-8 rounded-[2.5rem] border border-blue-50 text-left shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <Trophy className="text-yellow-500 w-8 h-8" />
                    <h3 className="text-xl font-bold text-gray-700">Study Stats</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Total Focus</span>
                      <span className="text-3xl font-black text-blue-500">{state.focusMinutes}m</span>
                    </div>
                    <div className="flex justify-between items-end">
                      <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Reward Coins</span>
                      <div className="flex items-center gap-2">
                         <span className="text-3xl font-black text-yellow-500">+{Math.floor(state.focusMinutes / 5) * 2}</span>
                         <Coins className="w-6 h-6 text-yellow-400" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-pink-50/50 p-6 rounded-[2rem] border border-pink-100 flex items-center gap-4">
                  <Clock className="w-8 h-8 text-pink-400" />
                  <p className="text-xs font-bold text-pink-600 leading-relaxed italic">
                    "Every minute you focus is a petal on your future self's flower."
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      case 'journal':
        return <NoteManager notes={state.notes} onAddNote={(n) => setState(prev => ({...prev, notes: [...prev.notes, {...n, id: crypto.randomUUID(), date: new Date().toISOString()}]}))} onDeleteNote={(id) => setState(prev => ({...prev, notes: prev.notes.filter(n => n.id !== id)}))} onUpdateNote={() => {}} />;
      case 'healing':
        return <TherapyCorner userName={state.user.name} history={state.chatHistory} onSendMessage={handleSendMessage} />;
      case 'settings':
        return (
          <div className="max-w-4xl mx-auto px-4 py-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
            <h2 className="text-3xl font-black text-gray-800 mb-6 text-center">Sanctuary Profile 🎀</h2>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white rounded-[2.5rem] border border-pink-100 shadow-xl overflow-hidden relative">
                  <div className={`${currentTheme.accent} h-24 relative`}><div className="absolute inset-0 bg-white/10 backdrop-blur-[1px]"></div></div>
                  <div className="px-6 pb-8 -mt-12 relative flex flex-col items-center">
                    <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                      <div className="w-24 h-24 bg-white rounded-3xl border-4 border-white shadow-lg overflow-hidden flex items-center justify-center">
                        {state.user.profilePic ? <img src={state.user.profilePic} className="w-full h-full object-cover" alt="Profile" /> : <div className="w-full h-full flex items-center justify-center bg-gray-50"><Camera className="w-8 h-8 text-gray-300" /></div>}
                      </div>
                      <div className={`absolute -bottom-1 -right-1 ${currentTheme.accent} p-1.5 rounded-full text-white shadow-md border-2 border-white`}><Upload className="w-3 h-3" /></div>
                      <input type="file" className="hidden" ref={fileInputRef} accept="image/*" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => setState(prev => ({ ...prev, user: { ...prev.user, profilePic: reader.result as string } }));
                          reader.readAsDataURL(file);
                        }
                      }} />
                    </div>
                    <div className="text-center mt-4">
                      <h3 className="text-2xl font-black text-gray-800">{state.user.name}</h3>
                      <p className="text-sm font-bold text-pink-400 flex items-center justify-center gap-1"><GraduationCap className="w-4 h-4" /> {state.user.school}</p>
                    </div>
                    <div className="w-full mt-6 bg-gray-50/80 p-5 rounded-3xl border border-gray-100">
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Scholar Rank</p>
                        <span className={`text-xs font-black ${rank.color} flex items-center gap-1`}>{rank.emoji} {rank.name}</span>
                      </div>
                      <div className="h-3 bg-gray-200 rounded-full overflow-hidden mb-2"><div className={`h-full ${currentTheme.accent} transition-all duration-1000`} style={{ width: `${rank.progress}%` }} /></div>
                      <div className="flex justify-between text-[9px] font-bold text-gray-400"><span>XP: {rank.score}</span><span>{rank.next === Infinity ? 'MAX LEVEL' : `Next: ${rank.next} XP`}</span></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 w-full mt-4">
                      <div className="bg-white p-3 rounded-2xl text-center border border-gray-100 shadow-sm">
                        <TrendingUp className="w-4 h-4 mx-auto text-orange-400 mb-1" />
                        <p className="text-[10px] font-black text-gray-400 uppercase">Streak</p>
                        <p className="text-xl font-black text-gray-700">{state.user.streak} Days</p>
                      </div>
                      <div className="bg-white p-3 rounded-2xl text-center border border-gray-100 shadow-sm">
                        <Coins className="w-4 h-4 mx-auto text-yellow-400 mb-1" />
                        <p className="text-[10px] font-black text-gray-400 uppercase">Pet Wallet</p>
                        <p className="text-xl font-black text-gray-700">{state.petCoins}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-white p-6 rounded-[2.5rem] border border-pink-50 shadow-sm">
                  <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2"><Palette className="w-4 h-4" /> Aesthetic Settings</h3>
                  <div className="grid grid-cols-4 gap-3 mb-6">
                    {(['pink', 'blue', 'purple', 'green'] as AppTheme[]).map((t) => (
                      <button key={t} onClick={() => setState(prev => ({ ...prev, settings: { ...prev.settings, theme: t } }))} className={`h-12 rounded-2xl border-4 transition-all ${state.settings.theme === t ? 'border-gray-200 scale-105 shadow-md' : 'border-transparent'} ${THEME_CONFIGS[t].accent}`} />
                    ))}
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl"><div className="flex items-center gap-3"><Volume2 className="w-5 h-5 text-gray-400" /><span className="text-sm font-bold text-gray-700">Pet Sounds</span></div><button onClick={() => setState(prev => ({...prev, settings: {...prev.settings, soundsEnabled: !prev.settings.soundsEnabled}}))} className={`w-12 h-6 rounded-full transition-all relative ${state.settings.soundsEnabled ? 'bg-pink-400' : 'bg-gray-300'}`}><div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${state.settings.soundsEnabled ? 'left-7' : 'left-1'}`} /></button></div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl"><div className="flex items-center gap-3"><Fingerprint className="w-5 h-5 text-gray-400" /><span className="text-sm font-bold text-gray-700">Haptic Feedback</span></div><button onClick={() => setState(prev => ({...prev, settings: {...prev.settings, hapticsEnabled: !prev.settings.hapticsEnabled}}))} className={`w-12 h-6 rounded-full transition-all relative ${state.settings.hapticsEnabled ? 'bg-pink-400' : 'bg-gray-300'}`}><div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${state.settings.hapticsEnabled ? 'left-7' : 'left-1'}`} /></button></div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-[2.5rem] border border-pink-50 shadow-sm">
                   <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Magic Storage</h3>
                   <div className="grid grid-cols-2 gap-4">
                     <button onClick={() => { const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state)); const downloadAnchorNode = document.createElement('a'); downloadAnchorNode.setAttribute("href", dataStr); downloadAnchorNode.setAttribute("download", "pawsitive_planner_backup.json"); document.body.appendChild(downloadAnchorNode); downloadAnchorNode.click(); downloadAnchorNode.remove(); }} className="flex items-center justify-center gap-2 p-4 bg-blue-50 text-blue-500 rounded-2xl font-bold text-xs hover:bg-blue-100 transition-all"><Download className="w-4 h-4" /> Export My Magic</button>
                     <button onClick={() => { if(confirm("Are you sure? This will delete everything!")) { localStorage.removeItem(STORAGE_KEY); window.location.reload(); } }} className="flex items-center justify-center gap-2 p-4 bg-red-50 text-red-500 rounded-2xl font-bold text-xs hover:bg-red-100 transition-all"><Trash2 className="w-4 h-4" /> Reset Sanctuary</button>
                   </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <Dashboard 
            user={state.user}
            tasks={state.tasks}
            moods={state.moods}
            petStats={state.petStats}
            petCoins={state.petCoins}
            petMessage={petMessage}
            onUpdatePetStats={handleUpdatePetStats}
            onUpdateCoins={handleUpdateCoins}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onLogMood={(v, e) => setState(prev => { const filtered = prev.moods.filter(m => new Date(m.date).toDateString() !== new Date().toDateString()); return { ...prev, moods: [...filtered, {id: crypto.randomUUID(), date: new Date().toISOString(), emoji: e, value: v, note: ''}] }; })}
          />
        );
    }
  };

  return (
    <div className={`min-h-screen pb-24 bg-gradient-to-br ${currentTheme.gradient} animate-gradient-x overflow-x-hidden transition-all duration-1000`}>
      {!state.user.onboarded ? <Onboarding onComplete={(p) => setState(prev => ({...prev, user: p}))} /> : (
        <>
          <main className="safe-pt">{renderContent()}</main>
          <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
        </>
      )}
    </div>
  );
};

export default App;
