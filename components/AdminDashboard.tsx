
import React, { useState, useEffect } from 'react';
import { getFeedback } from '../services/storageService';
import { Feedback, User, Language } from '../types';
import { Star } from 'lucide-react';
import { getTrans } from '../translations';

export const AdminDashboard: React.FC<{ onLogout: () => void, user: User, language: Language }> = ({ onLogout, user, language }) => {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const t = getTrans(language);

  useEffect(() => {
    setFeedbacks(getFeedback());
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 p-6" dir={language === 'he' ? 'rtl' : 'ltr'}>
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
             <h1 className="text-3xl font-bold text-slate-900">{t.adminDashboard}</h1>
             <p className="text-slate-500">{t.welcome}, {user.name}</p>
          </div>
          <button onClick={onLogout} className="bg-white border border-slate-200 px-4 py-2 rounded-xl hover:bg-slate-50 text-sm font-medium">
             {t.logOut}
          </button>
        </div>

        <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-6 border-b border-slate-100">
             <h2 className="font-bold text-lg">{t.userFeedback} ({feedbacks.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold">
                <tr>
                  <th className={`px-6 py-4 ${language === 'he' ? 'text-right' : 'text-left'}`}>{t.date}</th>
                  <th className={`px-6 py-4 ${language === 'he' ? 'text-right' : 'text-left'}`}>{t.user}</th>
                  <th className={`px-6 py-4 ${language === 'he' ? 'text-right' : 'text-left'}`}>{t.rating}</th>
                  <th className={`px-6 py-4 ${language === 'he' ? 'text-right' : 'text-left'}`}>{t.feedback}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {feedbacks.map((fb) => (
                  <tr key={fb.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 text-sm text-slate-500">
                        {new Date(fb.timestamp).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        {fb.userName}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                           <Star key={i} className={`w-4 h-4 ${i < fb.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-200'}`} />
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 max-w-md truncate">
                        {fb.comment}
                    </td>
                  </tr>
                ))}
                {feedbacks.length === 0 && (
                    <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-slate-400">{t.noFeedback}</td>
                    </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
