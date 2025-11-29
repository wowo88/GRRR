
import React, { useState, useEffect } from 'react';
import { User, Language } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { Delete, Lock, Unlock, ChevronRight } from 'lucide-react';
import { getTrans } from '../translations';
import toast from 'react-hot-toast';

interface PasscodeLockProps {
  user: User;
  onUnlock: () => void;
  onSetCode: (code: string) => void;
  language: Language;
}

export const PasscodeLock: React.FC<PasscodeLockProps> = ({ user, onUnlock, onSetCode, language }) => {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'unlock' | 'create' | 'confirm'>(user.passcode ? 'unlock' : 'create');
  const [tempCode, setTempCode] = useState(''); // Store first entry during creation
  const [error, setError] = useState(false);
  const t = getTrans(language);

  const STATUS_LENGTH = 4;

  useEffect(() => {
    if (input.length === STATUS_LENGTH) {
      handleComplete(input);
    }
  }, [input]);

  const handleComplete = async (code: string) => {
    // Mode: Unlock
    if (mode === 'unlock') {
      if (user.passcode === code) {
        setInput('');
        onUnlock();
      } else {
        triggerError();
      }
      return;
    }

    // Mode: Create (First step)
    if (mode === 'create') {
      setTempCode(code);
      setInput('');
      setMode('confirm');
      return;
    }

    // Mode: Confirm (Second step)
    if (mode === 'confirm') {
      if (code === tempCode) {
        onSetCode(code);
      } else {
        triggerError();
        setMode('create'); // Restart creation
        setTempCode('');
        toast.error("Passcodes did not match");
      }
    }
  };

  const triggerError = () => {
    setError(true);
    setTimeout(() => {
      setError(false);
      setInput('');
    }, 500);
  };

  const handlePress = (num: string) => {
    if (input.length < STATUS_LENGTH) {
      setInput(prev => prev + num);
    }
  };

  const handleDelete = () => {
    setInput(prev => prev.slice(0, -1));
  };

  const getTitle = () => {
    if (mode === 'unlock') return language === 'he' ? `הכנס קוד עבור ${user.name}` : `Enter Passcode for ${user.name}`;
    if (mode === 'create') return language === 'he' ? "צור קוד גישה" : "Create Passcode";
    if (mode === 'confirm') return language === 'he' ? "אמת קוד גישה" : "Confirm Passcode";
    return "";
  };

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/30 backdrop-blur-xl flex flex-col items-center justify-center text-slate-900" dir="ltr">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white/80 backdrop-blur-2xl p-8 md:p-12 rounded-[3rem] shadow-2xl border border-white/50 w-full max-w-sm flex flex-col items-center"
      >
        <div className="mb-8 flex flex-col items-center">
            {mode === 'unlock' ? <Lock className="w-8 h-8 mb-4 text-indigo-600" /> : <Unlock className="w-8 h-8 mb-4 text-green-600" />}
            <h2 className="text-xl font-semibold text-slate-800">{getTitle()}</h2>
            {error && <p className="text-red-500 text-sm mt-2 font-medium animate-pulse">Incorrect Passcode</p>}
        </div>

        {/* Dots */}
        <motion.div 
            className="flex gap-6 mb-10"
            animate={error ? { x: [-10, 10, -10, 10, 0] } : {}}
        >
            {[...Array(STATUS_LENGTH)].map((_, i) => (
                <div 
                    key={i}
                    className={`w-4 h-4 rounded-full transition-all duration-200 ${
                        i < input.length ? 'bg-slate-900 scale-110' : 'bg-slate-300'
                    }`}
                />
            ))}
        </motion.div>

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-x-6 gap-y-6 w-full max-w-[260px]">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                    key={num}
                    onClick={() => handlePress(num.toString())}
                    className="w-16 h-16 rounded-full bg-slate-100/50 hover:bg-white text-2xl font-medium text-slate-800 transition-all active:bg-slate-200 active:scale-95 flex items-center justify-center shadow-sm border border-slate-100"
                >
                    {num}
                </button>
            ))}
            <div className="w-16 h-16"></div> {/* Spacer */}
            <button
                onClick={() => handlePress('0')}
                className="w-16 h-16 rounded-full bg-slate-100/50 hover:bg-white text-2xl font-medium text-slate-800 transition-all active:bg-slate-200 active:scale-95 flex items-center justify-center shadow-sm border border-slate-100"
            >
                0
            </button>
            <button
                onClick={handleDelete}
                className="w-16 h-16 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors active:scale-95"
            >
                <Delete className="w-6 h-6" />
            </button>
        </div>
      </motion.div>
    </div>
  );
};
