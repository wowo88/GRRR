
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Onboarding } from './components/Onboarding';
import { RoadmapView } from './components/RoadmapView';
import { LoginView } from './components/LoginView';
import { AdminDashboard } from './components/AdminDashboard';
import { FeedbackModal } from './components/FeedbackModal';
import { UserProfileModal } from './components/UserProfileModal';
import { UserInsightsModal } from './components/UserInsightsModal';
import { SubscriptionModal } from './components/SubscriptionModal';
import { Goal, User, Notification, NodeStatus, Language } from './types';
import { getStoredGoal, saveGoal, clearGoal, getUserSession, clearUserSession, getNotifications, saveNotifications, saveUserSession } from './services/storageService';
import { logoutUser } from './services/authService';
import { Toaster, toast } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';
import { getTrans } from './translations';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentGoal, setCurrentGoal] = useState<Goal | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showInsights, setShowInsights] = useState(false);
  const [showSubscription, setShowSubscription] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [language, setLanguage] = useState<Language>('en');
  
  const t = getTrans(language);

  // Init
  useEffect(() => {
    const storedUser = getUserSession();
    if (storedUser) {
        setUser(storedUser);
    }

    const storedGoal = getStoredGoal();
    if (storedGoal) setCurrentGoal(storedGoal);

    const storedNotifs = getNotifications();
    setNotifications(storedNotifs);

    setLoading(false);
  }, []);

  // Language Direction
  useEffect(() => {
    document.dir = language === 'he' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  // Subscription Check logic
  useEffect(() => {
    if (user && user.subscription.status === 'trial') {
        const now = Date.now();
        if (now > user.subscription.trialEndsAt) {
            setShowSubscription(true);
        }
    }
  }, [user]);

  // Push Notifications Simulation
  useEffect(() => {
    if (!user || !currentGoal) return;
    const messages = [
        { title: "Keep going!", msg: "Users who complete steps before 10 AM are 40% more successful." },
        { title: "Momentum check", msg: "You're on a roll. Don't break the chain." },
        { title: "Community Update", msg: "14 others completed similar milestones today." },
    ];

    const interval = setInterval(() => {
        if (Math.random() > 0.8) {
            const randomMsg = messages[Math.floor(Math.random() * messages.length)];
            const newNotif: Notification = {
                id: Date.now().toString(),
                title: randomMsg.title,
                message: randomMsg.msg,
                type: 'info',
                timestamp: Date.now(),
                read: false
            };
            const updatedNotifs = [newNotif, ...notifications];
            setNotifications(updatedNotifs);
            saveNotifications(updatedNotifs);
            toast(randomMsg.msg, { icon: '🔔' });
        }
    }, 45000); 
    return () => clearInterval(interval);
  }, [user, currentGoal, notifications]);

  const handleGoalCreated = (goal: Goal) => {
    setCurrentGoal(goal);
    saveGoal(goal);
    const notif: Notification = {
        id: Date.now().toString(),
        title: "Journey Started",
        message: `Good luck with "${goal.title}". You got this.`,
        type: 'success',
        timestamp: Date.now(),
        read: false
    };
    setNotifications([notif, ...notifications]);
    saveNotifications([notif, ...notifications]);
  };

  const handleGoalUpdate = (updatedGoal: Goal) => {
    setCurrentGoal(updatedGoal);
    saveGoal(updatedGoal);
    if (user) {
        const completedNodes = updatedGoal.nodes.filter(n => n.status === NodeStatus.COMPLETED).length;
        const updatedUser = {
            ...user,
            stats: {
                ...user.stats,
                stepsCompleted: completedNodes
            }
        };
        setUser(updatedUser);
        saveUserSession(updatedUser);
    }
  };

  const handleReset = () => {
    clearGoal();
    setCurrentGoal(null);
  };

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    setCurrentGoal(null);
    setShowProfile(false);
    setShowInsights(false);
  };

  const handleUpgrade = () => {
    if (user) {
        const updatedUser: User = {
            ...user,
            subscription: {
                ...user.subscription,
                status: 'active',
                plan: 'pro_monthly',
                currentPeriodEnd: Date.now() + (30 * 24 * 60 * 60 * 1000)
            }
        };
        setUser(updatedUser);
        saveUserSession(updatedUser);
        setShowSubscription(false);
    }
  };

  const markAllRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    saveNotifications(updated);
  };

  if (loading) return null;

  // 1. Login Screen
  if (!user) {
    return (
        <>
            <Toaster position="top-center" />
            <LoginView onLogin={(u) => setUser(u)} language={language} setLanguage={setLanguage} />
        </>
    );
  }

  // 2. Admin View
  if (user.isAdmin) {
    return (
        <>
            <Toaster position="top-center" />
            <AdminDashboard onLogout={handleLogout} user={user} language={language} />
        </>
    );
  }

  const isTrialExpired = user.subscription.status === 'trial' && Date.now() > user.subscription.trialEndsAt;

  // 3. Main App View
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans" dir={language === 'he' ? 'rtl' : 'ltr'}>
      <Toaster position="top-center" toastOptions={{
        style: {
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(10px)',
            color: '#0f172a',
            borderRadius: '1rem',
            border: '1px solid rgba(255,255,255,0.5)',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
        }
      }} />
      
      <Layout 
        user={user} 
        notifications={notifications} 
        language={language}
        setLanguage={setLanguage}
        onLogout={handleLogout}
        onMarkRead={markAllRead}
        onOpenFeedback={() => setShowFeedback(true)}
        onOpenProfile={() => setShowProfile(true)}
        onOpenInsights={() => setShowInsights(true)}
        onOpenSubscription={() => setShowSubscription(true)}
      >
        <AnimatePresence mode="wait">
          {!currentGoal ? (
            <motion.div
              key="onboarding"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Onboarding onGoalCreated={handleGoalCreated} language={language} />
            </motion.div>
          ) : (
            <motion.div
              key="roadmap"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <RoadmapView 
                goal={currentGoal} 
                language={language}
                onUpdate={handleGoalUpdate}
                onReset={handleReset}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </Layout>

      {/* Feedback Modal */}
      <AnimatePresence>
        {showFeedback && (
            <FeedbackModal user={user} onClose={() => setShowFeedback(false)} language={language} />
        )}
      </AnimatePresence>

      {/* User Profile Modal */}
      <AnimatePresence>
        {showProfile && (
            <UserProfileModal 
                user={user} 
                language={language}
                onClose={() => setShowProfile(false)} 
                onLogout={handleLogout}
            />
        )}
      </AnimatePresence>

       {/* User Insights Modal */}
      <AnimatePresence>
        {showInsights && (
            <UserInsightsModal 
                user={user} 
                currentGoal={currentGoal}
                language={language}
                onClose={() => setShowInsights(false)} 
            />
        )}
      </AnimatePresence>

      {/* Subscription Paywall (Forced if expired, manual otherwise) */}
      <AnimatePresence>
        {(showSubscription || isTrialExpired) && (
             <SubscriptionModal 
                user={user}
                isOpen={true}
                language={language}
                onUpgrade={handleUpgrade}
                isForced={isTrialExpired}
                onClose={() => setShowSubscription(false)}
             />
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
