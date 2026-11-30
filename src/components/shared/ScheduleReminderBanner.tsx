import React, { useMemo, useState } from 'react';
import { BellRing, Calendar, Clock, MapPin, X, AlertTriangle, Info } from 'lucide-react';
import { useSchedule } from '../../context/ScheduleContext';
import { generateScheduleReminders } from '../../utils/scheduleReminders';

export const ScheduleReminderBanner: React.FC = () => {
  const { role, schedules, rooms, timeSlots, currentLecturerId, currentStudentNim } = useSchedule();
  const [dismissed, setDismissed] = useState(false);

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

  if (dismissed || reminders.length === 0) return null;

  const hasUrgent = reminders.some(r => r.urgency === 'urgent');
  const hasWarning = reminders.some(r => r.urgency === 'warning');
  const visibleReminders = reminders.slice(0, 3);

  const wrapperClass = hasUrgent
    ? 'bg-rose-50/90 border-rose-200 text-rose-950'
    : hasWarning
    ? 'bg-amber-50/90 border-amber-200 text-amber-950'
    : 'bg-indigo-50/80 border-indigo-200 text-indigo-950';

  const iconBgClass = hasUrgent
    ? 'bg-rose-600 text-white'
    : hasWarning
    ? 'bg-amber-500 text-white'
    : 'bg-indigo-600 text-white';

  return (
    <div className={`rounded-2xl border p-4 shadow-xs print:hidden ${wrapperClass}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${iconBgClass}`}>
            {hasUrgent ? <AlertTriangle className="w-4 h-4" /> : <BellRing className="w-4 h-4" />}
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold">
                Pengingat Jadwal ({reminders.length})
              </h3>
              <span className="text-[11px] opacity-80">
                {role === 'dosen'
                  ? 'Agenda pengujian mendatang & nilai yang perlu diinput'
                  : 'Informasi jadwal seminar & sidang Anda'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {visibleReminders.map(r => (
                <div
                  key={r.id}
                  className="bg-white/90 rounded-xl p-3 border border-slate-200/80 shadow-2xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 truncate">{r.title}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                        r.urgency === 'urgent'
                          ? 'bg-rose-100 text-rose-800 border-rose-200'
                          : r.urgency === 'warning'
                          ? 'bg-amber-100 text-amber-800 border-amber-200'
                          : 'bg-indigo-100 text-indigo-800 border-indigo-200'
                      }`}
                    >
                      {r.countdownLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug line-clamp-2">{r.message}</p>
                  {(r.date || r.timeLabel || r.roomLabel) && (
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold text-slate-500 pt-0.5">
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
              ))}
            </div>

            {reminders.length > 3 && (
              <div className="text-[11px] font-medium flex items-center gap-1 opacity-85">
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Terdapat {reminders.length - 3} pengingat lainnya — klik ikon lonceng di pojok kanan atas untuk melihat semua.
                </span>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="w-7 h-7 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-white/70 transition-colors shrink-0"
          title="Tutup banner pengingat"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
