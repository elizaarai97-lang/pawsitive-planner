
import React from 'react';
import { Cat, Dog, Rabbit, Bird, Ghost } from 'lucide-react';

export const AVATARS = [
  { id: 'cat', icon: <Cat className="w-8 h-8" />, label: 'Mochi the Cat', color: 'bg-pink-100' },
  { id: 'dog', icon: <Dog className="w-8 h-8" />, label: 'Puddles the Pup', color: 'bg-blue-100' },
  { id: 'rabbit', icon: <Rabbit className="w-8 h-8" />, label: 'Bunny Hop', color: 'bg-purple-100' },
  { id: 'bird', icon: <Bird className="w-8 h-8" />, label: 'Pip the Pip', color: 'bg-yellow-100' },
  { id: 'ghost', icon: <Ghost className="w-8 h-8" />, label: 'Spooky Cute', color: 'bg-gray-100' },
];

export const MOODS = [
  { emoji: '🌸', label: 'Amazing', value: 5, color: 'text-pink-500' },
  { emoji: '✨', label: 'Good', value: 4, color: 'text-yellow-500' },
  { emoji: '🍃', label: 'Neutral', value: 3, color: 'text-green-500' },
  { emoji: '☁️', label: 'Tired', value: 2, color: 'text-blue-500' },
  { emoji: '🌧️', label: 'Stressed', value: 1, color: 'text-purple-500' },
];

export const THEME_CONFIGS = {
  pink: {
    gradient: 'from-[#ffd1dc] to-[#b3e5fc]',
    accent: 'bg-pink-400',
    accentText: 'text-pink-500',
    ring: 'focus:ring-pink-300'
  },
  blue: {
    gradient: 'from-[#e0f7fa] to-[#80deea]',
    accent: 'bg-blue-400',
    accentText: 'text-blue-500',
    ring: 'focus:ring-blue-300'
  },
  purple: {
    gradient: 'from-[#f3e5f5] to-[#ce93d8]',
    accent: 'bg-purple-400',
    accentText: 'text-purple-500',
    ring: 'focus:ring-purple-300'
  },
  green: {
    gradient: 'from-[#e8f5e9] to-[#a5d6a7]',
    accent: 'bg-green-400',
    accentText: 'text-green-500',
    ring: 'focus:ring-green-300'
  }
};

export const PASTEL_GRADIENTS = {
  primary: 'from-[#ffd1dc] to-[#b3e5fc]',
  secondary: 'from-[#e1bee7] to-[#ffecb3]',
  warm: 'from-[#ffccbc] to-[#fff9c4]',
};
