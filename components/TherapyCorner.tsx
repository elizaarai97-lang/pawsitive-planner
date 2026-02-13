
import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Heart, Loader2 } from 'lucide-react';
import { ChatMessage } from '../types';
import { getTherapyResponse } from '../services/geminiService';

interface TherapyCornerProps {
  userName: string;
  history: ChatMessage[];
  onSendMessage: (text: string, response: string) => void;
}

const TherapyCorner: React.FC<TherapyCornerProps> = ({ userName, history, onSendMessage }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [history, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input;
    setInput('');
    setIsLoading(true);

    const response = await getTherapyResponse(userName, history.map(h => ({ role: h.role, text: h.text })), userText);
    onSendMessage(userText, response);
    setIsLoading(false);
    if ('vibrate' in navigator) navigator.vibrate(10);
  };

  return (
    <div className="max-w-3xl mx-auto h-[calc(100vh-180px)] flex flex-col bg-white/40 backdrop-blur-md rounded-[3rem] border border-white/50 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
      <div className="p-6 bg-pink-400 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
            <Heart className="w-6 h-6 fill-white" />
          </div>
          <div>
            <h2 className="font-bold text-lg">Healing Corner</h2>
            <p className="text-[10px] uppercase font-black tracking-widest opacity-80">Safe & Cozy Chat</p>
          </div>
        </div>
        <Sparkles className="w-6 h-6 animate-pulse" />
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
        {history.length === 0 && (
          <div className="text-center py-12">
            <div className="text-5xl mb-4">🧸</div>
            <p className="text-gray-500 font-bold">"Hi {userName}, I'm Mochi. Hard day? Let's talk about it..."</p>
          </div>
        )}
        {history.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-[1.5rem] shadow-sm text-sm font-medium leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-pink-400 text-white rounded-br-none' 
                : 'bg-white text-gray-700 rounded-bl-none border border-pink-50'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/60 p-4 rounded-[1.5rem] rounded-bl-none border border-pink-50 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-pink-400" />
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Mochi is thinking...</span>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-6 bg-white/80 border-t border-pink-50 flex gap-3">
        <input
          type="text"
          placeholder="Vent, dream, or just say hi..."
          className="flex-1 p-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-pink-200 outline-none font-medium text-gray-700"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="p-4 bg-pink-400 text-white rounded-2xl shadow-lg shadow-pink-100 active:scale-90 transition-all disabled:opacity-50"
        >
          <Send className="w-6 h-6" />
        </button>
      </form>
    </div>
  );
};

export default TherapyCorner;
