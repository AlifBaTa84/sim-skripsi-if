import React, { useState, useEffect, useMemo } from 'react';
import { ScheduleItem } from '../../types';
import { useSchedule } from '../../context/ScheduleContext';
import { SEMINAR_WEIGHTS, calculateSeminarScore, round2 } from '../../utils/sidangGrading';
import {
  X,
  ClipboardCheck,
  CheckCircle2,
  AlertTriangle,
  Lock,
  BookOpen,
  Award,
  Plus,
  Trash2,
} from 'lucide-react';

interface SeminarGradingModalProps {
  item: ScheduleItem | null;
  lecturerName: string;
  isOpen: boolean;
  onClose: () => void;
}

export const SeminarGradingModal: React.FC<SeminarGradingModalProps> = ({
  item,
  lecturerName,
  isOpen,
  onClose,
}) => {
  const { saveSeminarAssessment } = useSchedule();

  const [presentasi, setPresentasi] = useState<string>('0');
  const [penguasaanMateri, setPenguasaanMateri] = useState<string>('0');
  const [penulisan, setPenulisan] = useState<string>('0');
  const [hasilAkhir, setHasilAkhir] = useState<string>('0');
  const [feedback, setFeedback] = useState<string>('');
  const [correctionPoints, setCorrectionPoints] = useState<string[]>(['']);

  useEffect(() => {
    if (!item || !isOpen) return;
    const existing = item.seminarAssessment;
    setPresentasi(String(existing?.presentasi ?? 0));
    setPenguasaanMateri(String(existing?.penguasaanMateri ?? 0));
    setPenulisan(String(existing?.penulisan ?? 0));
    setHasilAkhir(String(existing?.hasilAkhir ?? 0));
    setFeedback(existing?.feedback ?? '');
    setCorrectionPoints(
      existing?.correctionPoints && existing.correctionPoints.length > 0
        ? existing.correctionPoints
        : ['']
    );
  }, [item, isOpen]);

  const liveResult = useMemo(() => {
    return calculateSeminarScore(
      Number(presentasi) || 0,
      Number(penguasaanMateri) || 0,
      Number(penulisan) || 0,
      Number(hasilAkhir) || 0,
      feedback.trim() || undefined,
      lecturerName,
      correctionPoints
    );
  }, [presentasi, penguasaanMateri, penulisan, hasilAkhir, feedback, lecturerName, correctionPoints]);

  if (!isOpen || !item) return null;

  const isLocked = item.status === 'completed' || item.seminarResult === 'lulus';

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
    const res = saveSeminarAssessment(item.id, liveResult);
    if (res.success) {
      onClose();
    }
  };

  const renderRow = (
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
            className="w-full h-9 px-2.5 text-sm font-mono font-bold text-right bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 disabled:bg-slate-100 disabled:text-slate-500"
          />
        </td>
        <td className="py-2.5 px-3 text-xs font-mono text-slate-600 text-center w-20">
          {Math.round(weight * 100)}%
        </td>
        <td className="py-2.5 px-3 text-xs font-mono font-bold text-emerald-700 text-right w-24">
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
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] my-auto border border-slate-200 shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 bg-emerald-50/70 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                Wewenang Dosen Reviewer Seminar
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                Penilaian Seminar Skripsi
              </h3>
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
          {/* Student Bio */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 uppercase">
                {item.studentName} <span className="font-mono text-emerald-700 ml-1">({item.nim})</span>
              </div>
              <p className="text-xs text-slate-600 italic mt-0.5">&ldquo;{item.thesisTitle}&rdquo;</p>
            </div>
          </div>

          {isLocked && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Seminar sudah dinyatakan lulus dan terkunci (baca-saja).</span>
            </div>
          )}

          {/* Tabel Nilai Seminar */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-4 py-2.5 bg-emerald-50/70 border-b border-emerald-100 flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                Nilai Seminar (Dosen Reviewer)
              </span>
              <span className="text-xs font-mono font-bold text-emerald-700">
                Nilai Akhir: {liveResult.nilaiAkhir.toFixed(2)}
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
                {renderRow(1, 'Presentasi', presentasi, setPresentasi, SEMINAR_WEIGHTS.presentasi)}
                {renderRow(2, 'Penguasaan Materi', penguasaanMateri, setPenguasaanMateri, SEMINAR_WEIGHTS.penguasaanMateri)}
                {renderRow(3, 'Penulisan', penulisan, setPenulisan, SEMINAR_WEIGHTS.penulisan)}
                {renderRow(4, 'Hasil Akhir', hasilAkhir, setHasilAkhir, SEMINAR_WEIGHTS.hasilAkhir)}
              </tbody>
              <tfoot>
                <tr className="bg-emerald-50/60 border-t border-emerald-200">
                  <td colSpan={4} className="py-2.5 px-3 text-xs font-bold text-emerald-950 text-right">
                    NILAI AKHIR SEMINAR
                  </td>
                  <td className="py-2.5 px-3 text-sm font-mono font-extrabold text-emerald-700 text-right">
                    {liveResult.nilaiAkhir.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Keterangan Grade & Status Kelulusan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
              <div className="font-bold text-slate-800 mb-1">Keterangan Penilaian:</div>
              <div>1. Grade A : Nilai Akhir &ge; 80</div>
              <div>2. Grade B : 80 &gt; Nilai Akhir &ge; 70</div>
              <div>3. Grade C : 70 &gt; Nilai Akhir &ge; 60</div>
              <div className="text-rose-700 font-semibold">4. Nilai Akhir &lt; 60 : Seminar Harus Diulang</div>
            </div>

            <div
              className={`p-3.5 rounded-2xl border flex flex-col justify-between ${
                liveResult.isPassed
                  ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50/80 border-rose-200 text-rose-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  <span>Hasil Perhitungan</span>
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-lg text-xs font-mono font-extrabold border ${
                    liveResult.isPassed
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-rose-600 text-white border-rose-700'
                  }`}
                >
                  {liveResult.isPassed ? 'LULUS' : 'TIDAK LULUS'}
                </span>
              </div>
              <div className="mt-2">
                {liveResult.isPassed ? (
                  <p className="text-xs font-semibold flex items-center gap-1.5 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>LULUS Seminar (Otomatis aktif di Antrean Sidang)</span>
                  </p>
                ) : (
                  <p className="text-xs font-semibold flex items-center gap-1.5 text-rose-800">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Nilai &lt; 60 — Seminar Harus Diulang</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Poin Koreksi (Untuk Lembar Koreksi Seminar Skripsi) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700">
                Poin Koreksi / Hal-Hal Yang Perlu Diperbaiki (Lembar Koreksi)
              </label>
              {!isLocked && (
                <button
                  type="button"
                  onClick={() => setCorrectionPoints((prev) => [...prev, ''])}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>Tambah Poin</span>
                </button>
              )}
            </div>
            <div className="space-y-1.5">
              {correctionPoints.map((pt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-400 w-6 text-right shrink-0">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    disabled={isLocked}
                    value={pt}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCorrectionPoints((prev) => prev.map((p, i) => (i === idx ? val : p)));
                    }}
                    placeholder={`Poin perbaikan ke-${idx + 1} (contoh: Perbaiki rumusan masalah di Bab 1)`}
                    className="flex-1 h-9 px-3 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 disabled:bg-slate-100"
                  />
                  {!isLocked && correctionPoints.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setCorrectionPoints((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Hapus poin"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Catatan Revisi (Opsional) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Catatan Evaluasi / Revisi Seminar (Opsional)
            </label>
            <textarea
              rows={2}
              disabled={isLocked}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Tuliskan catatan revisi atau arahan untuk mahasiswa..."
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 disabled:bg-slate-100"
            />
          </div>

          {/* Footer */}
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
                className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Simpan Nilai Seminar</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
