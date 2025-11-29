
import { Goal, Feedback, Notification, User } from "../types";

const STORAGE_KEY_GOAL = 'pathfinder_active_goal';
const STORAGE_KEY_FEEDBACK = 'pathfinder_feedback';
const STORAGE_KEY_NOTIFS = 'pathfinder_notifications';
const STORAGE_KEY_USER = 'pathfinder_user';

// Goal Storage
export const saveGoal = (goal: Goal): void => {
  localStorage.setItem(STORAGE_KEY_GOAL, JSON.stringify(goal));
};

export const getStoredGoal = (): Goal | null => {
  const stored = localStorage.getItem(STORAGE_KEY_GOAL);
  return stored ? JSON.parse(stored) : null;
};

export const clearGoal = (): void => {
  localStorage.removeItem(STORAGE_KEY_GOAL);
};

// Feedback Storage
export const saveFeedback = (feedback: Feedback): void => {
  const existing = getFeedback();
  const updated = [feedback, ...existing];
  localStorage.setItem(STORAGE_KEY_FEEDBACK, JSON.stringify(updated));
};

export const getFeedback = (): Feedback[] => {
  const stored = localStorage.getItem(STORAGE_KEY_FEEDBACK);
  return stored ? JSON.parse(stored) : [];
};

// Notification Storage
export const saveNotifications = (notifs: Notification[]): void => {
  localStorage.setItem(STORAGE_KEY_NOTIFS, JSON.stringify(notifs));
};

export const getNotifications = (): Notification[] => {
  const stored = localStorage.getItem(STORAGE_KEY_NOTIFS);
  return stored ? JSON.parse(stored) : [];
};

// User Session (Mock)
export const saveUserSession = (user: User): void => {
  localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
};

export const getUserSession = (): User | null => {
  const stored = localStorage.getItem(STORAGE_KEY_USER);
  return stored ? JSON.parse(stored) : null;
};

export const clearUserSession = (): void => {
  localStorage.removeItem(STORAGE_KEY_USER);
};
