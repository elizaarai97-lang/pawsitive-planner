
import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Timer } from 'lucide-react';

interface FocusTimerProps {
  onFinishSession: (minutes: number) => void;
}

const FocusTimer: React.FC<FocusTimerProps> = ({ onFinishSession }) => {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [sessionType, setSessionType] = useState<'study' | 'break'>('study');

  useEffect(() => {
    let interval: any;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0) {
      if ('vibrate' in navigator) navigator.vibrate([100, 50, 100]);
      if (sessionType === 'study') onFinishSession(25);
      reset();
      alert(sessionType === 'study' ? "Study time done! Time for a cookie? 🍪" : "Break's over! Let's get smart! 🧠");
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const toggle = () => {
    setIsActive(!isActive);
    if ('vibrate' in navigator) navigator.vibrate(10);
  };

  const reset = () => {
    setIsActive(false);
    setTimeLeft(sessionType === 'study' ? 25 * 60 : 5 * 60);
  };

  const switchType = (type: 'study' | 'break') => {
    setSessionType(type);
    setIsActive(false);
    setTimeLeft(type === 'study' ? 25 * 60 : 5 * 60);
  };

  const progress = (timeLeft / (sessionType === 'study' ? 25 * 60 : 5 * 60)) * 100;

  return (
    <div className="bg-white/80 backdrop-blur-md p-8 rounded-[3rem] border border-pink-100 kawaii-shadow text-center flex flex-col items-center">
      <div className="flex gap-2 mb-8 bg-gray-50 p-1 rounded-2xl">
        <button 
          onClick={() => switchType('study')}
          className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${sessionType === 'study' ? 'bg-white shadow-sm text-pink-500' : 'text-gray-400'}`}
        >
          Study Session
        </button>
        <button 
          onClick={() => switchType('break')}
          className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${sessionType === 'break' ? 'bg-white shadow-sm text-blue-500' : 'text-gray-400'}`}
        >
          Cozy Break
        </button>
      </div>

      <div className="relative w-48 h-48 flex items-center justify-center mb-8">
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-gray-100" />
          <circle 
            cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="8" fill="transparent" 
            strokeDasharray={553} strokeDashoffset={553 - (553 * progress) / 100}
            className={`transition-all duration-1000 ${sessionType === 'study' ? 'text-pink-400' : 'text-blue-400'}`}
            strokeLinecap="round"
          />
        </svg>
        <div className="text-center">
          <div className="text-4xl font-black text-gray-700 tabular-nums">
            {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
          </div>
          <div className="text-[2rem] mt-2 animate-pulse">
            {sessionType === 'study' ? (isActive ? '🌱' : '💤') : '🌸'}
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <button onClick={reset} className="p-4 bg-gray-100 text-gray-500 rounded-2xl active:scale-90 transition-all"><RotateCcw /></button>
        <button 
          onClick={toggle} 
          className={`w-32 py-4 rounded-2xl font-bold text-white shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 ${isActive ? 'bg-orange-400' : 'bg-pink-400'}`}
        >
          {isActive ? <Pause /> : <Play />}
          {isActive ? 'Pause' : 'Start'}
        </button>
      </div>
      
      <p className="mt-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
        {isActive ? "Don't leave the app! Your plant is growing... 🌸" : "Ready to focus, smarty? ✨"}
      </p>
    </div>
  );
};

export default FocusTimer;
