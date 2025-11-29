
import { User } from "../types";
import { saveUserSession, clearUserSession } from "./storageService";

// Mock User Generator
const generateMockUser = (type: 'google' | 'apple'): User => {
  const trialEndDate = Date.now() + (30 * 24 * 60 * 60 * 1000); // 30 Days
  return {
    id: `user-${Date.now()}`,
    name: type === 'google' ? "Amit Cohen" : "Amit C.",
    email: type === 'google' ? "amit.cohen@gmail.com" : "amit@icloud.com",
    avatar: type === 'google' 
        ? "https://ui-avatars.com/api/?name=Amit+Cohen&background=0D9488&color=fff" 
        : "https://ui-avatars.com/api/?name=Amit+C&background=111&color=fff",
    isAdmin: false,
    stats: { 
        goalsCompleted: 0, 
        stepsCompleted: 0, 
        totalFocusTimeHours: 0, 
        currentStreak: 0 
    },
    subscription: { 
        status: 'trial', 
        plan: 'free', 
        trialEndsAt: trialEndDate, 
        currentPeriodEnd: 0 
    }
  };
};

export const loginWithGoogle = async (): Promise<User> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  const user = generateMockUser('google');
  saveUserSession(user);
  return user;
};

export const loginWithApple = async (): Promise<User> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  const user = generateMockUser('apple');
  saveUserSession(user);
  return user;
};

export const logoutUser = async (): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  clearUserSession();
};
