
export type Language = 'en' | 'he';

export enum NodeStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  STUCK = 'STUCK'
}

export enum GoalStatus {
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  DESPERATE = 'DESPERATE',
  ADJUSTED = 'ADJUSTED'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface RoadmapNode {
  id: string;
  title: string;
  description: string;
  durationEstimate: string;
  deliverables: string[];
  tips: string[];
  status: NodeStatus;
  isExpanded?: boolean;
  chatHistory: ChatMessage[];
}

export interface Goal {
  id: string;
  title: string;
  createdAt: number;
  status: GoalStatus;
  nodes: RoadmapNode[];
  streakDays: number;
  lastActive: number;
  pivotHistory: string[]; // Track the chain of goals: ["CS Degree", "Associate Degree"]
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'warning' | 'info' | 'alert';
  timestamp: number;
  read: boolean;
}

export interface UserStats {
  goalsCompleted: number;
  stepsCompleted: number;
  totalFocusTimeHours: number;
  currentStreak: number;
}

export interface Subscription {
  status: 'trial' | 'active' | 'past_due' | 'canceled';
  plan: 'free' | 'pro_monthly';
  trialEndsAt: number;
  currentPeriodEnd: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  isAdmin: boolean;
  stats: UserStats;
  subscription: Subscription;
  passcode?: string;
}

export interface Feedback {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  timestamp: number;
}

export interface UserInsight {
  resilienceScore: number; // 0-100
  strengths: string[];
  weaknesses: string[];
  strategicTips: string[]; // Long term advice
  psychologicalProfile: string; // A short paragraph summary
}