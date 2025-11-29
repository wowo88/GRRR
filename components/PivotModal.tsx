
import React from 'react';
import { motion } from 'framer-motion';
import { AlertOctagon, ArrowDownRight, ArrowDownLeft } from 'lucide-react';
import { Language } from '../types';
import { getTrans } from '../translations';

interface PivotModalProps {
  onConfirm: () => void;
  onCancel: () => void;
  currentGoal: string;
  language: Language;
}

export const PivotModal: React.FC<PivotModalProps> = ({ onConfirm, onCancel, currentGoal, language }) => {
  const t = getTrans(language);
  
  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onCancel}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
      />

      {/* Modal Content */}
      <motion.div 
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "100%", opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-lg bg-white rounded-t-[2.5rem] md:rounded-[2.5rem] shadow-2xl overflow-hidden"
      >
        <div className="p-8 md:p-10">
            <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center shrink-0">
                    <AlertOctagon className="w-8 h-8 text-red-500" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 leading-tight">{t.pivotStrategy}</h2>
                    <p className="text-slate-500">{t.pivotAnalyzing}</p>
                </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 mb-8">
                <p className="text-slate-600 leading-relaxed mb-4">
                    You're marking <strong>"{currentGoal}"</strong> as overwhelming.
                    LifeOS will structurally downgrade the difficulty to keep you moving forward.
                </p>
                
                <div className="flex items-center gap-3 text-sm font-medium text-slate-500 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                    <span>{t.currentFocus}</span>
                    {language === 'he' ? <ArrowDownLeft className="w-4 h-4 text-indigo-500" /> : <ArrowDownRight className="w-4 h-4 text-indigo-500" />}
                    <span className="text-indigo-600 font-bold">Foundational Step</span>
                </div>
            </div>

            <div className="flex flex-col gap-3">
                <button 
                    onClick={onConfirm}
                    className="w-full py-4 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-2xl shadow-xl shadow-red-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                    {t.pivotStrategy}
                </button>
                <button 
                    onClick={onCancel}
                    className="w-full py-4 bg-white border border-slate-200 text-slate-700 font-semibold rounded-2xl hover:bg-slate-50 active:scale-[0.98] transition-all"
                >
                    {t.cancel}
                </button>
            </div>
        </div>

        {/* Handle for mobile */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-slate-200 rounded-full md:hidden" />
      </motion.div>
    </div>
  );
};
