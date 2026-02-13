
import React from 'react';
import { MoodLog, Task } from '../types';
import { MOODS } from '../constants';

interface HistoryViewProps {
  moods: MoodLog[];
  tasks: Task[];
}

const HistoryView: React.FC<HistoryViewProps> = ({ moods, tasks }) => {
  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-in fade-in duration-500">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Bloom History 🌸</h2>
      
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-white p-6 rounded-3xl border border-pink-100 shadow-sm text-center">
          <p className="text-3xl font-bold text-pink-500">{completedCount}</p>
          <p className="text-xs font-bold text-gray-400 uppercase">Tasks Bloomed</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-pink-100 shadow-sm text-center">
          <p className="text-3xl font-bold text-blue-500">{moods.length}</p>
          <p className="text-xs font-bold text-gray-400 uppercase">Days Tracked</p>
        </div>
      </div>

      <h3 className="text-xl font-bold text-gray-700 mb-4">Mood Logs</h3>
      <div className="space-y-3">
        {moods.length === 0 ? (
          <p className="text-center text-gray-400 italic">No moods logged yet. Start today! ✨</p>
        ) : (
          [...moods].reverse().map((mood) => {
            const moodData = MOODS.find(m => m.emoji === mood.emoji);
            return (
              <div key={mood.id} className="flex items-center gap-4 bg-white/80 p-4 rounded-2xl border border-pink-50">
                <span className="text-3xl">{mood.emoji}</span>
                <div>
                  <p className="font-bold text-gray-700">{moodData?.label || 'Feeling Vibe'}</p>
                  <p className="text-xs text-gray-400">{new Date(mood.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default HistoryView;
