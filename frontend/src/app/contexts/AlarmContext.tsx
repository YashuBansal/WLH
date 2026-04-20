import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, X, Volume2, VolumeX, Clock, User, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

interface Alarm {
  id: string;
  attendeeId: string;
  attendeeName: string;
  attendeeEmail: string;
  date: string;
  time: string;
  note: string;
  secondaryNumber?: string;
  triggered?: boolean;
  acknowledged?: boolean;
  createdAt: string;
}

interface AlarmContextType {
  alarms: Alarm[];
  addAlarm: (alarm: Omit<Alarm, 'id' | 'acknowledged' | 'createdAt'>) => void;
  removeAlarm: (id: string) => void;
  removeAlarmByAttendee: (attendeeId: string) => void;
  acknowledgeAlarm: (id: string) => void;
  stopAlarm: () => void;
  isRinging: boolean;
  activeAlarm: Alarm | null;
}

const AlarmContext = createContext<AlarmContextType | undefined>(undefined);

export const useAlarm = () => {
  const context = useContext(AlarmContext);
  if (!context) {
    throw new Error('useAlarm must be used within an AlarmProvider');
  }
  return context;
};

export const AlarmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [activeAlarm, setActiveAlarm] = useState<Alarm | null>(null);
  const [isRinging, setIsRinging] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize audio
  useEffect(() => {
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
    audioRef.current.loop = true;
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Check for triggered alarms every second
  useEffect(() => {
    const interval = setInterval(() => {
      if (isRinging) return; // Don't trigger another one if already ringing

      const now = new Date();
      const nowStrDate = now.toISOString().split('T')[0];
      const nowHours = now.getHours();
      const nowMins = now.getMinutes();

      const triggered = alarms.find(alarm => {
        if (alarm.triggered) return false;

        const [aYear, aMonth, aDay] = alarm.date.split('-').map(Number);
        // alarm.time is like "12:34 PM"
        const [timePart, ampm] = alarm.time.split(' ');
        let [aHours, aMins] = timePart.split(':').map(Number);
        if (ampm === 'PM' && aHours < 12) aHours += 12;
        if (ampm === 'AM' && aHours === 12) aHours = 0;

        const alarmDate = new Date(aYear, aMonth - 1, aDay, aHours, aMins);
        
        // Trigger if alarm time is reached or passed within the last minute
        return alarmDate <= now && (now.getTime() - alarmDate.getTime()) < 60000;
      });

      if (triggered) {
        setActiveAlarm(triggered);
        setIsRinging(true);
        if (audioRef.current) {
          audioRef.current.play().catch(e => console.error("Audio playback failed:", e));
        }
        
        // Mark as triggered so it doesn't fire again
        setAlarms(prev => prev.map(a => a.id === triggered.id ? { ...a, triggered: true } : a));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [alarms, isRinging]);

  const addAlarm = (alarmData: Omit<Alarm, 'id' | 'acknowledged' | 'createdAt'>) => {
    const newAlarm: Alarm = {
      ...alarmData,
      id: Math.random().toString(36).substr(2, 9),
      acknowledged: false,
      createdAt: new Date().toLocaleString('en-GB'), // DD/MM/YYYY HH:MM:SS
    };
    setAlarms(prev => [...prev, newAlarm]);
  };

  const removeAlarm = (id: string) => {
    setAlarms(prev => prev.filter(a => a.id !== id));
    if (activeAlarm?.id === id) {
      stopAlarm();
    }
  };

  const removeAlarmByAttendee = (attendeeId: string) => {
    setAlarms(prev => prev.filter(a => a.attendeeId !== attendeeId));
    if (activeAlarm?.attendeeId === attendeeId) {
      stopAlarm();
    }
  };

  const acknowledgeAlarm = (id: string) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
  };

  const stopAlarm = () => {
    setIsRinging(false);
    setActiveAlarm(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  return (
    <AlarmContext.Provider value={{ alarms, addAlarm, removeAlarm, removeAlarmByAttendee, acknowledgeAlarm, stopAlarm, isRinging, activeAlarm }}>
      {children}
      {/* GLOBAL ALARM POPUP */}
      <AnimatePresence>
        {isRinging && activeAlarm && (
          <AlarmPopup alarm={activeAlarm} onStop={stopAlarm} />
        )}
      </AnimatePresence>
    </AlarmContext.Provider>
  );
};

const AlarmPopup: React.FC<{ alarm: Alarm; onStop: () => void }> = ({ alarm, onStop }) => {
  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-white/20"
      >
        <div className="bg-gradient-to-br from-red-500 to-orange-600 p-6 flex flex-col items-center text-white relative">
          <div className="absolute top-4 right-4 animate-ping">
            <Bell className="w-6 h-6 fill-white" />
          </div>
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-4 animate-bounce">
            <Bell className="w-10 h-10 fill-white" />
          </div>
          <h2 className="text-2xl font-black tracking-tight mb-1">ALARM RINGING!</h2>
          <p className="text-white/80 text-sm font-medium">{alarm.time}</p>
        </div>

        <div className="p-8 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
              <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400">
                <User className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Attendee</p>
                <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{alarm.attendeeName}</p>
              </div>
            </div>

            {alarm.note && (
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Note</p>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300 italic">"{alarm.note}"</p>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={onStop}
            className="w-full py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black text-lg shadow-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 uppercase tracking-tighter"
          >
            <VolumeX className="w-6 h-6" /> Stop Alarm
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};
