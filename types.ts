
export type Priority = 'low' | 'medium' | 'high';
export type AppTheme = 'pink' | 'blue' | 'purple' | 'green';

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  priority: Priority;
  completed: boolean;
  notes?: string;
}

export interface MoodLog {
  id: string;
  date: string;
  emoji: string;
  note: string;
  value: number; 
}

export interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
  color: string;
}

export interface PetStats {
  love: number;
  hunger: number;
  energy: number;
  level: number;
  exp: number;
  lastFed: string;
}

export interface PetItem {
  id: string;
  name: string;
  emoji: string;
  cost: number;
  effect: { hunger?: number; love?: number; energy?: number };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface UserSettings {
  theme: AppTheme;
  soundsEnabled: boolean;
  hapticsEnabled: boolean;
}

export interface UserProfile {
  name: string;
  school: string;
  avatar: string;
  profilePic?: string;
  streak: number;
  onboarded: boolean;
}

export interface AppState {
  user: UserProfile;
  tasks: Task[];
  moods: MoodLog[];
  notes: Note[];
  petStats: PetStats;
  petCoins: number;
  inventory: string[]; // List of PetItem IDs
  chatHistory: ChatMessage[];
  focusMinutes: number;
  settings: UserSettings;
}
