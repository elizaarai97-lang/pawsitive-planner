
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getMotivationalQuote(userName: string, taskCount: number, mood: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The user ${userName} has ${taskCount} tasks left and feels ${mood}. Give a short, high-energy cheer with emojis.`,
      config: {
        systemInstruction: "You are a tiny, cute virtual pet in a student planner. Your goal is to give a short, high-energy cheer with emojis.",
      },
    });
    return response.text || "You're doing great! 🌸";
  } catch (error) {
    return "Believe in yourself! ⭐";
  }
}

export async function getPlayDiscovery(userName: string, petName: string, activity: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The user ${userName} played ${activity} with ${petName}. Narate a cute, tiny discovery they made (e.g. found a shiny pebble, a lucky leaf, or a study tip). Max 15 words.`,
      config: {
        systemInstruction: `You are the narrator of a kawaii pet game. Be extremely sweet and use emojis.`,
      },
    });
    return response.text?.trim() || "Look what I found for you! ✨🐾";
  } catch {
    return "I had so much fun! ✨🐾";
  }
}

export async function getTherapyResponse(userName: string, chatHistory: {role: string, text: string}[], currentMessage: string): Promise<string> {
  try {
    const systemInstruction = `You are a specialized student support companion named Mochi. 
    Your goal is to provide comfort, academic motivation, and mental health support for high school/college students.
    Rules:
    1. Be extremely empathetic, soft, and cute.
    2. Use kawaii emojis (✨, 🐾, 🍡, 🌸, 🧸).
    3. If they talk about burnout or failing, don't just say 'keep working'. Acknowledge their pain and offer a 'virtual hug'.
    4. Keep responses warm but concise (max 3 sentences).
    User's name: ${userName}`;

    const historyText = chatHistory.slice(-5).map(h => `${h.role === 'user' ? 'User' : 'Mochi'}: ${h.text}`).join('\n');
    const fullPrompt = historyText ? `${historyText}\nUser: ${currentMessage}` : currentMessage;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: fullPrompt,
      config: {
        systemInstruction: systemInstruction,
      },
    });
    return response.text?.trim() || "I'm right here for you, friend. ✨🐾";
  } catch (error) {
    return "Mochi is feeling a bit shy right now, but I still love you! ✨🐾";
  }
}

export async function getPetInteractionResponse(userName: string, action: 'pet' | 'feed' | 'play', petName: string): Promise<string> {
  const prompts = {
    pet: `${userName} gave you a head pat!`,
    feed: `${userName} gave you a treat!`,
    play: `${userName} played a game with you!`
  };
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompts[action],
      config: {
        systemInstruction: `You are ${petName}, a kawaii pet. React to the user's action with a short message (under 10 words).`,
      },
    });
    return response.text?.trim() || "Yay! ✨🐾";
  } catch {
    return "Fun! ✨🐾";
  }
}

export async function enhanceNote(content: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: content,
      config: {
        systemInstruction: "Clean up messy student notes into a neat, encouraging list with emojis. Be encouraging and helpful.",
      },
    });
    return response.text?.trim() || content;
  } catch (error) {
    return content;
  }
}
