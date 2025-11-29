
import React, { useState } from 'react';
import { User, Language } from '../types';
import { loginWithGoogle, loginWithApple } from '../services/authService';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getTrans } from '../translations';
import { saveUserSession } from '../services/storageService';

interface LoginViewProps {
  onLogin: (user: User) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin, language, setLanguage }) => {
  const t = getTrans(language);
  const [isLoading, setIsLoading] = useState(false);
  
  // Admin States
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');

  const handleRealGoogleLogin = async () => {
    setIsLoading(true);
    try {
        const user = await loginWithGoogle();
        onLogin(user);
        toast.success(`${t.welcome}, ${user.name}`);
    } catch (error: any) {
        toast.error("Google Login Failed: " + error.message);
    } finally {
        setIsLoading(false);
    }
  };

  const handleRealAppleLogin = async () => {
    setIsLoading(true);
    try {
        const user = await loginWithApple();
        onLogin(user);
        toast.success(`${t.welcome}, ${user.name}`);
    } catch (error: any) {
        toast.error("Apple Login Failed: " + error.message);
    } finally {
        setIsLoading(false);
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUser === 'admin' && adminPass === 'admin') {
        const admin: User = {
            id: 'admin-1',
            name: 'System Administrator',
            email: 'admin@lifeos.ai',
            avatar: 'https://ui-avatars.com/api/?name=Admin&background=334155&color=fff',
            isAdmin: true,
            stats: { goalsCompleted: 0, stepsCompleted: 0, totalFocusTimeHours: 0, currentStreak: 0 },
            subscription: { status: 'active', plan: 'pro_monthly', trialEndsAt: 0, currentPeriodEnd: Date.now() + 31536000000 },
            passcode: undefined
        };
        saveUserSession(admin);
        onLogin(admin);
    } else {
        toast.error("Invalid credentials");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden" dir={language === 'he' ? 'rtl' : 'ltr'}>
      
      {/* Background ambient blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

      {/* Language Toggles */}
      <div className="absolute top-4 right-4 z-20 flex gap-2">
          <button onClick={() => setLanguage('en')} className={`px-3 py-1 rounded-full ${language === 'en' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600'}`}>EN</button>
          <button onClick={() => setLanguage('he')} className={`px-3 py-1 rounded-full ${language === 'he' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600'}`}>HE</button>
      </div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[420px] bg-white/80 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl shadow-slate-200/50 p-10 border border-white/60 relative z-10"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-br from-slate-900 to-slate-700 rounded-[2rem] flex items-center justify-center shadow-xl mb-6 transform rotate-3">
            <span className="text-3xl font-bold text-white tracking-tighter">L</span>
          </div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight mb-2">{t.appName}</h1>
          <p className="text-slate-500 font-medium text-center">{t.loginSubtitle} <br/> <span className="text-indigo-600 font-semibold">{t.loginPricing}</span></p>
        </div>

        {!showAdminLogin ? (
            <div className="space-y-4">
                <button 
                    onClick={handleRealGoogleLogin}
                    disabled={isLoading}
                    className="w-full bg-white border border-slate-200 text-slate-700 font-semibold py-4 rounded-2xl hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-3 active:scale-[0.98] shadow-sm group"
                >
                    {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                      <>
                        <svg className="w-6 h-6 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                        </svg>
                        <span className="text-lg">{t.signInGoogle}</span>
                      </>
                    )}
                </button>

                <button 
                    onClick={handleRealAppleLogin}
                    disabled={isLoading}
                    className="w-full bg-black text-white font-semibold py-4 rounded-2xl hover:bg-slate-900 transition-all flex items-center justify-center gap-3 active:scale-[0.98] shadow-xl shadow-slate-200 group"
                >
                    {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                      <>
                        <svg className="w-6 h-6 transition-transform group-hover:scale-110" fill="currentColor" viewBox="0 0 384 512">
                            <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 52.3-11.4 69.5-34.3z"/>
                        </svg>
                        <span className="text-lg">{t.signInApple}</span>
                      </>
                    )}
                </button>
            </div>
        ) : (
            <motion.form 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                onSubmit={handleAdminLogin}
                className="space-y-4"
            >
                <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-slate-900">{t.adminAccess}</h3>
                    <button type="button" onClick={() => setShowAdminLogin(false)} className="text-xs text-slate-400 hover:text-slate-600">{t.cancel}</button>
                </div>
                <input 
                    type="text" 
                    placeholder={t.username}
                    value={adminUser}
                    onChange={e => setAdminUser(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-indigo-100 outline-none"
                />
                <input 
                    type="password" 
                    placeholder={t.password}
                    value={adminPass}
                    onChange={e => setAdminPass(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-indigo-100 outline-none"
                />
                <button 
                    type="submit"
                    className="w-full bg-slate-900 text-white py-3 rounded-xl font-medium hover:bg-slate-800"
                >
                    {t.enterDashboard}
                </button>
            </motion.form>
        )}

        {!showAdminLogin && (
            <div className="mt-12 text-center">
                <button 
                    onClick={() => setShowAdminLogin(true)}
                    className="text-[11px] font-medium text-slate-300 hover:text-slate-500 transition-colors uppercase tracking-widest"
                >
                    {t.adminPortal}
                </button>
            </div>
        )}
      </motion.div>
    </div>
  );
};
