
import React from 'react';
import { Language, User } from '../types';
import { X, Trophy, Zap, User as UserIcon, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import { getTrans } from '../translations';

interface UserProfileModalProps {
  user: User;
  onClose: () => void;
  onLogout: () => void;
  language: Language;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ user, onClose, onLogout, language }) => {
  const t = getTrans(language);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden relative"
      >
        {/* Background Header */}
        <div className="h-32 bg-gradient-to-r from-indigo-500 to-purple-600 relative">
            <button onClick={onClose} className={`absolute top-4 ${language === 'he' ? 'left-4' : 'right-4'} p-2 bg-black/10 hover:bg-black/20 rounded-full text-white transition-colors`}>
                <X className="w-5 h-5" />
            </button>
        </div>

        <div className="px-8 pb-8">
            {/* Avatar */}
            <div className="relative -mt-16 mb-6 flex justify-center">
                <div className="p-1.5 bg-white rounded-full shadow-lg">
                    <img src={user.avatar} alt={user.name} className="w-28 h-28 rounded-full object-cover border-4 border-slate-50" />
                </div>
            </div>

            {/* User Info */}
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-slate-900">{user.name}</h2>
                <div className="flex items-center justify-center gap-1.5 text-slate-500 mt-1">
                    <Mail className="w-4 h-4" />
                    <span className="text-sm font-medium">{user.email}</span>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center">
                    <div className="p-2 bg-green-100 text-green-600 rounded-full mb-2">
                        <Trophy className="w-5 h-5" />
                    </div>
                    <span className="text-2xl font-bold text-slate-900">{user.stats.goalsCompleted}</span>
                    <span className="text-xs text-slate-500 font-medium uppercase tracking-wide">{t.goalsCrushed}</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center">
                    <div className="p-2 bg-amber-100 text-amber-600 rounded-full mb-2">
                        <Zap className="w-5 h-5" />
                    </div>
                    <span className="text-2xl font-bold text-slate-900">{user.stats.stepsCompleted}</span>
                    <span className="text-xs text-slate-500 font-medium uppercase tracking-wide">{t.stepsDone}</span>
                </div>
            </div>

            {/* Account Actions */}
            <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                    <div className="flex items-center gap-3">
                        <UserIcon className="w-5 h-5 text-indigo-600" />
                        <span className="text-sm font-medium text-indigo-900">{t.accountStatus}</span>
                    </div>
                    <span className="px-3 py-1 bg-white text-indigo-600 text-xs font-bold rounded-full shadow-sm">{t.activeMember}</span>
                </div>

                <button 
                    onClick={onLogout}
                    className="w-full py-3.5 rounded-xl bg-white border border-slate-200 text-red-500 font-medium hover:bg-red-50 hover:border-red-100 transition-colors"
                >
                    {t.signOut}
                </button>
            </div>
        </div>
      </motion.div>
    </div>
  );
};
