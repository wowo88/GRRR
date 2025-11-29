
import React, { useState } from 'react';
import { Star, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { saveFeedback } from '../services/storageService';
import { Language, User } from '../types';
import toast from 'react-hot-toast';
import { getTrans } from '../translations';

interface FeedbackModalProps {
  user: User;
  onClose: () => void;
  language: Language;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ user, onClose, language }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const t = getTrans(language);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveFeedback({
        id: Date.now().toString(),
        userId: user.id,
        userName: user.name,
        rating,
        comment,
        timestamp: Date.now()
    });
    toast.success(t.thankYouFeedback);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 md:p-8 relative"
      >
        <button onClick={onClose} className={`absolute top-4 ${language === 'he' ? 'left-4' : 'right-4'} p-2 rounded-full hover:bg-slate-100 text-slate-400`}>
            <X className="w-5 h-5" />
        </button>

        <h2 className="text-2xl font-bold text-slate-900 mb-2">{t.rateExperience}</h2>
        <p className="text-slate-500 mb-6">{t.feedbackDesc}</p>

        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button 
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-2 transition-transform hover:scale-110"
                    >
                        <Star className={`w-8 h-8 ${rating >= star ? 'fill-yellow-400 text-yellow-400' : 'text-slate-200'}`} />
                    </button>
                ))}
            </div>

            <textarea 
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t.tellUs}
                className="w-full bg-slate-50 border-0 rounded-2xl p-4 h-32 resize-none focus:ring-2 focus:ring-indigo-100 outline-none"
                required
            />

            <button 
                type="submit"
                className="w-full bg-slate-900 text-white font-medium py-4 rounded-2xl hover:bg-slate-800 transition-all"
            >
                {t.submitFeedback}
            </button>
        </form>
      </motion.div>
    </div>
  );
};
