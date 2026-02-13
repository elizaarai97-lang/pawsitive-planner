
import React, { useState } from 'react';
import { AVATARS } from '../constants';
import { PetStats, PetItem } from '../types';
import { Heart, Utensils, Gamepad2, Sparkles, Coins, ShoppingBag, X, Trophy } from 'lucide-react';
import { getPetInteractionResponse, getPlayDiscovery } from '../services/geminiService';
import confetti from 'canvas-confetti';

interface PetWidgetProps {
  avatarId: string;
  userName: string;
  stats: PetStats;
  coins: number;
  onUpdateStats: (newStats: PetStats) => void;
  onUpdateCoins: (amount: number) => void;
  message?: string;
}

const PET_SHOP_ITEMS: PetItem[] = [
  { id: 'milk', name: 'Strawberry Milk', emoji: '🍓🥛', cost: 10, effect: { hunger: 20, love: 5 } },
  { id: 'cake', name: 'Fluffy Mochi', emoji: '🍡', cost: 25, effect: { hunger: 40, love: 10, energy: 5 } },
  { id: 'toy', name: 'Catnip Ball', emoji: '🎾', cost: 50, effect: { love: 25, energy: 10 } },
  { id: 'gold', name: 'Golden Cookie', emoji: '✨🍪', cost: 100, effect: { hunger: 100, love: 50, energy: 50 } },
];

const PetWidget: React.FC<PetWidgetProps> = ({ avatarId, userName, stats, coins, onUpdateStats, onUpdateCoins, message }) => {
  const [localMsg, setLocalMsg] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [showPlayMenu, setShowPlayMenu] = useState(false);
  const avatar = AVATARS.find(a => a.id === avatarId) || AVATARS[0];

  const handleLevelUp = (newExp: number, currentLevel: number) => {
    const expNeeded = currentLevel * 100;
    if (newExp >= expNeeded) {
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
      return { level: currentLevel + 1, exp: newExp - expNeeded };
    }
    return { level: currentLevel, exp: newExp };
  };

  const handleInteraction = async (action: 'pet' | 'feed' | 'play', activityName?: string) => {
    setIsAnimating(true);
    if ('vibrate' in navigator) navigator.vibrate([20, 40]);

    let newStats = { ...stats };
    let expGain = 5;

    if (action === 'pet') {
      newStats.love = Math.min(100, stats.love + 5);
      expGain = 10;
    }
    
    if (action === 'play') {
      setShowPlayMenu(false);
      newStats.energy = Math.max(0, stats.energy - 20);
      newStats.love = Math.min(100, stats.love + 15);
      expGain = 25;

      // Chance to find coins
      if (Math.random() > 0.7) {
        const found = Math.floor(Math.random() * 5) + 2;
        onUpdateCoins(coins + found);
        setLocalMsg(`Look! I found ${found} coins while playing! 🪙✨`);
      } else {
        const discovery = await getPlayDiscovery(userName, avatar.label, activityName || 'games');
        setLocalMsg(discovery);
      }
    }

    const { level, exp } = handleLevelUp(stats.exp + expGain, stats.level);
    onUpdateStats({ ...newStats, level, exp });

    if (action !== 'play') {
      const aiMsg = await getPetInteractionResponse(userName, action, avatar.label);
      setLocalMsg(aiMsg);
    }
    
    setTimeout(() => {
      setIsAnimating(false);
      setTimeout(() => setLocalMsg(null), 5000);
    }, 1000);
  };

  const buyItem = (item: PetItem) => {
    if (coins < item.cost) return;
    onUpdateCoins(coins - item.cost);
    
    let newStats = { ...stats };
    if (item.effect.hunger) newStats.hunger = Math.min(100, stats.hunger + item.effect.hunger);
    if (item.effect.love) newStats.love = Math.min(100, stats.love + item.effect.love);
    if (item.effect.energy) newStats.energy = Math.min(100, stats.energy + item.effect.energy);
    
    const { level, exp } = handleLevelUp(stats.exp + 15, stats.level);
    onUpdateStats({ ...newStats, level, exp, lastFed: new Date().toISOString() });
    
    setLocalMsg(`Yummy! ${item.name} is my favorite! ${item.emoji}💖`);
    setShowShop(false);
    confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
  };

  const Meter = ({ icon: Icon, value, color, label }: { icon: any, value: number, color: string, label: string }) => (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-gray-400 px-1">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="flex items-center gap-2 w-full">
        <Icon className={`w-3 h-3 ${color.replace('bg-', 'text-')}`} />
        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden border border-gray-50 shadow-inner">
          <div 
            className={`h-full ${color} transition-all duration-700 ease-out`} 
            style={{ width: `${value}%` }}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-white/80 backdrop-blur-md p-6 rounded-[3rem] border-2 border-pink-100 kawaii-shadow relative overflow-hidden">
      
      {/* Level and Coins Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="bg-pink-100/50 px-4 py-1.5 rounded-2xl flex items-center gap-2 border border-pink-200 shadow-sm">
          <Trophy className="w-4 h-4 text-pink-500" />
          <span className="text-[10px] font-black text-pink-600 uppercase tracking-widest">Friendship Lv.{stats.level}</span>
        </div>
        <div className="bg-yellow-100/50 px-4 py-1.5 rounded-2xl flex items-center gap-2 border border-yellow-200 shadow-sm">
          <Coins className="w-4 h-4 text-yellow-500" />
          <span className="text-[10px] font-black text-yellow-700 uppercase tracking-widest">{coins}</span>
        </div>
      </div>

      <div className="flex flex-col items-center">
        {/* Pet Display Area */}
        <div className="relative mb-6">
          {(localMsg || message) && (
            <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-56 animate-in fade-in zoom-in duration-300 z-10">
              <div className="bg-white p-4 rounded-[1.5rem] shadow-2xl border-2 border-pink-50 text-[11px] font-bold text-gray-700 leading-tight relative">
                {localMsg || message}
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-b-2 border-r-2 border-pink-50 rotate-45"></div>
              </div>
            </div>
          )}
          
          <div className={`p-10 rounded-full ${avatar.color} shadow-inner transition-transform duration-300 ${isAnimating ? 'scale-110 rotate-12' : 'animate-float'}`}>
            {React.cloneElement(avatar.icon as React.ReactElement, { className: 'w-16 h-16 text-gray-700' })}
          </div>
          
          {isAnimating && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="w-20 h-20 text-yellow-300 animate-ping opacity-50" />
            </div>
          )}
        </div>

        {/* Stats Meters */}
        <div className="w-full space-y-3 mb-8 px-2">
          <Meter icon={Heart} value={stats.love} color="bg-pink-400" label="Love" />
          <Meter icon={Utensils} value={stats.hunger} color="bg-orange-300" label="Fullness" />
          <Meter icon={Gamepad2} value={stats.energy} color="bg-blue-400" label="Energy" />
        </div>

        {/* Interaction Buttons */}
        <div className="flex gap-4 w-full px-2">
          <button 
            onClick={() => handleInteraction('pet')}
            className="flex-1 p-4 bg-pink-50 text-pink-500 rounded-2xl hover:bg-pink-100 active:scale-90 transition-all border border-pink-100 flex flex-col items-center gap-1 shadow-sm"
          >
            <Heart className="w-5 h-5 fill-current" />
            <span className="text-[8px] font-black uppercase">Pet</span>
          </button>
          
          <button 
            onClick={() => setShowShop(true)}
            className="flex-1 p-4 bg-orange-50 text-orange-500 rounded-2xl hover:bg-orange-100 active:scale-90 transition-all border border-orange-100 flex flex-col items-center gap-1 shadow-sm"
          >
            <ShoppingBag className="w-5 h-5" />
            <span className="text-[8px] font-black uppercase">Feed</span>
          </button>
          
          <button 
            onClick={() => setShowPlayMenu(true)}
            disabled={stats.energy < 20}
            className={`flex-1 p-4 rounded-2xl transition-all border flex flex-col items-center gap-1 shadow-sm ${stats.energy < 20 ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed' : 'bg-blue-50 text-blue-500 hover:bg-blue-100 active:scale-90 border-blue-100'}`}
          >
            <Gamepad2 className="w-5 h-5" />
            <span className="text-[8px] font-black uppercase">Play</span>
          </button>
        </div>
      </div>

      {/* SHOP MODAL */}
      {showShop && (
        <div className="absolute inset-0 z-50 bg-white/95 backdrop-blur-md p-6 flex flex-col animate-in slide-in-from-bottom-full duration-500 rounded-[3rem]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-black text-gray-700 uppercase tracking-widest flex items-center gap-2">
              <ShoppingBag className="text-orange-400" /> Treat Shop
            </h3>
            <button onClick={() => setShowShop(false)} className="p-2 text-gray-400 hover:text-gray-600"><X /></button>
          </div>
          
          <div className="space-y-3 overflow-y-auto">
            {PET_SHOP_ITEMS.map(item => (
              <button
                key={item.id}
                disabled={coins < item.cost}
                onClick={() => buyItem(item)}
                className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all active:scale-[0.98] ${coins >= item.cost ? 'bg-white border-pink-100 hover:border-pink-300 shadow-sm' : 'bg-gray-50 border-gray-100 opacity-60'}`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{item.emoji}</span>
                  <div className="text-left">
                    <p className="text-xs font-black text-gray-700">{item.name}</p>
                    <p className="text-[9px] text-gray-400 font-bold">Heals hunger & love</p>
                  </div>
                </div>
                <div className="bg-yellow-50 px-3 py-1 rounded-full border border-yellow-100 flex items-center gap-1">
                  <span className="text-[10px] font-black text-yellow-600">{item.cost}</span>
                  <Coins className="w-3 h-3 text-yellow-500" />
                </div>
              </button>
            ))}
          </div>
          <div className="mt-auto pt-4 text-center">
            <p className="text-[9px] font-bold text-gray-400 uppercase">Complete tasks to earn more coins! 🪙</p>
          </div>
        </div>
      )}

      {/* PLAY MENU MODAL */}
      {showPlayMenu && (
        <div className="absolute inset-0 z-50 bg-white/95 backdrop-blur-md p-6 flex flex-col animate-in slide-in-from-bottom-full duration-500 rounded-[3rem]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-black text-gray-700 uppercase tracking-widest flex items-center gap-2">
              <Gamepad2 className="text-blue-400" /> Let's Play!
            </h3>
            <button onClick={() => setShowPlayMenu(false)} className="p-2 text-gray-400 hover:text-gray-600"><X /></button>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            <button
              onClick={() => handleInteraction('play', 'Fetch with a lucky leaf')}
              className="p-6 bg-blue-50 border-2 border-blue-100 rounded-[2rem] hover:bg-blue-100 transition-all group flex flex-col items-center gap-2"
            >
              <span className="text-3xl group-hover:animate-bounce">🎾</span>
              <p className="font-black text-blue-700 text-sm">Fetch</p>
              <p className="text-[10px] text-blue-400 font-bold uppercase">Great XP Booster</p>
            </button>
            
            <button
              onClick={() => handleInteraction('play', 'Hide and Seek in the garden')}
              className="p-6 bg-purple-50 border-2 border-purple-100 rounded-[2rem] hover:bg-purple-100 transition-all group flex flex-col items-center gap-2"
            >
              <span className="text-3xl group-hover:animate-bounce">🙈</span>
              <p className="font-black text-purple-700 text-sm">Hide & Seek</p>
              <p className="text-[10px] text-purple-400 font-bold uppercase">High Chance for Coins</p>
            </button>

            <button
              onClick={() => handleInteraction('play', 'Dance party with lo-fi beats')}
              className="p-6 bg-pink-50 border-2 border-pink-100 rounded-[2rem] hover:bg-pink-100 transition-all group flex flex-col items-center gap-2"
            >
              <span className="text-3xl group-hover:animate-bounce">💃</span>
              <p className="font-black text-pink-700 text-sm">Dance Party</p>
              <p className="text-[10px] text-pink-400 font-bold uppercase">Low Energy Use</p>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PetWidget;
