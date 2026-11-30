import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Bell, Calendar, Clock, MapPin, CheckCheck, AlertTriangle, Info, Sparkles } from 'lucide-react';
import { useSchedule } from '../../context/ScheduleContext';
import { generateScheduleReminders, ScheduleReminder } from '../../utils/scheduleReminders';

export const NotificationBell: React.FC = () => {
  const { role, schedules, rooms, timeSlots, currentLecturerId, currentStudentNim } = useSchedule();
  const [isOpen, setIsOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const userKey = role === 'dosen' ? currentLecturerId || 'dosen' : currentStudentNim || 'mhs';
  const storageKey = `sim_skripsi_read_reminders_${role}_${userKey}`;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setReadIds(raw ? JSON.parse(raw) : []);
    } catch {
      setReadIds([]);
    }
  }, [storageKey]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const reminders = useMemo(
    () =>
      generateScheduleReminders({
        role,
        schedules,
        rooms,
        timeSlots,
        currentLecturerId,
        currentStudentNim,
      }),
    [role, schedules, rooms, timeSlots, currentLecturerId, currentStudentNim]
  );

  if (role !== 'dosen' && role !== 'mahasiswa') return null;

  const unreadCount = reminders.filter(r => !readIds.includes(r.id)).length;

  const persistRead = (next: string[]) => {
    setReadIds(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const markAsRead = (id: string) => {
    if (!readIds.includes(id)) {
      persistRead([...readIds, id]);
    }
  };

  const markAllAsRead = () => {
    persistRead(reminders.map(r => r.id));
  };

  const getBadgeStyle = (r: ScheduleReminder) => {
    if (r.urgency === 'urgent') {
      return 'bg-rose-100 text-rose-800 border-rose-200';
    }
    if (r.urgency === 'warning') {
      return 'bg-amber-100 text-amber-800 border-amber-200';
    }
    return 'bg-indigo-100 text-indigo-800 border-indigo-200';
  };

  const getIcon = (r: ScheduleReminder) => {
    if (r.urgency === 'urgent') {
      return <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />;
    }
    if (r.urgency === 'warning') {
      return <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />;
    }
    return <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />;
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        className={`relative h-9 w-9 rounded-full flex items-center justify-center border transition-colors ${
          isOpen
            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
            : 'text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border-slate-200'
        }`}
        title="Notifikasi & Reminder Jadwal"
        aria-label="Notifikasi & Reminder Jadwal"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Reminder &amp; Notifikasi Jadwal
              </h4>
              <p className="text-[11px] text-slate-500">
                {unreadCount > 0 ? `${unreadCount} pengingat belum dibaca` : 'Semua pengingat sudah dibaca'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg border border-indigo-200 transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Tandai Dibaca</span>
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {reminders.length > 0 ? (
              reminders.map(r => {
                const isRead = readIds.includes(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => markAsRead(r.id)}
                    className={`w-full text-left px-4 py-3 transition-colors hover:bg-slate-50 flex items-start gap-3 ${
                      isRead ? 'opacity-70 bg-white' : 'bg-indigo-50/20'
                    }`}
                  >
                    {getIcon(r)}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 truncate">{r.title}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${getBadgeStyle(r)}`}
                        >
                          {r.countdownLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{r.message}</p>
                      {(r.date || r.timeLabel || r.roomLabel) && (
                        <div className="flex flex-wrap items-center gap-2.5 pt-0.5 text-[10px] font-medium text-slate-500">
                          {r.date && (
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-indigo-500" />
                              {r.date}
                            </span>
                          )}
                          {r.timeLabel && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-indigo-500" />
                              {r.timeLabel}
                            </span>
                          )}
                          {r.roomLabel && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-indigo-500" />
                              {r.roomLabel}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    {!isRead && <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0 mt-1.5" />}
                  </button>
                );
              })
            ) : (
              <div className="py-10 px-4 text-center text-slate-400">
                <Bell className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-semibold text-slate-600">Tidak Ada Pengingat Aktif</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Belum ada jadwal mendatang dalam waktu dekat.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
