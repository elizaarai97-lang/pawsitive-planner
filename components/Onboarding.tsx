
import React, { useState } from 'react';
import { AVATARS } from '../constants';
import { UserProfile } from '../types';
import { ArrowRight, Sparkles } from 'lucide-react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [school, setSchool] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0].id);

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else {
      onComplete({
        name,
        school,
        avatar: selectedAvatar,
        streak: 1,
        onboarded: true,
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-[#fff5f7] flex items-center justify-center p-4 z-50">
      <div className="max-w-md w-full bg-white rounded-[2rem] shadow-2xl overflow-hidden border-4 border-white">
        <div className="h-2 bg-pink-100">
          <div 
            className="h-full bg-pink-400 transition-all duration-500" 
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        <div className="p-8">
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-right duration-500">
              <div className="w-20 h-20 bg-pink-100 rounded-3xl flex items-center justify-center mb-6 shadow-inner mx-auto">
                <Sparkles className="w-10 h-10 text-pink-500" />
              </div>
              <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">Pawsitive Planner</h1>
              <p className="text-center text-gray-500 mb-8">Let's turn that study stress into study success! ✨</p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">What's your name?</label>
                  <input
                    type="text"
                    className="w-full p-4 rounded-2xl bg-pink-50 border-2 border-transparent focus:border-pink-300 focus:bg-white transition-all outline-none font-semibold text-gray-700"
                    placeholder="Enter your cute nickname"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">School/College Name?</label>
                  <input
                    type="text"
                    className="w-full p-4 rounded-2xl bg-pink-50 border-2 border-transparent focus:border-pink-300 focus:bg-white transition-all outline-none font-semibold text-gray-700"
                    placeholder="Where do you study?"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-right duration-500">
              <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Pick your study buddy!</h2>
              <p className="text-center text-gray-500 mb-8">This cute pet will cheer you on as you finish tasks.</p>
              
              <div className="grid grid-cols-2 gap-4">
                {AVATARS.map((avatar) => (
                  <button
                    key={avatar.id}
                    onClick={() => setSelectedAvatar(avatar.id)}
                    className={`flex flex-col items-center p-4 rounded-3xl transition-all ${selectedAvatar === avatar.id ? 'bg-pink-100 ring-2 ring-pink-400 scale-105 shadow-md' : 'bg-gray-50 hover:bg-pink-50'}`}
                  >
                    <div className={`p-4 rounded-full mb-2 ${avatar.color}`}>
                      {avatar.icon}
                    </div>
                    <span className="text-sm font-bold text-gray-700">{avatar.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-in fade-in slide-in-from-right duration-500 text-center">
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner text-4xl">
                🌸
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Ready to Bloom?</h2>
              <p className="text-gray-500 mb-8">You're all set, {name}! Let's start crushing those goals with kindness.</p>
              
              <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 text-left mb-8">
                <p className="text-xs text-blue-400 font-bold uppercase tracking-widest mb-2">Pro Tip</p>
                <p className="text-sm text-blue-700 leading-relaxed font-medium">Log your mood daily to see how your stress levels drop as you check off tasks! 📈✨</p>
              </div>
            </div>
          )}

          <button
            disabled={step === 1 && (!name || !school)}
            onClick={handleNext}
            className="w-full mt-8 bg-pink-400 hover:bg-pink-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-2xl font-bold shadow-xl shadow-pink-200 transition-all flex items-center justify-center gap-2 group"
          >
            {step === 3 ? 'Let\'s Go!' : 'Next'}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
