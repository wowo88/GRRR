
import React, { useState } from 'react';
import { generateRoadmap } from '../services/geminiService';
import { Goal, GoalStatus, Language } from '../types';
import { ArrowRight, ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { getTrans } from '../translations';

interface OnboardingProps {
  onGoalCreated: (goal: Goal) => void;
  language: Language;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onGoalCreated, language }) => {
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const t = getTrans(language);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim()) return;

    setIsGenerating(true);
    try {
      const nodes = await generateRoadmap(input, language);
      
      const newGoal: Goal = {
        id: `goal-${Date.now()}`,
        title: input,
        createdAt: Date.now(),
        status: GoalStatus.ACTIVE,
        nodes,
        streakDays: 0,
        lastActive: Date.now(),
        pivotHistory: []
      };

      onGoalCreated(newGoal);
      toast.success("Roadmap ready.");
    } catch (error) {
      toast.error("Could not generate roadmap. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] max-w-2xl mx-auto space-y-10">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-6"
      >
        <div className="inline-flex items-center justify-center p-4 bg-white rounded-2xl shadow-sm border border-slate-100 mb-2">
          <Sparkles className="w-8 h-8 text-slate-900" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
          {t.whatNext} <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">{t.achieveNext}</span>
        </h1>
        <p className="text-lg text-slate-500 max-w-md mx-auto leading-relaxed">
          {t.onboardingDesc}
        </p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="w-full"
      >
        <form onSubmit={handleSubmit} className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
          <div className="relative">
            <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.placeholder}
                className={`w-full p-6 rounded-2xl border-0 bg-white shadow-xl shadow-slate-200/50 text-xl text-slate-800 placeholder:text-slate-300 focus:ring-2 focus:ring-indigo-500/20 outline-none resize-none h-40 transition-all ${language === 'he' ? 'pl-20' : 'pr-20'}`}
                disabled={isGenerating}
            />
            <button
                type="submit"
                disabled={!input.trim() || isGenerating}
                className={`absolute bottom-4 ${language === 'he' ? 'left-4' : 'right-4'} p-3 rounded-xl transition-all duration-200 ${
                !input.trim() || isGenerating 
                    ? 'bg-slate-100 text-slate-300 cursor-not-allowed' 
                    : 'bg-slate-900 text-white hover:bg-slate-800 shadow-lg hover:shadow-slate-900/20 hover:-translate-y-0.5'
                }`}
            >
                {isGenerating ? (
                <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                 language === 'he' ? <ArrowLeft className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />
                )}
            </button>
          </div>
        </form>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex flex-wrap justify-center gap-3"
      >
        {t.sampleGoals.map((goal: string, idx: number) => (
          <button
            key={idx}
            onClick={() => setInput(goal)}
            disabled={isGenerating}
            className="px-4 py-2 rounded-full bg-white border border-slate-200 text-slate-600 text-sm font-medium hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 transition-all shadow-sm"
          >
            {goal}
          </button>
        ))}
      </motion.div>
    </div>
  );
};
