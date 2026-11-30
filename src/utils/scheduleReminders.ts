import { ScheduleItem, Room, TimeSlot, UserRole } from '../types';
import { formatIndonesianDate } from './formatters';

export type ReminderUrgency = 'urgent' | 'warning' | 'info';

export type ReminderCategory = 'upcoming_schedule' | 'pending_grade' | 'status_info';

export interface ScheduleReminder {
  id: string;
  urgency: ReminderUrgency;
  category: ReminderCategory;
  title: string;
  countdownLabel: string;
  message: string;
  date?: string;
  timeLabel?: string;
  roomLabel?: string;
  activityType?: 'seminar' | 'sidang';
  daysUntil?: number;
}

function getLocalTodayString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaysUntilDate(dateStr?: string): number | null {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const todayStr = getLocalTodayString();
  const [ty, tm, td] = todayStr.split('-').map(Number);
  const [dy, dm, dd] = dateStr.split('-').map(Number);
  const todayMs = Date.UTC(ty, tm - 1, td);
  const targetMs = Date.UTC(dy, dm - 1, dd);
  return Math.round((targetMs - todayMs) / (1000 * 60 * 60 * 24));
}

function formatCountdownLabel(daysUntil: number): string {
  if (daysUntil === 0) return 'Hari Ini';
  if (daysUntil === 1) return 'Besok (H-1)';
  if (daysUntil > 1) return `H-${daysUntil}`;
  return `${Math.abs(daysUntil)} hari lalu`;
}

export function generateScheduleReminders(params: {
  role: UserRole;
  schedules: ScheduleItem[];
  rooms: Room[];
  timeSlots: TimeSlot[];
  currentLecturerId?: string;
  currentStudentNim?: string;
}): ScheduleReminder[] {
  const { role, schedules, rooms, timeSlots, currentLecturerId, currentStudentNim } = params;

  const roomMap = new Map(rooms.map(r => [r.id, r.name]));
  const slotMap = new Map(timeSlots.map(t => [t.id, t.label]));
  const reminders: ScheduleReminder[] = [];

  if (role === 'dosen' && currentLecturerId) {
    const myItems = schedules.filter(
      s =>
        s.status === 'scheduled' &&
        (s.examiner1Id === currentLecturerId ||
          s.examiner2Id === currentLecturerId ||
          s.examiner3Id === currentLecturerId)
    );

    for (const item of myItems) {
      const isSeminar = item.activityType === 'seminar';
      const activityLabel = isSeminar ? 'Seminar' : 'Sidang Skripsi';
      const roomName = item.roomId ? roomMap.get(item.roomId) : undefined;
      const slotLabel = item.timeSlotId ? slotMap.get(item.timeSlotId) : undefined;

      const myRoleLabel = isSeminar
        ? item.examiner1Id === currentLecturerId
          ? 'Dosen Reviewer'
          : 'Dosen Pembimbing'
        : item.examiner1Id === currentLecturerId
        ? 'Ketua Penguji (P1)'
        : item.examiner2Id === currentLecturerId
        ? 'Penguji 2 (Pembimbing)'
        : 'Penguji 3 (Komprehensif)';

      const daysUntil = getDaysUntilDate(item.date);

      // 1. Reminder jadwal mendatang (H-0 s/d H-7)
      if (daysUntil !== null && daysUntil >= 0 && daysUntil <= 7) {
        const urgency: ReminderUrgency =
          daysUntil === 0 ? 'urgent' : daysUntil <= 2 ? 'warning' : 'info';

        reminders.push({
          id: `dosen-sched-${item.id}-${item.date}`,
          urgency,
          category: 'upcoming_schedule',
          title: `Jadwal ${activityLabel}: ${item.studentName}`,
          countdownLabel: formatCountdownLabel(daysUntil),
          message: `Anda bertugas sebagai ${myRoleLabel} untuk ${item.studentName} (${item.nim}).`,
          date: item.date ? formatIndonesianDate(item.date) : undefined,
          timeLabel: slotLabel ? `${slotLabel} WIB` : undefined,
          roomLabel: roomName ? `Ruang ${roomName}` : undefined,
          activityType: isSeminar ? 'seminar' : 'sidang',
          daysUntil,
        });
      }

      // 2. Reminder input nilai jika pelaksanaan hari ini atau sudah lewat namun nilai belum diisi
      if (daysUntil !== null && daysUntil <= 0) {
        const needsMyGrade = isSeminar
          ? item.examiner1Id === currentLecturerId && !item.seminarAssessment
          : (item.examiner1Id === currentLecturerId && !item.sidangAssessment?.ketua) ||
            (item.examiner2Id === currentLecturerId && !item.sidangAssessment?.pembimbing) ||
            (item.examiner3Id === currentLecturerId && !item.sidangAssessment?.komprehensif);

        if (needsMyGrade) {
          reminders.push({
            id: `dosen-grade-${item.id}-${myRoleLabel}`,
            urgency: daysUntil < 0 ? 'urgent' : 'warning',
            category: 'pending_grade',
            title: `Belum Input Nilai ${activityLabel}`,
            countdownLabel: daysUntil === 0 ? 'Hari Ini' : 'Perlu Tindakan',
            message: `Nilai ${myRoleLabel} untuk ${item.studentName} (${item.nim}) belum diinput.`,
            date: item.date ? formatIndonesianDate(item.date) : undefined,
            timeLabel: slotLabel ? `${slotLabel} WIB` : undefined,
            roomLabel: roomName ? `Ruang ${roomName}` : undefined,
            activityType: isSeminar ? 'seminar' : 'sidang',
            daysUntil,
          });
        }
      }
    }
  } else if (role === 'mahasiswa') {
    const targetNim = currentStudentNim || schedules[0]?.nim;
    if (targetNim) {
      const studentItems = schedules.filter(s => s.nim === targetNim);

      for (const item of studentItems) {
        const isSeminar = item.activityType === 'seminar';
        const activityLabel = isSeminar ? 'Seminar Proposal/Kemajuan' : 'Sidang Skripsi';
        const roomName = item.roomId ? roomMap.get(item.roomId) : undefined;
        const slotLabel = item.timeSlotId ? slotMap.get(item.timeSlotId) : undefined;
        const daysUntil = getDaysUntilDate(item.date);

        if (item.status === 'scheduled' && daysUntil !== null && daysUntil >= 0 && daysUntil <= 14) {
          const urgency: ReminderUrgency =
            daysUntil === 0 ? 'urgent' : daysUntil <= 3 ? 'warning' : 'info';

          reminders.push({
            id: `mhs-sched-${item.id}-${item.date}`,
            urgency,
            category: 'upcoming_schedule',
            title: `Pengingat Jadwal ${activityLabel}`,
            countdownLabel: formatCountdownLabel(daysUntil),
            message: isSeminar
              ? 'Siapkan materi presentasi dan berkas seminar Anda tepat waktu.'
              : 'Siapkan draft skripsi, materi presentasi, dan cetak label draft sebelum pelaksanaan.',
            date: item.date ? formatIndonesianDate(item.date) : undefined,
            timeLabel: slotLabel ? `${slotLabel} WIB` : undefined,
            roomLabel: roomName ? `Ruang ${roomName}` : undefined,
            activityType: isSeminar ? 'seminar' : 'sidang',
            daysUntil,
          });
        } else if (item.status === 'unassigned') {
          if (isSeminar && item.seminarResult === 'belum_lulus') {
            reminders.push({
              id: `mhs-resem-${item.id}`,
              urgency: 'warning',
              category: 'status_info',
              title: 'Seminar Perlu Dijadwalkan Ulang',
              countdownLabel: 'Tindak Lanjut',
              message: 'Hasil seminar sebelumnya belum memenuhi batas lulus (60). Hubungi pembimbing dan panitia untuk jadwal ulang.',
              activityType: 'seminar',
            });
          } else {
            reminders.push({
              id: `mhs-queue-${item.id}`,
              urgency: 'info',
              category: 'status_info',
              title: `${activityLabel} Dalam Antrean`,
              countdownLabel: 'Menunggu Jadwal',
              message: `Pengajuan ${activityLabel} Anda sudah terdaftar dan menunggu penetapan slot waktu & ruangan oleh Panitia.`,
              activityType: isSeminar ? 'seminar' : 'sidang',
            });
          }
        }
      }
    }
  }

  const urgencyOrder: Record<ReminderUrgency, number> = {
    urgent: 0,
    warning: 1,
    info: 2,
  };

  return reminders.sort((a, b) => {
    if (urgencyOrder[a.urgency] !== urgencyOrder[b.urgency]) {
      return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
    }
    const da = a.daysUntil ?? 999;
    const db = b.daysUntil ?? 999;
    return da - db;
  });
}
