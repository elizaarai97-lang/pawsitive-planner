
import React from 'react';
import { UserProfile, Task, MoodLog, PetStats } from '../types';
import PetWidget from './PetWidget';
import MoodTracker from './MoodTracker';
import TaskManager from './TaskManager';
import BreathingCircle from './BreathingCircle';
import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts';
import { Camera, Zap } from 'lucide-react';

interface DashboardProps {
  user: UserProfile;
  tasks: Task[];
  moods: MoodLog[];
  petStats: PetStats;
  petCoins: number;
  petMessage: string;
  onUpdatePetStats: (stats: PetStats) => void;
  onUpdateCoins: (amount: number) => void;
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onLogMood: (value: number, emoji: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({
  user,
  tasks,
  moods,
  petStats,
  petCoins,
  petMessage,
  onUpdatePetStats,
  onUpdateCoins,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onLogMood,
}) => {
  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const taskRatio = totalTasks === 0 ? 0 : completedTasks / totalTasks;

  const moodChartData = moods.slice(-7).map(m => ({
    date: new Date(m.date).toLocaleDateString('en-US', { weekday: 'short' }),
    value: m.value,
    emoji: m.emoji,
  }));

  return (
    <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-8">
      {/* Top Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-pink-400 text-white text-[10px] font-black uppercase rounded-full tracking-widest shadow-sm">
              Student Mode
            </span>
          </div>
          <h1 className="text-4xl font-extrabold text-gray-800 tracking-tight">
            Hi, {user.name}! <span className="animate-bounce inline-block origin-bottom">👋</span>
          </h1>
          <p className="text-gray-500 font-medium">Your study sanctuary is ready. ✨</p>
        </div>
        
        <div className="flex items-center gap-6 bg-white/40 backdrop-blur-md p-2 pl-6 rounded-3xl border border-white/50 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-orange-400 fill-orange-400" />
            <div className="text-left leading-none">
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Day Streak</p>
              <p className="text-xl font-black text-gray-700">{user.streak}</p>
            </div>
          </div>
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center overflow-hidden border-2 border-white shadow-sm hover:scale-105 transition-transform cursor-pointer">
             {user.profilePic ? (
               <img src={user.profilePic} alt="Avatar" className="w-full h-full object-cover" />
             ) : (
               <div className="bg-pink-100 w-full h-full flex items-center justify-center">
                 <Camera className="w-6 h-6 text-pink-300" />
               </div>
             )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Pet Haven */}
        <div className="lg:col-span-3 space-y-6">
          <p className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] ml-2 mb-2">My Companion</p>
          <PetWidget 
            avatarId={user.avatar} 
            userName={user.name}
            stats={petStats}
            coins={petCoins}
            onUpdateStats={onUpdatePetStats}
            onUpdateCoins={onUpdateCoins}
            message={petMessage}
          />
          <BreathingCircle />
        </div>

        {/* MIDDLE COLUMN: Mood & Stats */}
        <div className="lg:col-span-4 space-y-6">
          <p className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] ml-2 mb-2">Inner Peace</p>
          <MoodTracker 
            onSelectMood={onLogMood} 
            selectedToday={moods.find(m => new Date(m.date).toDateString() === new Date().toDateString())?.emoji} 
          />

          <div className="bg-white/80 p-8 rounded-[2.5rem] border border-pink-50 shadow-sm hover:shadow-md transition-shadow">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-8 border-b border-gray-100 pb-4">Energy Flow</h3>
            <div className="h-56 w-full">
              {moodChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={moodChartData}>
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fontWeight: '900', fill: '#9ca3af' }} 
                    />
                    <Tooltip 
                      cursor={{ fill: 'rgba(0,0,0,0.03)' }} 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-white p-3 rounded-2xl shadow-xl border border-pink-100 text-[10px] font-black text-gray-600 uppercase">
                              Vibe: {payload[0].payload.emoji}
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="value" radius={[12, 12, 12, 12]} barSize={24}>
                      {moodChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={['#e1bee7', '#b3e5fc', '#c8e6c9', '#fff9c4', '#ffcdd2'][entry.value - 1] || '#ffd1dc'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-center p-8 bg-gray-50/50 rounded-3xl border border-dashed border-gray-200">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">No energy data yet. Start tracking! ⚡</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Task Garden */}
        <div className="lg:col-span-5">
           <p className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] ml-2 mb-2">Growth Garden</p>
           <div className="bg-white/50 backdrop-blur-md p-8 rounded-[3rem] border border-white/60 shadow-xl min-h-[600px]">
             <TaskManager 
               tasks={tasks}
               onAddTask={onAddTask}
               onToggleTask={onToggleTask}
               onDeleteTask={onDeleteTask}
             />
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
