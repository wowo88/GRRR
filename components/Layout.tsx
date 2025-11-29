
import React, { useRef, useEffect, useState } from 'react';
import { Bell, Star, Brain, Zap, Clock, Globe, DollarSign } from 'lucide-react';
import { User, Notification, Language } from '../types';
import { NotificationCenter } from './NotificationCenter';
import { getTrans } from '../translations';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  notifications: Notification[];
  language: Language;
  setLanguage: (lang: Language) => void;
  onLogout: () => void;
  onMarkRead: () => void;
  onOpenFeedback: () => void;
  onOpenProfile: () => void;
  onOpenInsights: () => void;
  onOpenSubscription: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
    children, user, notifications, language, setLanguage, onLogout, onMarkRead, onOpenFeedback, onOpenProfile, onOpenInsights, onOpenSubscription
}) => {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const t = getTrans(language);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Calculate trial days remaining
  const daysRemaining = user?.subscription.status === 'trial' 
    ? Math.ceil((user.subscription.trialEndsAt - Date.now()) / (1000 * 60 * 60 * 24))
    : 0;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {user && (
        <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-xl border-b border-slate-200/60 supports-[backdrop-filter]:bg-white/60">
           <div className="max-w-5xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center shadow-lg shadow-slate-900/20">
                        <span className="text-white font-bold text-lg">L</span>
                    </div>
                    <span className="font-bold text-slate-900 tracking-tight hidden md:block">{t.appName}</span>
                </div>

                <div className="flex items-center gap-3 md:gap-4" ref={notifRef}>
                    
                    {/* Language Toggle */}
                    <button 
                        onClick={() => setLanguage(language === 'en' ? 'he' : 'en')}
                        className="p-2 rounded-full hover:bg-slate-100 text-lg"
                        title={language === 'en' ? "Switch to Hebrew" : "Switch to English"}
                    >
                        {language === 'en' ? '🇺🇸' : '🇮🇱'}
                    </button>

                    {/* Subscription Status Badge */}
                    <button 
                        onClick={onOpenSubscription}
                        className={`hidden sm:flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border hover:scale-105 transition-transform ${
                            user.subscription.status === 'active' 
                            ? 'bg-slate-900 text-white border-slate-900 shadow-md shadow-slate-900/20' 
                            : daysRemaining <= 3 
                                ? 'bg-red-50 text-red-600 border-red-100' 
                                : 'bg-indigo-50 text-indigo-600 border-indigo-100'
                        }`}
                    >
                        {user.subscription.status === 'active' ? (
                            <>
                                <Zap className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                                {t.pro}
                            </>
                        ) : (
                            <>
                                <Clock className="w-3 h-3" />
                                {daysRemaining} {t.trialDays}
                            </>
                        )}
                    </button>
                    
                    <button 
                        onClick={onOpenInsights}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
                        title={t.lifeosBrain}
                    >
                        <Brain className="w-5 h-5" />
                    </button>

                    <button 
                        onClick={onOpenSubscription}
                        className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-full transition-colors"
                        title={t.manageSubscription}
                    >
                        <DollarSign className="w-5 h-5" />
                    </button>

                    <button 
                        onClick={onOpenFeedback}
                        className="p-2 text-slate-400 hover:text-yellow-500 hover:bg-yellow-50 rounded-full transition-colors"
                        title={t.rateExperience}
                    >
                        <Star className="w-5 h-5" />
                    </button>

                    <div className="relative">
                        <button 
                            onClick={() => setIsNotifOpen(!isNotifOpen)}
                            className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors"
                        >
                            <Bell className="w-5 h-5" />
                            {unreadCount > 0 && (
                                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
                            )}
                        </button>
                        <NotificationCenter 
                            isOpen={isNotifOpen} 
                            notifications={notifications} 
                            onClose={() => setIsNotifOpen(false)}
                            onMarkRead={onMarkRead}
                        />
                    </div>

                    <div className={`relative pl-2 border-l border-slate-200 ${language === 'he' ? 'border-l-0 border-r pr-2 pl-0' : ''}`}>
                        <button 
                            onClick={onOpenProfile}
                            className="flex items-center gap-2 py-1 hover:bg-slate-100 rounded-full transition-all group pr-1"
                        >
                            <div className={`hidden md:block ${language === 'he' ? 'text-left ml-2' : 'text-right mr-2'}`}>
                                <div className="text-sm font-medium text-slate-700 group-hover:text-indigo-600 transition-colors">{user.name}</div>
                                <div className="text-[10px] text-slate-400 font-medium">{t.viewProfile}</div>
                            </div>
                            <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-full border-2 border-white shadow-sm object-cover" />
                        </button>
                    </div>
                </div>
           </div>
        </header>
      )}

      <main className="flex-grow px-4 py-6 md:px-8 max-w-5xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
};
