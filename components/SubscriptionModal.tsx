
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ShieldCheck, Zap, Loader2 } from 'lucide-react';
import { Language, User } from '../types';
import toast from 'react-hot-toast';
import { getTrans } from '../translations';

interface SubscriptionModalProps {
  user: User;
  isOpen: boolean;
  onUpgrade: () => void;
  isForced?: boolean;
  onClose?: () => void;
  language: Language;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ user, isOpen, onUpgrade, isForced = false, onClose, language }) => {
  const [processing, setProcessing] = useState(false);
  const t = getTrans(language);

  if (!isOpen) return null;

  const handlePayment = async (provider: 'apple' | 'google') => {
    setProcessing(true);
    // Simulate API call
    setTimeout(() => {
        setProcessing(false);
        onUpgrade();
        toast.success("Payment Successful! Welcome to Pro.");
        if (onClose) onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden relative flex flex-col"
      >
        {!isForced && onClose && (
            <button onClick={onClose} className={`absolute top-4 ${language === 'he' ? 'left-4' : 'right-4'} p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors z-10`}>
                <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        )}

        {/* Header Image/Gradient */}
        <div className="h-40 bg-slate-900 relative overflow-hidden flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-purple-700 opacity-80"></div>
            <div className="relative z-10 text-center">
                <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-3 border border-white/20 shadow-xl">
                    <Zap className="w-8 h-8 text-yellow-400 fill-yellow-400" />
                </div>
                <h2 className="text-white font-bold text-2xl tracking-tight">{t.upgradeToPro}</h2>
            </div>
        </div>

        <div className="p-8">
            <div className="text-center mb-8">
                <h3 className="text-3xl font-bold text-slate-900 mb-2">$5<span className="text-lg text-slate-500 font-medium">{t.perMonth}</span></h3>
                <p className="text-slate-500 text-sm">{t.cancelAnytime}</p>
            </div>

            {/* Features */}
            <div className="space-y-4 mb-8">
                {t.features.map((feature: string, i: number) => (
                    <div key={i} className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                            <Check className="w-3.5 h-3.5 text-green-600" strokeWidth={3} />
                        </div>
                        <span className="text-slate-700 font-medium">{feature}</span>
                    </div>
                ))}
            </div>

            {/* Pay Buttons */}
            <div className="space-y-3">
                <button 
                    onClick={() => handlePayment('apple')}
                    disabled={processing}
                    className="w-full py-4 bg-black text-white rounded-2xl font-semibold flex items-center justify-center gap-2 hover:bg-slate-800 active:scale-[0.98] transition-all shadow-xl shadow-slate-200"
                >
                    {processing ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                        <>
                           <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 384 512"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 52.3-11.4 69.5-34.3z"/></svg>
                           {t.payApple}
                        </>
                    )}
                </button>

                <button 
                    onClick={() => handlePayment('google')}
                    disabled={processing}
                    className="w-full py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-semibold flex items-center justify-center gap-2 hover:bg-slate-50 active:scale-[0.98] transition-all"
                >
                     {processing ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                        <>
                           <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" fill="none"/><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                           {t.payGoogle}
                        </>
                     )}
                </button>
            </div>

            <p className="mt-6 text-center text-[10px] text-slate-400 uppercase tracking-widest flex items-center justify-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                {t.securedStripe}
            </p>
        </div>
      </motion.div>
    </div>
  );
};
