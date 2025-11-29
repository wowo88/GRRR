
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X, Brain, TrendingUp, Zap, AlertCircle, Lightbulb, Loader2 } from 'lucide-react';
import { User, Goal, UserInsight, Language } from '../types';
import { generateUserInsights } from '../services/geminiService';
import { getTrans } from '../translations';

interface UserInsightsModalProps {
  user: User;
  currentGoal: Goal | null;
  onClose: () => void;
  language: Language;
}

export const UserInsightsModal: React.FC<UserInsightsModalProps> = ({ user, currentGoal, onClose, language }) => {
  const [insight, setInsight] = useState<UserInsight | null>(null);
  const [loading, setLoading] = useState(true);
  const t = getTrans(language);

  useEffect(() => {
    const fetchInsights = async () => {
      const data = await generateUserInsights(currentGoal, user.stats, language);
      setInsight(data);
      setLoading(false);
    };
    fetchInsights();
  }, [user, currentGoal, language]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-lg">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white/90 backdrop-blur-xl w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-white/50"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white/40">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-500/30">
              <Brain className="w-6 h-6" />
            </div>
            <div>
                <h2 className="text-xl font-bold text-slate-900">{t.lifeosBrain}</h2>
                <p className="text-xs text-slate-500 font-medium">{t.aiAnalysis}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-grow overflow-y-auto p-6 md:p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 space-y-4">
              <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
              <p className="text-slate-500 animate-pulse">{t.analyzing}</p>
            </div>
          ) : insight ? (
            <div className="space-y-8">
              
              {/* Top Row: Resilience & Profile */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Resilience Score Card */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-blue-500"></div>
                    <span className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">{t.resilienceScore}</span>
                    <div className="relative">
                        <svg className="w-32 h-32 transform -rotate-90">
                            <circle cx="64" cy="64" r="60" stroke="#f1f5f9" strokeWidth="8" fill="transparent" />
                            <circle cx="64" cy="64" r="60" stroke="#4f46e5" strokeWidth="8" fill="transparent" strokeDasharray={377} strokeDashoffset={377 - (377 * insight.resilienceScore) / 100} className="transition-all duration-1000 ease-out" />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-slate-900">
                            {insight.resilienceScore}
                        </span>
                    </div>
                    <p className="mt-4 text-sm text-slate-500 px-4">
                        {t.resilienceDesc}
                    </p>
                </div>

                {/* Profile Summary */}
                <div className="md:col-span-2 bg-indigo-50 p-8 rounded-3xl border border-indigo-100 flex flex-col justify-center">
                    <h3 className="text-lg font-bold text-indigo-900 mb-3 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5" />
                        {t.psychProfile}
                    </h3>
                    <p className="text-indigo-800/80 leading-relaxed text-lg">
                        "{insight.psychologicalProfile}"
                    </p>
                </div>
              </div>

              {/* Bento Grid: Strengths, Weaknesses, Tips */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {/* Strengths */}
                 <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <Zap className="w-5 h-5 text-amber-500" />
                        {t.keyStrengths}
                    </h4>
                    <ul className="space-y-3">
                        {insight.strengths.map((s, i) => (
                            <li key={i} className="flex items-center gap-3 text-slate-600 text-sm">
                                <span className="w-1.5 h-1.5 bg-amber-400 rounded-full"></span>
                                {s}
                            </li>
                        ))}
                    </ul>
                 </div>

                 {/* Growth Areas */}
                 <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-red-500" />
                        {t.growthAreas}
                    </h4>
                    <ul className="space-y-3">
                        {insight.weaknesses.map((w, i) => (
                            <li key={i} className="flex items-center gap-3 text-slate-600 text-sm">
                                <span className="w-1.5 h-1.5 bg-red-400 rounded-full"></span>
                                {w}
                            </li>
                        ))}
                    </ul>
                 </div>
              </div>

              {/* Strategic Advice */}
              <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl shadow-slate-900/20">
                  <h4 className="font-bold text-xl mb-6 flex items-center gap-3">
                      <Lightbulb className="w-6 h-6 text-yellow-300" />
                      {t.strategicAdvice}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {insight.strategicTips.map((tip, i) => (
                          <div key={i} className="bg-white/10 p-5 rounded-2xl backdrop-blur-md border border-white/10">
                              <span className="text-yellow-300/50 font-bold text-4xl block mb-2">0{i + 1}</span>
                              <p className="text-slate-200 text-sm leading-relaxed font-medium">
                                  {tip}
                              </p>
                          </div>
                      ))}
                  </div>
              </div>

            </div>
          ) : null}
        </div>
      </motion.div>
    </div>
  );
};
