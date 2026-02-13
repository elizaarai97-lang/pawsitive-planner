
import React, { useState, useEffect } from 'react';

const BreathingCircle: React.FC = () => {
  const [phase, setPhase] = useState<'In' | 'Out'>('In');

  useEffect(() => {
    const interval = setInterval(() => {
      setPhase(p => p === 'In' ? 'Out' : 'In');
    }, 4000); // 4 seconds inhale, 4 seconds exhale
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-blue-50/50 rounded-3xl border border-blue-100">
      <div className={`relative w-32 h-32 rounded-full border-4 border-blue-200 flex items-center justify-center transition-all duration-[4000ms] ${phase === 'In' ? 'scale-110 bg-blue-100' : 'scale-75 bg-blue-50'}`}>
        <span className="text-blue-600 font-bold text-lg">{phase}</span>
      </div>
      <p className="mt-4 text-xs text-blue-400 font-medium">Just a quick pause to breathe...</p>
    </div>
  );
};

export default BreathingCircle;
