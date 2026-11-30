import React, { useState, useEffect, useMemo } from 'react';
import { ScheduleItem } from '../../types';
import { useSchedule } from '../../context/ScheduleContext';
import {
  KETUA_WEIGHTS,
  PEMBIMBING_SIDANG_WEIGHTS,
  PEMBIMBING_BIMBINGAN_WEIGHTS,
  KOMPREHENSIF_WEIGHTS,
  calculateKetuaScore,
  calculatePembimbingScore,
  calculateKomprehensifScore,
  computeSidangAssessment,
  round2,
} from '../../utils/sidangGrading';
import {
  X,
  ClipboardCheck,
  Award,
  CheckCircle2,
  Lock,
  Calculator,
  BookOpen,
  UserCheck,
} from 'lucide-react';

export type ExaminerGradingRole = 'ketua' | 'pembimbing' | 'komprehensif';

interface SidangGradingModalProps {
  item: ScheduleItem | null;
  examinerRole: ExaminerGradingRole;
  lecturerName: string;
  isOpen: boolean;
  onClose: () => void;
}

export const SidangGradingModal: React.FC<SidangGradingModalProps> = ({
  item,
  examinerRole,
  lecturerName,
  isOpen,
  onClose,
}) => {
  const { schedules, lecturers, role, saveSidangAssessment } = useSchedule();
  const isAdminMode = role === 'admin';
  const [activeRole, setActiveRole] = useState<ExaminerGradingRole>(examinerRole);

  const liveItem = useMemo(
    () => (item ? schedules.find(s => s.id === item.id) || item : null),
    [item, schedules]
  );

  useEffect(() => {
    if (isOpen) {
      setActiveRole(examinerRole);
    }
  }, [examinerRole, isOpen]);

  const effectiveLecturerName = useMemo(() => {
    if (!isAdminMode || !liveItem) return lecturerName;
    const targetId =
      activeRole === 'ketua'
        ? liveItem.examiner1Id
        : activeRole === 'pembimbing'
        ? liveItem.examiner2Id
        : liveItem.examiner3Id;
    return lecturers.find(l => l.id === targetId)?.name || lecturerName;
  }, [isAdminMode, liveItem, activeRole, lecturers, lecturerName]);

  // State Ketua Penguji (Reviewer) & Pembimbing - Nilai Sidang
  const [presentasi, setPresentasi] = useState<string>('0');
  const [penguasaanMateri, setPenguasaanMateri] = useState<string>('0');
  const [penulisan, setPenulisan] = useState<string>('0');
  const [hasilAkhir, setHasilAkhir] = useState<string>('0');

  // State Pembimbing - Nilai Bimbingan
  const [ketepatan, setKetepatan] = useState<string>('0');
  const [ketekunanUsaha, setKetekunanUsaha] = useState<string>('0');
  const [tingkahLaku, setTingkahLaku] = useState<string>('0');

  // State Penguji Komprehensif (P3)
  const [caraMenjawab, setCaraMenjawab] = useState<string>('0');
  const [kecepatanMenjawab, setKecepatanMenjawab] = useState<string>('0');
  const [ketepatanMenjawab, setKetepatanMenjawab] = useState<string>('0');

  useEffect(() => {
    if (!liveItem || !isOpen) return;
    const existing = liveItem.sidangAssessment;

    if (activeRole === 'ketua') {
      setPresentasi(String(existing?.ketua?.presentasi ?? 0));
      setPenguasaanMateri(String(existing?.ketua?.penguasaanMateri ?? 0));
      setPenulisan(String(existing?.ketua?.penulisan ?? 0));
      setHasilAkhir(String(existing?.ketua?.hasilAkhir ?? 0));
    } else if (activeRole === 'pembimbing') {
      setPresentasi(String(existing?.pembimbing?.sidang.presentasi ?? 0));
      setPenguasaanMateri(String(existing?.pembimbing?.sidang.penguasaanMateri ?? 0));
      setPenulisan(String(existing?.pembimbing?.sidang.penulisan ?? 0));
      setHasilAkhir(String(existing?.pembimbing?.sidang.hasilAkhir ?? 0));
      setKetepatan(String(existing?.pembimbing?.bimbingan.ketepatan ?? 0));
      setKetekunanUsaha(String(existing?.pembimbing?.bimbingan.ketekunanUsaha ?? 0));
      setTingkahLaku(String(existing?.pembimbing?.bimbingan.tingkahLaku ?? 0));
    } else {
      setCaraMenjawab(String(existing?.komprehensif?.caraMenjawab ?? 0));
      setKecepatanMenjawab(String(existing?.komprehensif?.kecepatanMenjawab ?? 0));
      setKetepatanMenjawab(String(existing?.komprehensif?.ketepatanMenjawab ?? 0));
    }
  }, [liveItem, activeRole, isOpen]);

  // Ambil nilai seminar dari item atau dari record seminar mahasiswa terkait
  const resolvedSeminarScore = useMemo(() => {
    if (!liveItem) return 0;
    if (liveItem.seminarScore !== undefined && liveItem.seminarScore !== '') {
      return Number(liveItem.seminarScore) || 0;
    }
    const sem = schedules.find(
      s => s.nim === liveItem.nim && s.activityType === 'seminar' && s.seminarScore !== undefined && s.seminarScore !== ''
    );
    return Number(sem?.seminarScore) || 0;
  }, [liveItem, schedules]);

  // Live preview hasil perhitungan sesuai Excel
  const livePreview = useMemo(() => {
    if (!liveItem) return null;
    const existing = liveItem.sidangAssessment;

    const ketuaPreview =
      activeRole === 'ketua'
        ? calculateKetuaScore(
            Number(presentasi) || 0,
            Number(penguasaanMateri) || 0,
            Number(penulisan) || 0,
            Number(hasilAkhir) || 0,
            effectiveLecturerName
          )
        : existing?.ketua;

    const pembimbingPreview =
      activeRole === 'pembimbing'
        ? calculatePembimbingScore(
            {
              presentasi: Number(presentasi) || 0,
              penguasaanMateri: Number(penguasaanMateri) || 0,
              penulisan: Number(penulisan) || 0,
              hasilAkhir: Number(hasilAkhir) || 0,
            },
            {
              ketepatan: Number(ketepatan) || 0,
              ketekunanUsaha: Number(ketekunanUsaha) || 0,
              tingkahLaku: Number(tingkahLaku) || 0,
            },
            effectiveLecturerName
          )
        : existing?.pembimbing;

    const komprehensifPreview =
      activeRole === 'komprehensif'
        ? calculateKomprehensifScore(
            Number(caraMenjawab) || 0,
            Number(kecepatanMenjawab) || 0,
            Number(ketepatanMenjawab) || 0,
            effectiveLecturerName
          )
        : existing?.komprehensif;

    return computeSidangAssessment(
      {
        ketua: ketuaPreview,
        pembimbing: pembimbingPreview,
        komprehensif: komprehensifPreview,
      },
      resolvedSeminarScore
    );
  }, [
    liveItem,
    activeRole,
    effectiveLecturerName,
    presentasi,
    penguasaanMateri,
    penulisan,
    hasilAkhir,
    ketepatan,
    ketekunanUsaha,
    tingkahLaku,
    caraMenjawab,
    kecepatanMenjawab,
    ketepatanMenjawab,
    resolvedSeminarScore,
  ]);

  if (!isOpen || !liveItem || !livePreview) return null;

  const isLocked = liveItem.status === 'completed' && !isAdminMode;

  const roleMeta = {
    ketua: {
      title: 'Penilaian Ketua Penguji (Reviewer)',
      badge: 'P1 • KETUA PENGUJI (REVIEWER)',
      accent: 'indigo',
    },
    pembimbing: {
      title: 'Penilaian Penguji 2 (Pembimbing)',
      badge: 'P2 • PEMBIMBING (NILAI SIDANG & BIMBINGAN)',
      accent: 'sky',
    },
    komprehensif: {
      title: 'Penilaian Penguji 3 (Komprehensif)',
      badge: 'P3 • PENGUJI KOMPREHENSIF',
      accent: 'teal',
    },
  }[activeRole];

  const handleNumberChange = (setter: React.Dispatch<React.SetStateAction<string>>, value: string) => {
    if (value === '') {
      setter('');
      return;
    }
    const num = Number(value);
    if (!Number.isNaN(num)) {
      setter(String(Math.max(0, Math.min(100, num))));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;

    const scorePayload =
      activeRole === 'ketua'
        ? livePreview.ketua!
        : activeRole === 'pembimbing'
        ? livePreview.pembimbing!
        : livePreview.komprehensif!;

    const res = saveSidangAssessment(liveItem.id, activeRole, scorePayload);
    if (res.success && !isAdminMode) {
      onClose();
    }
  };

  const renderScoreRow = (
    no: number,
    label: string,
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
    weight: number
  ) => {
    const numVal = Math.max(0, Math.min(100, Number(value) || 0));
    const weighted = round2(numVal * weight);

    return (
      <tr key={no} className="border-b border-slate-100 last:border-b-0">
        <td className="py-2.5 px-3 text-xs font-semibold text-slate-500 text-center w-10">{no}</td>
        <td className="py-2.5 px-3 text-xs font-semibold text-slate-800">{label}</td>
        <td className="py-2.5 px-3 w-28">
          <input
            type="number"
            min={0}
            max={100}
            step="0.01"
            disabled={isLocked}
            value={value}
            onChange={(e) => handleNumberChange(setter, e.target.value)}
            className="w-full h-9 px-2.5 text-sm font-mono font-bold text-right bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 disabled:bg-slate-100 disabled:text-slate-500"
          />
        </td>
        <td className="py-2.5 px-3 text-xs font-mono text-slate-600 text-center w-20">
          {weight} ({Math.round(weight * 100)}%)
        </td>
        <td className="py-2.5 px-3 text-xs font-mono font-bold text-indigo-700 text-right w-24">
          {weighted.toFixed(2)}
        </td>
      </tr>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] my-auto border border-slate-200 shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                {roleMeta.badge}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1">{roleMeta.title}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 min-h-0 overflow-y-auto p-6 space-y-5">
          {/* Student Identity */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Mahasiswa Peserta Sidang
              </div>
              <div className="text-sm font-bold text-slate-900 uppercase mt-0.5">
                {liveItem.studentName} <span className="font-mono text-indigo-700 ml-1">({liveItem.nim})</span>
              </div>
              <p className="text-xs text-slate-600 italic mt-0.5 line-clamp-2">&ldquo;{liveItem.thesisTitle}&rdquo;</p>
            </div>
            <div className="shrink-0 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-right">
              <div className="text-[10px] font-bold uppercase text-emerald-700 flex items-center justify-end gap-1">
                <BookOpen className="w-3 h-3" />
                <span>Nilai Seminar</span>
              </div>
              <div className="text-lg font-bold font-mono text-emerald-800">
                {livePreview.nilaiSeminar.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Admin Role Switcher Tabs */}
          {isAdminMode && (
            <div className="p-2 rounded-2xl bg-slate-100 border border-slate-200 grid grid-cols-3 gap-1.5">
              {(
                [
                  { key: 'ketua', label: 'P1 • Ketua Penguji', hasScore: !!liveItem.sidangAssessment?.ketua },
                  { key: 'pembimbing', label: 'P2 • Pembimbing', hasScore: !!liveItem.sidangAssessment?.pembimbing },
                  { key: 'komprehensif', label: 'P3 • Komprehensif', hasScore: !!liveItem.sidangAssessment?.komprehensif },
                ] as const
              ).map(tab => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveRole(tab.key)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    activeRole === tab.key
                      ? 'bg-white text-indigo-700 shadow-xs border border-indigo-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  {tab.hasScore && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                  <span className="truncate">{tab.label}</span>
                </button>
              ))}
            </div>
          )}

          {isLocked && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Sidang telah selesai. Data penilaian bersifat baca-saja bagi dosen (hanya Administrator yang dapat memperbarui nilai).</span>
            </div>
          )}

          {/* Form Parameter Penilaian sesuai Peran */}
          {activeRole === 'ketua' && (
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-4 py-2.5 bg-indigo-50/70 border-b border-indigo-100 flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider">
                  Aspek Penilaian Ketua Penguji (Reviewer)
                </span>
                <span className="text-xs font-mono font-bold text-indigo-700">
                  Nilai Akhir: {(livePreview.ketua?.nilaiAkhir ?? 0).toFixed(2)}
                </span>
              </div>
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-500">
                    <th className="py-2 px-3 text-center">No</th>
                    <th className="py-2 px-3">Aspek Yang Dinilai</th>
                    <th className="py-2 px-3 text-right">Nilai (0-100)</th>
                    <th className="py-2 px-3 text-center">Bobot</th>
                    <th className="py-2 px-3 text-right">Nilai × Bobot</th>
                  </tr>
                </thead>
                <tbody>
                  {renderScoreRow(1, 'Presentasi', presentasi, setPresentasi, KETUA_WEIGHTS.presentasi)}
                  {renderScoreRow(2, 'Penguasaan Materi', penguasaanMateri, setPenguasaanMateri, KETUA_WEIGHTS.penguasaanMateri)}
                  {renderScoreRow(3, 'Penulisan', penulisan, setPenulisan, KETUA_WEIGHTS.penulisan)}
                  {renderScoreRow(4, 'Hasil Akhir', hasilAkhir, setHasilAkhir, KETUA_WEIGHTS.hasilAkhir)}
                </tbody>
                <tfoot>
                  <tr className="bg-indigo-50/50 border-t border-indigo-200">
                    <td colSpan={4} className="py-2.5 px-3 text-xs font-bold text-indigo-950 text-right">
                      NILAI AKHIR KETUA PENGUJI
                    </td>
                    <td className="py-2.5 px-3 text-sm font-mono font-extrabold text-indigo-700 text-right">
                      {(livePreview.ketua?.nilaiAkhir ?? 0).toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}

          {activeRole === 'pembimbing' && (
            <div className="space-y-4">
              {/* Tabel 1: Nilai Sidang Pembimbing */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <div className="px-4 py-2.5 bg-sky-50/70 border-b border-sky-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-900 uppercase tracking-wider">
                    1. Nilai Sidang (Pembimbing)
                  </span>
                  <span className="text-xs font-mono font-bold text-sky-700">
                    Nilai Akhir Sidang: {(livePreview.pembimbing?.sidang.nilaiAkhir ?? 0).toFixed(2)}
                  </span>
                </div>
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-500">
                      <th className="py-2 px-3 text-center">No</th>
                      <th className="py-2 px-3">Aspek Yang Dinilai</th>
                      <th className="py-2 px-3 text-right">Nilai (0-100)</th>
                      <th className="py-2 px-3 text-center">Bobot</th>
                      <th className="py-2 px-3 text-right">Nilai × Bobot</th>
                    </tr>
                  </thead>
                  <tbody>
                    {renderScoreRow(1, 'Presentasi', presentasi, setPresentasi, PEMBIMBING_SIDANG_WEIGHTS.presentasi)}
                    {renderScoreRow(2, 'Penguasaan Materi', penguasaanMateri, setPenguasaanMateri, PEMBIMBING_SIDANG_WEIGHTS.penguasaanMateri)}
                    {renderScoreRow(3, 'Penulisan', penulisan, setPenulisan, PEMBIMBING_SIDANG_WEIGHTS.penulisan)}
                    {renderScoreRow(4, 'Hasil Akhir', hasilAkhir, setHasilAkhir, PEMBIMBING_SIDANG_WEIGHTS.hasilAkhir)}
                  </tbody>
                  <tfoot>
                    <tr className="bg-sky-50/50 border-t border-sky-200">
                      <td colSpan={4} className="py-2.5 px-3 text-xs font-bold text-sky-950 text-right">
                        NILAI AKHIR SIDANG (PEMBIMBING)
                      </td>
                      <td className="py-2.5 px-3 text-sm font-mono font-extrabold text-sky-700 text-right">
                        {(livePreview.pembimbing?.sidang.nilaiAkhir ?? 0).toFixed(2)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Tabel 2: Nilai Bimbingan */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <div className="px-4 py-2.5 bg-sky-50/70 border-b border-sky-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-900 uppercase tracking-wider">
                    2. Nilai Bimbingan (Pembimbing)
                  </span>
                  <span className="text-xs font-mono font-bold text-sky-700">
                    Nilai Bimbingan: {(livePreview.pembimbing?.bimbingan.nilaiAkhir ?? 0).toFixed(2)}
                  </span>
                </div>
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-500">
                      <th className="py-2 px-3 text-center">No</th>
                      <th className="py-2 px-3">Aspek Yang Dinilai</th>
                      <th className="py-2 px-3 text-right">Nilai (0-100)</th>
                      <th className="py-2 px-3 text-center">Bobot</th>
                      <th className="py-2 px-3 text-right">Nilai × Bobot</th>
                    </tr>
                  </thead>
                  <tbody>
                    {renderScoreRow(1, 'Ketepatan', ketepatan, setKetepatan, PEMBIMBING_BIMBINGAN_WEIGHTS.ketepatan)}
                    {renderScoreRow(2, 'Ketekunan & Usaha', ketekunanUsaha, setKetekunanUsaha, PEMBIMBING_BIMBINGAN_WEIGHTS.ketekunanUsaha)}
                    {renderScoreRow(3, 'Tingkah Laku', tingkahLaku, setTingkahLaku, PEMBIMBING_BIMBINGAN_WEIGHTS.tingkahLaku)}
                  </tbody>
                  <tfoot>
                    <tr className="bg-sky-50/50 border-t border-sky-200">
                      <td colSpan={4} className="py-2.5 px-3 text-xs font-bold text-sky-950 text-right">
                        NILAI BIMBINGAN
                      </td>
                      <td className="py-2.5 px-3 text-sm font-mono font-extrabold text-sky-700 text-right">
                        {(livePreview.pembimbing?.bimbingan.nilaiAkhir ?? 0).toFixed(2)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          {activeRole === 'komprehensif' && (
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-4 py-2.5 bg-teal-50/70 border-b border-teal-100 flex items-center justify-between">
                <span className="text-xs font-bold text-teal-900 uppercase tracking-wider">
                  Aspek Penilaian Penguji Komprehensif (P3)
                </span>
                <span className="text-xs font-mono font-bold text-teal-700">
                  Nilai Akhir: {(livePreview.komprehensif?.nilaiAkhir ?? 0).toFixed(2)}
                </span>
              </div>
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-500">
                    <th className="py-2 px-3 text-center">No</th>
                    <th className="py-2 px-3">Aspek Yang Dinilai</th>
                    <th className="py-2 px-3 text-right">Nilai (0-100)</th>
                    <th className="py-2 px-3 text-center">Bobot</th>
                    <th className="py-2 px-3 text-right">Nilai × Bobot</th>
                  </tr>
                </thead>
                <tbody>
                  {renderScoreRow(1, 'Cara Menjawab', caraMenjawab, setCaraMenjawab, KOMPREHENSIF_WEIGHTS.caraMenjawab)}
                  {renderScoreRow(2, 'Kecepatan Menjawab', kecepatanMenjawab, setKecepatanMenjawab, KOMPREHENSIF_WEIGHTS.kecepatanMenjawab)}
                  {renderScoreRow(3, 'Ketepatan Menjawab', ketepatanMenjawab, setKetepatanMenjawab, KOMPREHENSIF_WEIGHTS.ketepatanMenjawab)}
                </tbody>
                <tfoot>
                  <tr className="bg-teal-50/50 border-t border-teal-200">
                    <td colSpan={4} className="py-2.5 px-3 text-xs font-bold text-teal-950 text-right">
                      NILAI AKHIR PENGUJI KOMPREHENSIF
                    </td>
                    <td className="py-2.5 px-3 text-sm font-mono font-extrabold text-teal-700 text-right">
                      {(livePreview.komprehensif?.nilaiAkhir ?? 0).toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}

          {/* Rekapitulasi Formula Excel (Live) */}
          <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
                <Calculator className="w-4 h-4" />
                <span>Rekapitulasi Nilai Akhir Skripsi (Otomatis)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-300">Grade:</span>
                <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-mono font-extrabold text-sm">
                  {livePreview.grade}
                </span>
              </div>
            </div>

            {/* Rincian Total Nilai Sidang */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Ketua (42.5%)</span>
                  {livePreview.ketua && <UserCheck className="w-3 h-3 text-emerald-400" />}
                </div>
                <div className="font-mono font-bold text-sm mt-0.5">
                  {(livePreview.ketua?.nilaiAkhir ?? 0).toFixed(2)}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Pembimbing (42.5%)</span>
                  {livePreview.pembimbing && <UserCheck className="w-3 h-3 text-emerald-400" />}
                </div>
                <div className="font-mono font-bold text-sm mt-0.5">
                  {(livePreview.pembimbing?.sidang.nilaiAkhir ?? 0).toFixed(2)}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Komprehensif (15%)</span>
                  {livePreview.komprehensif && <UserCheck className="w-3 h-3 text-emerald-400" />}
                </div>
                <div className="font-mono font-bold text-sm mt-0.5">
                  {(livePreview.komprehensif?.nilaiAkhir ?? 0).toFixed(2)}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-indigo-500/20 border border-indigo-400/30">
                <div className="text-[10px] text-indigo-200 font-bold">Total Nilai Sidang</div>
                <div className="font-mono font-extrabold text-sm text-white mt-0.5">
                  {livePreview.totalNilaiSidang.toFixed(2)}
                </div>
              </div>
            </div>

            {/* Rincian Total Nilai Akhir */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs pt-2 border-t border-white/10">
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[10px] text-slate-400">Nilai Seminar (30%)</div>
                <div className="font-mono font-bold text-sm mt-0.5">{livePreview.nilaiSeminar.toFixed(2)}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[10px] text-slate-400">Nilai Sidang (40%)</div>
                <div className="font-mono font-bold text-sm mt-0.5">{livePreview.totalNilaiSidang.toFixed(2)}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[10px] text-slate-400">Nilai Bimbingan (30%)</div>
                <div className="font-mono font-bold text-sm mt-0.5">
                  {(livePreview.pembimbing?.bimbingan.nilaiAkhir ?? 0).toFixed(2)}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40">
                <div className="text-[10px] text-emerald-200 font-bold flex items-center gap-1">
                  <Award className="w-3 h-3" />
                  <span>TOTAL NILAI</span>
                </div>
                <div className="font-mono font-extrabold text-base text-emerald-300 mt-0.5">
                  {livePreview.totalNilaiAkhir.toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors"
            >
              {isLocked ? 'Tutup' : 'Batal'}
            </button>
            {!isLocked && (
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Simpan Nilai Sidang</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
