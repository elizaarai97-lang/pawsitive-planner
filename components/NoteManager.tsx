
import React, { useState } from 'react';
import { Plus, Trash2, Sparkles, Save, X, Loader2 } from 'lucide-react';
import { Note } from '../types';
import { enhanceNote } from '../services/geminiService';

interface NoteManagerProps {
  notes: Note[];
  onAddNote: (note: Omit<Note, 'id' | 'date'>) => void;
  onDeleteNote: (id: string) => void;
  onUpdateNote: (id: string, content: string) => void;
}

const NOTE_COLORS = [
  'bg-pink-50 border-pink-100',
  'bg-blue-50 border-blue-100',
  'bg-purple-50 border-purple-100',
  'bg-yellow-50 border-yellow-100',
  'bg-green-50 border-green-100',
];

const NoteManager: React.FC<NoteManagerProps> = ({ notes, onAddNote, onDeleteNote, onUpdateNote }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    const color = NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];
    onAddNote({ title: newTitle || 'Quick Thought', content: newContent, color });
    setNewTitle('');
    setNewContent('');
    setIsAdding(false);
  };

  const handleMagicBeautify = async () => {
    if (!newContent.trim()) return;
    setIsEnhancing(true);
    const enhanced = await enhanceNote(newContent);
    setNewContent(enhanced);
    setIsEnhancing(false);
    if ('vibrate' in navigator) navigator.vibrate(20);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">My Sparkle Notes ✨</h2>
          <p className="text-sm text-gray-500">Capture your ideas and let AI make them shine!</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="p-4 bg-pink-400 text-white rounded-2xl shadow-lg shadow-pink-100 hover:bg-pink-500 transition-all active:scale-90"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-6 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">Write something cute...</h3>
              <button onClick={() => setIsAdding(false)} className="text-gray-400 p-2"><X /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Note Title"
                className="w-full p-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-pink-200 outline-none font-bold text-gray-700"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
              <div className="relative">
                <textarea
                  placeholder="What's on your mind? Study goals, dreams, or just a doodle in words..."
                  className="w-full h-40 p-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-pink-200 outline-none font-medium text-gray-600 resize-none"
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleMagicBeautify}
                  disabled={!newContent.trim() || isEnhancing}
                  className="absolute bottom-4 right-4 p-3 bg-gradient-to-tr from-purple-400 to-pink-400 text-white rounded-xl shadow-md active:scale-90 disabled:opacity-50 transition-all flex items-center gap-2 text-xs font-bold"
                >
                  {isEnhancing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  Magic Polish
                </button>
              </div>
              <button
                type="submit"
                className="w-full bg-pink-400 text-white py-4 rounded-2xl font-bold shadow-lg shadow-pink-50 hover:bg-pink-500 transition-all"
              >
                Save Sparkle Note
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {notes.length === 0 ? (
          <div className="col-span-full py-20 text-center">
            <div className="text-5xl mb-4">📝</div>
            <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Your notebook is waiting for thoughts</p>
          </div>
        ) : (
          [...notes].reverse().map((note) => (
            <div key={note.id} className={`${note.color} p-6 rounded-[2rem] border-2 shadow-sm transition-all hover:shadow-md group relative`}>
              <button
                onClick={() => onDeleteNote(note.id)}
                className="absolute top-4 right-4 p-2 text-gray-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <h4 className="font-bold text-gray-800 text-lg mb-2">{note.title}</h4>
              <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">{note.content}</p>
              <p className="mt-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                {new Date(note.date).toLocaleDateString()}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NoteManager;
