
import React from 'react';
import { Notification } from '../types';
import { Bell, X, Info, CheckCircle, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface NotificationCenterProps {
  notifications: Notification[];
  isOpen: boolean;
  onClose: () => void;
  onMarkRead: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ notifications, isOpen, onClose, onMarkRead }) => {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      className="absolute right-0 top-16 w-80 md:w-96 bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 z-50 overflow-hidden"
    >
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white/50">
        <h3 className="font-bold text-slate-900">Notifications</h3>
        <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
          <X className="w-4 h-4 text-slate-500" />
        </button>
      </div>

      <div className="max-h-[400px] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
            No new notifications
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {notifications.map((notif) => (
              <div key={notif.id} className={`p-4 hover:bg-slate-50 transition-colors ${!notif.read ? 'bg-indigo-50/30' : ''}`}>
                <div className="flex gap-3">
                  <div className={`mt-1 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    notif.type === 'success' ? 'bg-green-100 text-green-600' :
                    notif.type === 'alert' ? 'bg-red-100 text-red-600' :
                    'bg-blue-100 text-blue-600'
                  }`}>
                    {notif.type === 'success' ? <CheckCircle className="w-4 h-4" /> :
                     notif.type === 'alert' ? <AlertTriangle className="w-4 h-4" /> :
                     <Info className="w-4 h-4" />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{notif.title}</p>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{notif.message}</p>
                    <p className="text-[10px] text-slate-400 mt-2">{new Date(notif.timestamp).toLocaleTimeString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {notifications.length > 0 && (
        <button 
            onClick={onMarkRead}
            className="w-full p-3 text-center text-xs font-medium text-indigo-600 hover:bg-indigo-50 transition-colors border-t border-slate-100"
        >
            Mark all as read
        </button>
      )}
    </motion.div>
  );
};
