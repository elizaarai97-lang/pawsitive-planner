
import React from 'react';
import { MOODS } from '../constants';

interface MoodTrackerProps {
  onSelectMood: (value: number, emoji: string) => void;
  selectedToday?: string;
}

const MoodTracker: React.FC<MoodTrackerProps> = ({ onSelectMood, selectedToday }) => {
  return (
    <div className="bg-white/80 p-6 rounded-3xl border border-pink-50 shadow-sm">
      <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
        <span>How are you feeling today?</span>
      </h3>
      <div className="flex justify-between gap-2">
        {MOODS.map((mood) => (
          <button
            key={mood.emoji}
            onClick={() => onSelectMood(mood.value, mood.emoji)}
            className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all ${selectedToday === mood.emoji ? 'bg-pink-100 ring-2 ring-pink-300' : 'hover:bg-gray-50'}`}
          >
            <span className="text-2xl">{mood.emoji}</span>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{mood.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MoodTracker;
