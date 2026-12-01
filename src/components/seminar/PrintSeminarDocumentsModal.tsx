import React, { useState, useMemo, useEffect } from 'react';
import { X, Printer, FileText, ClipboardCheck, ListChecks, Layers } from 'lucide-react';
import { ScheduleItem } from '../../types';
import { useSchedule } from '../../context/ScheduleContext';
import { SEMINAR_WEIGHTS, round2 } from '../../utils/sidangGrading';

type SeminarDocType = 'berita_acara' | 'hasil_evaluasi' | 'lembar_koreksi' | 'all';

interface PrintSeminarDocumentsModalProps {
  item: ScheduleItem | null;
  isOpen: boolean;
  onClose: () => void;
  initialDoc?: SeminarDocType;
  onlyLembarKoreksi?: boolean;
}

function formatDashedIndonesianDate(dateStr?: string): { dayAndDate: string; dateOnly: string } {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { dayAndDate: '........................', dateOnly: '........................' };
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const months = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];
  const dateOnly = `${String(d).padStart(2, '0')}-${months[m - 1]}-${y}`;
  return {
    dayAndDate: `${days[dt.getDay()]}, ${dateOnly}`,
    dateOnly,
  };
}

export const PrintSeminarDocumentsModal: React.FC<PrintSeminarDocumentsModalProps> = ({
  item,
  isOpen,
  onClose,
  initialDoc = 'berita_acara',
  onlyLembarKoreksi = false,
}) => {
  const { lecturers, academicPeriods, activePeriod, schedules } = useSchedule();
  const [docType, setDocType] = useState<SeminarDocType>(
    onlyLembarKoreksi ? 'lembar_koreksi' : initialDoc
  );

  useEffect(() => {
    if (isOpen) {
      setDocType(onlyLembarKoreksi ? 'lembar_koreksi' : initialDoc);
    }
  }, [isOpen, initialDoc, onlyLembarKoreksi]);

  // Opsional pelengkap Berita Acara saat cetak
  const [issue1, setIssue1] = useState('');
  const [issue2, setIssue2] = useState('');
  const [revisionDays, setRevisionDays] = useState('');
  const [revStartDate, setRevStartDate] = useState('');
  const [revEndDate, setRevEndDate] = useState('');

  const liveItem = useMemo(
    () => (item ? schedules.find((s) => s.id === item.id) || item : null),
    [item, schedules]
  );

  if (!isOpen || !liveItem) return null;

  const lecturerMap = new Map(lecturers.map((l) => [l.id, l]));
  const reviewer = lecturerMap.get(liveItem.examiner1Id);
  const pembimbing = lecturerMap.get(liveItem.examiner2Id);
  const period =
    academicPeriods.find((p) => p.id === liveItem.academicPeriodId) || activePeriod || null;

  const reviewerName = reviewer?.name || liveItem.reviewerName || '-';
  const reviewerNip = reviewer?.nip || reviewer?.nidn || '-';
  const pembimbingName = pembimbing?.name || liveItem.advisorName || '-';
  const pembimbingNip = pembimbing?.nip || pembimbing?.nidn || '-';

  const { dayAndDate, dateOnly } = formatDashedIndonesianDate(liveItem.date);
  const academicYear = period?.academicYear || liveItem.academicYear || '-';
  const semesterUpper = (period?.semester || 'GANJIL').toUpperCase();

  const assessment = liveItem.seminarAssessment;
  const hasAssessment = Boolean(assessment);

  // Ambil poin koreksi dari input reviewer (atau fallback baris feedback jika tersedia)
  const rawCorrectionPoints =
    assessment?.correctionPoints && assessment.correctionPoints.length > 0
      ? assessment.correctionPoints
      : assessment?.feedback
      ? assessment.feedback
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  const totalCorrectionRows = Math.max(10, rawCorrectionPoints.length);

  const KopSurat = () => (
    <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-slate-800 gap-4">
      <div className="flex items-center gap-3">
        <img src="/logo-unikom.png" alt="Logo UNIKOM" className="w-14 h-14 object-contain shrink-0" />
        <div>
          <div className="text-xl font-black tracking-[0.2em] text-slate-900 leading-none">UNIKOM</div>
          <div className="text-[10px] font-bold tracking-wider text-slate-800 uppercase mt-1">
            UNIVERSITAS KOMPUTER INDONESIA
          </div>
        </div>
      </div>
      <div className="text-right">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-700">PROGRAM STUDI</div>
        <div className="text-base font-extrabold uppercase tracking-wide text-slate-900 leading-tight">
          TEKNIK INFORMATIKA
        </div>
      </div>
    </div>
  );

  const FooterSurat = () => (
    <div className="mt-6 pt-2 border-t border-slate-300 flex flex-col sm:flex-row sm:items-end justify-between gap-2 text-[9px] text-slate-700">
      <div>
        <div>JL. DIPATI UKUR NO. 102-116 TELP. (022) 2504119, 2506634, 2533603 FAX. (022) 2533754</div>
        <div>JL. DAGO 160-162 TELP. (022) 2532134 BANDUNG 40132</div>
      </div>
      <div className="font-bold text-[11px] text-slate-900">www.unikom.ac.id</div>
    </div>
  );

  const renderBeritaAcara = (addPageBreak: boolean) => (
    <div
      className={`bg-white p-8 sm:p-10 text-slate-900 text-[12px] leading-relaxed border border-slate-200 shadow-sm print:border-none print:shadow-none print:p-0 flex flex-col justify-between min-h-[268mm] ${
        addPageBreak ? 'print:break-after-page mb-8 print:mb-0' : ''
      }`}
    >
      <div>
        <KopSurat />

        {/* Judul */}
        <div className="text-center mb-6">
          <div className="text-sm font-extrabold uppercase tracking-wide">BERITA ACARA</div>
          <div className="text-sm font-extrabold uppercase tracking-wide">SEMINAR SKRIPSI</div>
          <div className="text-sm font-extrabold uppercase tracking-wide">
            PROGRAM STUDI TEKNIK INFORMATIKA (S1)
          </div>
          <div className="text-xs font-bold uppercase tracking-wide mt-0.5">
            TAHUN AKADEMIK {academicYear} SEMESTER {semesterUpper}
          </div>
        </div>

        {/* Identitas */}
        <table className="w-full text-[12px] mb-5">
          <tbody>
            <tr>
              <td className="py-1 w-40 align-top">Pada Hari Ini</td>
              <td className="py-1 font-medium">{dayAndDate}</td>
            </tr>
            <tr>
              <td className="py-1 align-top">Telah Dilaksanakan</td>
              <td className="py-1">
                <strong>Seminar Tugas Akhir Strata Satu (S1)</strong> dengan peserta :
              </td>
            </tr>
            <tr>
              <td className="py-1 align-top">Nama</td>
              <td className="py-1 font-bold uppercase">{liveItem.studentName}</td>
            </tr>
            <tr>
              <td className="py-1 align-top">NIM</td>
              <td className="py-1 font-mono font-semibold">{liveItem.nim}</td>
            </tr>
            <tr>
              <td className="py-1 align-top">Judul Tugas Akhir</td>
              <td className="py-1 leading-snug">{liveItem.thesisTitle}</td>
            </tr>
            <tr>
              <td className="pt-4 pb-1 align-top">Pembimbing 1</td>
              <td className="pt-4 pb-1 font-semibold">{pembimbingName}</td>
            </tr>
            <tr>
              <td className="py-1 align-top">Reviewer</td>
              <td className="py-1 font-semibold">{reviewerName}</td>
            </tr>
          </tbody>
        </table>

        {/* Hasil */}
        <div className="mt-5 space-y-2">
          <div className="font-semibold">Dengan Hasilnya sebagai berikut :</div>
          <div className="pl-4 space-y-1.5">
            <div>a. Lancar dan Tertib</div>
            <div>
              <div>b. Dijumpai masalah berupa :</div>
              <div className="pl-6 mt-1.5 space-y-2">
                <div className="flex items-end gap-2">
                  <span>1.</span>
                  <span className="flex-1 border-b border-dotted border-slate-500 min-h-[18px]">
                    {issue1}
                  </span>
                </div>
                <div className="flex items-end gap-2">
                  <span>2.</span>
                  <span className="flex-1 border-b border-dotted border-slate-500 min-h-[18px]">
                    {issue2}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Catatan Perbaikan */}
        <div className="mt-6 space-y-1.5">
          <div className="font-semibold">Catatan Perbaikan :</div>
          <p className="leading-relaxed">
            Perbaikan dilakukan selama{' '}
            <span className="inline-block min-w-[40px] border-b border-dotted border-slate-700 text-center font-semibold">
              {revisionDays || ''}
            </span>{' '}
            hari terhitung dari tanggal{' '}
            <span className="inline-block min-w-[110px] border-b border-dotted border-slate-700 text-center font-semibold">
              {revStartDate || ''}
            </span>{' '}
            s/d{' '}
            <span className="inline-block min-w-[110px] border-b border-dotted border-slate-700 text-center font-semibold">
              {revEndDate || ''}
            </span>
          </p>
          <p className="leading-snug text-[11px]">
            Bila perbaikan tidak diselesaikan sampai batas waktu yang ditentukan maka seminar dibatalkan dan tidak bisa mengikuti tahap selanjutnya (seminar tidak bisa diulang)
          </p>
        </div>

        {/* Tanda Tangan */}
        <div className="mt-10 grid grid-cols-2 gap-8 text-[12px]">
          <div>
            <div className="mt-5 font-medium">Reviewer</div>
            <div className="h-16" />
            <div className="font-bold">{reviewerName}</div>
            <div>NIP.{reviewerNip}</div>
          </div>
          <div>
            <div>Bandung, {dateOnly}</div>
            <div className="font-medium">Pembimbing</div>
            <div className="h-16" />
            <div className="font-bold">{pembimbingName}</div>
            <div>NIP.{pembimbingNip}</div>
          </div>
        </div>

        <div className="mt-8 text-[12px]">
          <div>Menyetujui,</div>
          <div className="h-14" />
          <div className="font-bold uppercase">{liveItem.studentName}</div>
          <div>NIM.{liveItem.nim}</div>
        </div>
      </div>

      <FooterSurat />
    </div>
  );

  const renderHasilEvaluasi = (addPageBreak: boolean) => {
    const p = assessment?.presentasi;
    const pm = assessment?.penguasaanMateri;
    const pn = assessment?.penulisan;
    const ha = assessment?.hasilAkhir;

    const rows = [
      {
        no: '1.',
        label: 'Presentasi',
        score: p,
        weight: '20%',
        weighted: p !== undefined ? round2(p * SEMINAR_WEIGHTS.presentasi) : undefined,
      },
      {
        no: '2.',
        label: 'Penguasaan Materi',
        score: pm,
        weight: '30%',
        weighted: pm !== undefined ? round2(pm * SEMINAR_WEIGHTS.penguasaanMateri) : undefined,
      },
      {
        no: '3.',
        label: 'Penulisan',
        score: pn,
        weight: '35%',
        weighted: pn !== undefined ? round2(pn * SEMINAR_WEIGHTS.penulisan) : undefined,
      },
      {
        no: '4.',
        label: 'Hasil Akhir',
        score: ha,
        weight: '15%',
        weighted: ha !== undefined ? round2(ha * SEMINAR_WEIGHTS.hasilAkhir) : undefined,
      },
    ];

    return (
      <div
        className={`bg-white p-8 sm:p-10 text-slate-900 text-[12px] leading-relaxed border border-slate-200 shadow-sm print:border-none print:shadow-none print:p-0 flex flex-col justify-between min-h-[268mm] ${
          addPageBreak ? 'print:break-after-page mb-8 print:mb-0' : ''
        }`}
      >
        <div>
          <KopSurat />

          {/* Judul */}
          <div className="text-center mb-6">
            <div className="text-sm font-extrabold uppercase tracking-wide">
              HASIL EVALUASI SEMINAR SKRIPSI
            </div>
            <div className="text-sm font-extrabold uppercase tracking-wide">
              PROGRAM STUDI TEKNIK INFORMATIKA (S1)
            </div>
          </div>

          {/* Identitas */}
          <table className="w-full text-[12px] mb-6">
            <tbody>
              <tr>
                <td className="py-1 w-36 align-top">Nama</td>
                <td className="py-1 font-bold uppercase">{liveItem.studentName}</td>
              </tr>
              <tr>
                <td className="py-1 align-top">NIM</td>
                <td className="py-1 font-mono font-semibold">{liveItem.nim}</td>
              </tr>
              <tr>
                <td className="py-1 align-top">Judul Tugas Akhir</td>
                <td className="py-1 leading-snug">{liveItem.thesisTitle}</td>
              </tr>
            </tbody>
          </table>

          {/* Tabel Nilai Seminar */}
          <div className="mt-4">
            <div className="font-bold text-xs mb-1.5">Nilai Seminar</div>
            <table className="w-full border-collapse border border-slate-800 text-[12px]">
              <thead>
                <tr className="bg-slate-50 print:bg-white">
                  <th className="border border-slate-800 py-2 px-2 text-center w-10">No</th>
                  <th className="border border-slate-800 py-2 px-3 text-center">Aspek Yang Dinilai</th>
                  <th className="border border-slate-800 py-2 px-3 text-center w-24">Nilai</th>
                  <th className="border border-slate-800 py-2 px-3 text-center w-24">Bobot</th>
                  <th className="border border-slate-800 py-2 px-3 text-center w-28">Nilai * Bobot</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.no}>
                    <td className="border border-slate-800 py-2 px-2 text-center">{r.no}</td>
                    <td className="border border-slate-800 py-2 px-3">{r.label}</td>
                    <td className="border border-slate-800 py-2 px-3 text-center font-mono font-semibold">
                      {hasAssessment && r.score !== undefined ? r.score.toFixed(2) : ''}
                    </td>
                    <td className="border border-slate-800 py-2 px-3 text-center">{r.weight}</td>
                    <td className="border border-slate-800 py-2 px-3 text-center font-mono font-semibold">
                      {hasAssessment && r.weighted !== undefined ? r.weighted.toFixed(2) : ''}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td
                    colSpan={4}
                    className="border border-slate-800 py-2 px-3 text-right font-extrabold uppercase"
                  >
                    NILAI AKHIR
                  </td>
                  <td className="border border-slate-800 py-2 px-3 text-center font-mono font-extrabold text-sm">
                    {hasAssessment && assessment
                      ? assessment.nilaiAkhir.toFixed(2)
                      : liveItem.seminarScore !== undefined && liveItem.seminarScore !== ''
                      ? Number(liveItem.seminarScore).toFixed(2)
                      : ''}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Keterangan */}
          <div className="mt-4 text-[11px] space-y-0.5">
            <div className="font-bold">Keterangan :</div>
            <div className="pl-4">1. Grade A, Nilai Akhir &gt;= 80</div>
            <div className="pl-4">2. Grade B, 80 &gt; Nilai Akhir &gt;= 70</div>
            <div className="pl-4">3. Grade C, 70 &gt; Nilai Akhir &gt;= 60</div>
            <div className="pl-4">4. Jika Nilai Akhir &lt; 60, Maka Seminar Harus Diulang</div>
          </div>

          {/* Tanda Tangan */}
          <div className="mt-12 grid grid-cols-2 gap-8 text-[12px]">
            <div>
              <div className="mt-5 font-medium">Pembimbing</div>
              <div className="h-16" />
              <div className="font-bold">{pembimbingName}</div>
              <div>NIP. {pembimbingNip}</div>
            </div>
            <div>
              <div>Bandung, {dateOnly}</div>
              <div className="font-medium">Reviewer</div>
              <div className="h-16" />
              <div className="font-bold">{reviewerName}</div>
              <div>NIP. {reviewerNip}</div>
            </div>
          </div>
        </div>

        <FooterSurat />
      </div>
    );
  };

  const renderLembarKoreksi = () => (
    <div className="bg-white p-8 sm:p-10 text-slate-900 text-[12px] leading-relaxed border border-slate-200 shadow-sm print:border-none print:shadow-none print:p-0 flex flex-col justify-between min-h-[268mm]">
      <div>
        <KopSurat />

        {/* Judul */}
        <div className="text-center mb-6">
          <div className="text-sm font-extrabold uppercase tracking-wide">
            LEMBAR KOREKSI SEMINAR SKRIPSI
          </div>
          <div className="text-sm font-extrabold uppercase tracking-wide">
            PROGRAM STUDI TEKNIK INFORMATIKA (S1)
          </div>
        </div>

        {/* Identitas */}
        <table className="w-full text-[12px] mb-5">
          <tbody>
            <tr>
              <td className="py-1 w-36 align-top">Nama</td>
              <td className="py-1 font-bold uppercase">{liveItem.studentName}</td>
            </tr>
            <tr>
              <td className="py-1 align-top">NIM</td>
              <td className="py-1 font-mono font-semibold">{liveItem.nim}</td>
            </tr>
            <tr>
              <td className="py-1 align-top">Judul Tugas Akhir</td>
              <td className="py-1 leading-snug">{liveItem.thesisTitle}</td>
            </tr>
            <tr>
              <td className="pt-4 pb-1 align-top">Pembimbing 1</td>
              <td className="pt-4 pb-1 font-semibold">{pembimbingName}</td>
            </tr>
            <tr>
              <td className="py-1 align-top">Reviewer</td>
              <td className="py-1 font-semibold">{reviewerName}</td>
            </tr>
          </tbody>
        </table>

        {/* Tabel Koreksi */}
        <table className="w-full border-collapse border border-slate-800 text-[12px] mt-4">
          <thead>
            <tr className="bg-slate-50 print:bg-white">
              <th className="border border-slate-800 py-2 px-2 text-center w-12">No.</th>
              <th className="border border-slate-800 py-2 px-3 text-center">
                Hal-Hal Yang Perlu Diperbaiki
              </th>
              <th className="border border-slate-800 py-2 px-3 text-center w-28">Selesai (*)</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: totalCorrectionRows }, (_, idx) => {
              const pointText = rawCorrectionPoints[idx] || '';
              return (
                <tr key={idx}>
                  <td className="border border-slate-800 py-2 px-2 text-center align-top">
                    {idx + 1}.
                  </td>
                  <td className="border border-slate-800 py-2 px-3 align-top min-h-[28px]">
                    {pointText}
                  </td>
                  <td className="border border-slate-800 py-2 px-3 text-center align-top" />
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Keterangan & Tanda Tangan Pembimbing */}
        <div className="mt-3 text-[11px] space-y-0.5">
          <div>(*) : Beri Tanda check list bila telah diperbaiki</div>
          <div className="pl-6">
            Lembaran ini ditandatangani ketika mahasiswa telah selesai melakukan perbaikan
          </div>
        </div>

        <div className="mt-8 text-center text-[12px]">
          <div className="font-medium">Pembimbing 1</div>
          <div className="h-16" />
          <div className="font-bold">{pembimbingName}</div>
          <div>NIP. {pembimbingNip}</div>
        </div>
      </div>

      <div>
        <div className="text-[11px] font-bold mb-2">
          (*) Lembar ini tidak boleh hilang karena akan menjadi syarat pengajuan sidang
        </div>
        <FooterSurat />
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 12mm 14mm;
          }
          body:has(#printable-seminar-docs) *:not(#printable-seminar-docs):not(#printable-seminar-docs *):not(:has(#printable-seminar-docs)) {
            display: none !important;
          }
          #printable-seminar-docs {
            display: block !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
        }
      `}</style>

      <div
        className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex flex-col overflow-hidden print:static print:bg-white print:p-0 print:overflow-visible"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {/* Toolbar (Hidden on Print) */}
        <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 space-y-3 shrink-0 shadow-xs print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {onlyLembarKoreksi
                  ? `Lembar Koreksi Seminar Skripsi — ${liveItem.studentName} (${liveItem.nim})`
                  : `Cetak Dokumen Seminar Skripsi — ${liveItem.studentName} (${liveItem.nim})`}
              </h3>
              <p className="text-xs text-slate-500">
                {onlyLembarKoreksi
                  ? 'Format Resmi UNIKOM (A4 Portrait) • Poin koreksi otomatis mengikuti input Dosen Reviewer'
                  : 'Format Resmi UNIKOM (A4 Portrait) • Nilai & Poin Koreksi otomatis mengikuti input Reviewer'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 h-9 px-4 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Dokumen</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 transition-colors"
                title="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Document Switcher Tabs */}
          {!onlyLembarKoreksi && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200/80">
                {(
                  [
                    { id: 'berita_acara', label: '1. Berita Acara', icon: FileText },
                    { id: 'hasil_evaluasi', label: '2. Hasil Evaluasi', icon: ClipboardCheck },
                    { id: 'lembar_koreksi', label: '3. Lembar Koreksi', icon: ListChecks },
                    { id: 'all', label: 'Cetak Semua (3 Dokumen)', icon: Layers },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = docType === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setDocType(tab.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        active
                          ? 'bg-white text-emerald-700 shadow-xs border border-emerald-200'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick-fill Berita Acara fields (optional) */}
          {!onlyLembarKoreksi && (docType === 'berita_acara' || docType === 'all') && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
              <input
                type="text"
                value={issue1}
                onChange={(e) => setIssue1(e.target.value)}
                placeholder="Masalah 1 (opsional)"
                className="h-8 px-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
              <input
                type="text"
                value={issue2}
                onChange={(e) => setIssue2(e.target.value)}
                placeholder="Masalah 2 (opsional)"
                className="h-8 px-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
              <input
                type="text"
                value={revisionDays}
                onChange={(e) => setRevisionDays(e.target.value)}
                placeholder="Lama perbaikan (hari)"
                className="h-8 px-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
              <input
                type="text"
                value={revStartDate}
                onChange={(e) => setRevStartDate(e.target.value)}
                placeholder="Tgl mulai (mis. 21-12-2024)"
                className="h-8 px-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
              <input
                type="text"
                value={revEndDate}
                onChange={(e) => setRevEndDate(e.target.value)}
                placeholder="Tgl selesai (mis. 28-12-2024)"
                className="h-8 px-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          )}
        </div>

        {/* Printable Document Preview Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-200/70 print:p-0 print:bg-white print:overflow-visible">
          <div id="printable-seminar-docs" className="max-w-[800px] mx-auto print:max-w-none print:w-full">
            {(docType === 'berita_acara' || docType === 'all') &&
              renderBeritaAcara(docType === 'all')}
            {(docType === 'hasil_evaluasi' || docType === 'all') &&
              renderHasilEvaluasi(docType === 'all')}
            {(docType === 'lembar_koreksi' || docType === 'all') &&
              renderLembarKoreksi()}
          </div>
        </div>
      </div>
    </>
  );
};
