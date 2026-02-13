
import React, { useState } from 'react';
import { Plus, Check, Trash2, Calendar } from 'lucide-react';
import { Task, Priority } from '../types';
import confetti from 'canvas-confetti';

interface TaskManagerProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

const TaskManager: React.FC<TaskManagerProps> = ({ tasks, onAddTask, onToggleTask, onDeleteTask }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('medium');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask({
      title: newTitle,
      dueDate: new Date().toISOString(),
      priority: newPriority,
    });
    setNewTitle('');
    setIsAdding(false);
    
    // Light haptic feedback on add
    if ('vibrate' in navigator) {
      navigator.vibrate(10);
    }
  };

  const handleToggle = (id: string, currentlyCompleted: boolean) => {
    if (!currentlyCompleted) {
      // Haptic feedback for completion
      if ('vibrate' in navigator) {
        navigator.vibrate([20, 30, 20]);
      }
      
      confetti({
        particleCount: 60,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#ffd1dc', '#b3e5fc', '#fff9c4', '#e1bee7']
      });
    } else {
       if ('vibrate' in navigator) {
        navigator.vibrate(5);
      }
    }
    onToggleTask(id);
  };

  const priorityColors = {
    low: 'bg-green-100 text-green-700 border-green-200',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    high: 'bg-red-100 text-red-700 border-red-200',
  };

  return (
    <div className="space-y-4 pb-12">
      <div className="flex items-center justify-between sticky top-0 bg-[#fff5f7]/80 backdrop-blur-sm z-10 py-2">
        <h3 className="text-xl font-bold text-gray-800">My Study Leaves 🍃</h3>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="p-3 bg-pink-400 text-white rounded-full hover:bg-pink-500 transition-all shadow-lg active:scale-90"
          aria-label="Add task"
        >
          <Plus className={`w-6 h-6 transition-transform duration-300 ${isAdding ? 'rotate-45' : ''}`} />
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-3xl border-2 border-pink-100 shadow-xl animate-in fade-in zoom-in-95 duration-300">
          <input
            type="text"
            placeholder="What's the plan, smarty?"
            className="w-full p-4 rounded-2xl bg-pink-50 border-none focus:ring-2 focus:ring-pink-300 mb-4 font-semibold outline-none text-gray-700 text-lg"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            autoFocus
          />
          <div className="flex gap-2 mb-4">
            {(['low', 'medium', 'high'] as Priority[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setNewPriority(p)}
                className={`flex-1 py-3 rounded-xl text-[11px] font-black uppercase transition-all border-2 ${newPriority === p ? priorityColors[p] : 'bg-gray-50 text-gray-400 border-gray-100'}`}
              >
                {p}
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="w-full bg-pink-400 text-white py-4 rounded-2xl font-bold hover:bg-pink-500 shadow-md active:scale-95 transition-all text-lg"
          >
            Add Study Leaf
          </button>
        </form>
      )}

      <div className="space-y-3">
        {tasks.length === 0 && !isAdding && (
          <div className="text-center py-16 bg-white/40 rounded-[2.5rem] border-2 border-dashed border-pink-200">
            <div className="text-4xl mb-4 animate-bounce">🌱</div>
            <p className="text-gray-500 font-bold">No leaves on your tree yet!</p>
            <p className="text-pink-300 text-xs mt-2 uppercase tracking-widest">Add a task to start blooming</p>
          </div>
        )}
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`group flex items-center gap-4 p-5 rounded-[1.8rem] transition-all duration-300 active:scale-[0.98] ${task.completed ? 'bg-gray-50/50 opacity-60 grayscale-[0.5]' : 'bg-white shadow-sm border border-pink-50 hover:shadow-md hover:border-pink-200'}`}
            onClick={() => handleToggle(task.id, task.completed)}
          >
            <div
              className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-300 flex-shrink-0 ${task.completed ? 'bg-green-400 border-green-400 scale-110' : 'border-pink-200 bg-white hover:border-pink-400'}`}
            >
              {task.completed && <Check className="w-6 h-6 text-white" />}
            </div>
            
            <div className="flex-1 min-w-0">
              <h4 className={`font-bold text-gray-700 text-base truncate ${task.completed ? 'line-through text-gray-400' : ''}`}>
                {task.title}
              </h4>
              <div className="flex items-center gap-3 mt-1">
                <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase border-2 ${priorityColors[task.priority]}`}>
                  {task.priority}
                </span>
                <span className="flex items-center gap-1 text-[10px] text-gray-400 font-medium">
                  <Calendar className="w-3 h-3" />
                  {new Date(task.dueDate).toLocaleDateString()}
                </span>
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteTask(task.id);
                if ('vibrate' in navigator) navigator.vibrate(20);
              }}
              className="p-2 text-gray-300 hover:text-red-400 transition-colors"
              aria-label="Delete task"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskManager;
