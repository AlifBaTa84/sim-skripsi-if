import React, { useState, useMemo, useEffect } from 'react';
import { useSchedule } from '../../context/ScheduleContext';
import { dbRepository } from '../../db/repository';
import { PenggunaRecord } from '../../db/types';
import { 
  Printer, 
  Download, 
  FileSpreadsheet, 
  Building2, 
  Calendar, 
  FileText,
  CalendarDays,
  BarChart3,
  Layers,
  CheckCircle2,
  Clock,
  Archive,
  ChevronDown,
  ChevronUp,
  Users,
  ListFilter,
  ClipboardCheck,
  BookOpen,
  GraduationCap
} from 'lucide-react';
import { formatIndonesianDate, exportToCSV } from '../../utils/formatters';
import { CalendarDatePicker } from '../shared/CalendarDatePicker';
import { ScheduleItem } from '../../types';
import { SidangGradingModal } from '../dosen/SidangGradingModal';

export const RekapitulasiView: React.FC = () => {
  const { 
    schedules, 
    lecturers, 
    rooms, 
    timeSlots, 
    scheduledDates, 
    matrixCardCountsByDate,
    academicPeriods,
    activePeriod
  } = useSchedule();

  // Activity Tab: Seminar vs Sidang
  const [activeTab, setActiveTab] = useState<'seminar' | 'sidang'>('seminar');

  // Filters
  const [selectedPeriodFilter, setSelectedPeriodFilter] = useState<string>('all');
  const [selectedYearFilter, setSelectedYearFilter] = useState<string>('all');
  const [selectedSemesterFilter, setSelectedSemesterFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [filterDate, setFilterDate] = useState<string>('all');
  const [showComparison, setShowComparison] = useState<boolean>(true);
  const [gradingSidangItem, setGradingSidangItem] = useState<ScheduleItem | null>(null);
  const [usersList, setUsersList] = useState<PenggunaRecord[]>([]);

  useEffect(() => {
    let mounted = true;
    dbRepository
      .getUsers()
      .then(list => {
        if (mounted) setUsersList(list || []);
      })
      .catch(err => {
        console.warn('Gagal memuat data pengguna:', err);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const lecturerMap = new Map(lecturers.map(l => [l.id, l.name]));
  const lecturerObjMap = new Map(lecturers.map(l => [l.id, l]));
  const roomMap = new Map(rooms.map(r => [r.id, r.name]));
  const timeSlotMap = new Map(timeSlots.map(t => [t.id, t.label]));
  const periodMap = new Map(academicPeriods.map(p => [p.id, p]));

  // Tentukan Tahun Akademik sasaran laporan (dari filter tahun/periode atau periode aktif)
  const reportAcademicYear = useMemo(() => {
    if (selectedYearFilter !== 'all') return selectedYearFilter;
    if (selectedPeriodFilter !== 'all' && selectedPeriodFilter !== 'active') {
      return periodMap.get(selectedPeriodFilter)?.academicYear || activePeriod?.academicYear || '';
    }
    return activePeriod?.academicYear || '';
  }, [selectedYearFilter, selectedPeriodFilter, periodMap, activePeriod]);

  const ketuaPanitiaInfo = useMemo(() => {
    const activeDosen = usersList.filter(u => u.roles.includes('dosen') && u.is_active !== false);
    const ketuaPanitiaUser =
      (reportAcademicYear
        ? activeDosen.find(u => u.ketua_panitia_years?.includes(reportAcademicYear))
        : undefined) ||
      activeDosen.find(
        u => u.is_ketua_panitia && (!u.ketua_panitia_years || u.ketua_panitia_years.length === 0)
      );

    if (!ketuaPanitiaUser) return null;
    const matchedLecturer =
      (ketuaPanitiaUser.lecturer_id ? lecturerObjMap.get(ketuaPanitiaUser.lecturer_id) : undefined) ||
      lecturers.find(
        l =>
          l.name.toLowerCase() === ketuaPanitiaUser.nama.toLowerCase() ||
          l.email.toLowerCase() === ketuaPanitiaUser.email.toLowerCase()
      );

    return {
      name: matchedLecturer?.name || ketuaPanitiaUser.nama,
      nipLabel: matchedLecturer?.nip
        ? `NIP. ${matchedLecturer.nip}`
        : matchedLecturer?.nidn
        ? `NIDN. ${matchedLecturer.nidn}`
        : '',
    };
  }, [usersList, reportAcademicYear, lecturers, lecturerObjMap]);

  const seminarSchedules = useMemo(() =>
    schedules.filter(s => s.activityType === 'seminar'),
  [schedules]);

  const sidangSchedules = useMemo(() =>
    schedules.filter(s => !s.activityType || s.activityType === 'sidang'),
  [schedules]);

  const activeSchedules = activeTab === 'seminar' ? seminarSchedules : sidangSchedules;

  const isItemDone = (s: ScheduleItem) =>
    activeTab === 'seminar'
      ? s.status === 'completed' || s.seminarResult === 'lulus'
      : s.status === 'completed';

  // Unique academic years from periods
  const academicYears = useMemo(() => {
    return Array.from(new Set(academicPeriods.map(p => p.academicYear))).sort().reverse();
  }, [academicPeriods]);

  // Comparison Statistics across all periods for active activity
  const periodComparisonStats = useMemo(() => {
    return academicPeriods.map(p => {
      const items = activeSchedules.filter(s => s.academicPeriodId === p.id || (!s.academicPeriodId && p.isActive));
      const completed = items.filter(s =>
        activeTab === 'seminar' ? s.status === 'completed' || s.seminarResult === 'lulus' : s.status === 'completed'
      ).length;
      const scheduled = items.filter(s =>
        s.status === 'scheduled' && !(activeTab === 'seminar' && s.seminarResult === 'lulus')
      ).length;
      const unassigned = items.filter(s => s.status === 'unassigned').length;

      return {
        period: p,
        total: items.length,
        scheduled,
        completed,
        unassigned,
      };
    });
  }, [academicPeriods, activeSchedules, activeTab]);

  // Filtered schedules for report
  const filteredReportList = useMemo(() => {
    return activeSchedules.filter(item => {
      // 1. Filter Period
      if (selectedPeriodFilter === 'active') {
        const itemPeriodId = item.academicPeriodId || (activePeriod?.id || '');
        if (activePeriod && itemPeriodId !== activePeriod.id) return false;
      } else if (selectedPeriodFilter !== 'all') {
        const itemPeriodId = item.academicPeriodId || (activePeriod?.id || '');
        if (itemPeriodId !== selectedPeriodFilter) return false;
      }

      // 2. Filter Year
      if (selectedYearFilter !== 'all') {
        const p = item.academicPeriodId ? periodMap.get(item.academicPeriodId) : activePeriod;
        if (p && p.academicYear !== selectedYearFilter) return false;
      }

      // 3. Filter Semester
      if (selectedSemesterFilter !== 'all') {
        const p = item.academicPeriodId ? periodMap.get(item.academicPeriodId) : activePeriod;
        if (p && p.semester !== selectedSemesterFilter) return false;
      }

      // 4. Filter Status
      if (selectedStatusFilter !== 'all') {
        const done = activeTab === 'seminar'
          ? item.status === 'completed' || item.seminarResult === 'lulus'
          : item.status === 'completed';
        if (selectedStatusFilter === 'completed' && !done) return false;
        if (selectedStatusFilter === 'scheduled' && (item.status !== 'scheduled' || done)) return false;
        if (selectedStatusFilter === 'unassigned' && item.status !== 'unassigned') return false;
      }

      // 5. Filter Date
      if (filterDate !== 'all' && item.date !== filterDate) {
        return false;
      }

      return true;
    });
  }, [
    activeSchedules,
    activeTab,
    selectedPeriodFilter,
    selectedYearFilter,
    selectedSemesterFilter,
    selectedStatusFilter,
    filterDate,
    activePeriod,
    periodMap
  ]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const periodLabel = selectedPeriodFilter === 'active'
      ? `TA_${activePeriod?.academicYear.replace('/', '-')}_${activePeriod?.semester}`
      : selectedPeriodFilter === 'all'
      ? 'Semua_Periode'
      : `Periode_${selectedPeriodFilter}`;

    if (activeTab === 'seminar') {
      const headers = [
        'No',
        'Tahun Akademik',
        'Semester',
        'Tanggal Seminar',
        'Slot Waktu',
        'Ruangan',
        'NIM',
        'Nama Mahasiswa',
        'Program Studi',
        'Judul Skripsi',
        'Dosen Reviewer',
        'Dosen Pembimbing',
        'Nilai Seminar',
        'Hasil Seminar',
        'Status'
      ];

      const rows = filteredReportList.map((item, index) => {
        const p = item.academicPeriodId ? periodMap.get(item.academicPeriodId) : activePeriod;
        const done = item.status === 'completed' || item.seminarResult === 'lulus';
        const statusLabel = done ? 'Selesai (Lulus)' : item.status === 'scheduled' ? 'Terjadwal' : 'Antrean';
        const hasilLabel =
          item.seminarResult === 'lulus'
            ? 'Lulus'
            : item.seminarResult === 'belum_lulus'
            ? 'Belum Lulus'
            : 'Belum Dinilai';

        return [
          index + 1,
          p ? p.academicYear : '2025/2026',
          p ? p.semester : 'Genap',
          item.date ? formatIndonesianDate(item.date) : '-',
          timeSlotMap.get(item.timeSlotId || '') || '-',
          roomMap.get(item.roomId || '') || '-',
          item.nim,
          item.studentName,
          item.studyProgram,
          item.thesisTitle,
          lecturerMap.get(item.examiner1Id) || '-',
          lecturerMap.get(item.examiner2Id) || item.advisorName || '-',
          item.seminarScore !== undefined && item.seminarScore !== '' ? Number(item.seminarScore).toFixed(2) : '-',
          hasilLabel,
          statusLabel
        ];
      });

      exportToCSV(`Rekapitulasi_Seminar_${periodLabel}`, [headers, ...rows]);
      return;
    }

    const headers = [
      'No',
      'Tahun Akademik',
      'Semester',
      'Tanggal Sidang',
      'Slot Waktu',
      'Ruangan',
      'NIM',
      'Nama Mahasiswa',
      'Program Studi',
      'Judul Skripsi',
      'Penguji 1 (Ketua Penguji)',
      'Penguji 2 (Pembimbing)',
      'Penguji 3 (Komprehensif)',
      'Nilai Seminar',
      'Total Nilai Sidang',
      'Nilai Akhir',
      'Grade',
      'Status Sidang'
    ];

    const rows = filteredReportList.map((item, index) => {
      const p = item.academicPeriodId ? periodMap.get(item.academicPeriodId) : activePeriod;
      const statusLabel =
        item.status === 'completed' ? 'Selesai' :
        item.status === 'scheduled' ? 'Terjadwal' : 'Antrean';

      return [
        index + 1,
        p ? p.academicYear : '2025/2026',
        p ? p.semester : 'Genap',
        item.date ? formatIndonesianDate(item.date) : '-',
        timeSlotMap.get(item.timeSlotId || '') || '-',
        roomMap.get(item.roomId || '') || '-',
        item.nim,
        item.studentName,
        item.studyProgram,
        item.thesisTitle,
        lecturerMap.get(item.examiner1Id) || '-',
        lecturerMap.get(item.examiner2Id) || item.advisorName || '-',
        lecturerMap.get(item.examiner3Id) || '-',
        item.sidangAssessment ? item.sidangAssessment.nilaiSeminar.toFixed(2) : (item.seminarScore ? Number(item.seminarScore).toFixed(2) : '-'),
        item.sidangAssessment ? item.sidangAssessment.totalNilaiSidang.toFixed(2) : '-',
        item.sidangAssessment ? item.sidangAssessment.totalNilaiAkhir.toFixed(2) : '-',
        item.sidangAssessment ? item.sidangAssessment.grade : '-',
        statusLabel
      ];
    });

    exportToCSV(`Rekapitulasi_Sidang_Skripsi_${periodLabel}`, [headers, ...rows]);
  };

  return (
    <div className="space-y-6">
      {/* ── Top Header Card (Dashboard Integrated) ── */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                activeTab === 'seminar'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200'
              }`}>
                Laporan &amp; Rekapitulasi Terpusat
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1.5 flex items-center gap-2">
              <CalendarDays className={`w-5 h-5 ${activeTab === 'seminar' ? 'text-emerald-600' : 'text-indigo-600'}`} />
              <span>
                {activeTab === 'seminar'
                  ? 'Rekapitulasi Jadwal Seminar Skripsi'
                  : 'Rekapitulasi Jadwal Sidang Skripsi IF UNIKOM'}
              </span>
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              {activeTab === 'seminar'
                ? 'Laporan tabular pelaksanaan seminar, penilaian reviewer, status kelulusan, dan perbandingan antarperiode.'
                : 'Laporan tabular pelaksanaan sidang skripsi, penilaian majelis 3 penguji, dan perbandingan antarperiode.'}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 h-10 px-4 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl shadow-2xs transition-colors"
            >
              <Download className={`w-4 h-4 ${activeTab === 'seminar' ? 'text-emerald-600' : 'text-indigo-600'}`} />
              <span>Unduh CSV</span>
            </button>
            <button
              onClick={handlePrint}
              className={`flex items-center gap-2 h-10 px-5 text-sm font-semibold text-white rounded-xl shadow-xs transition-colors ${
                activeTab === 'seminar'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Laporan</span>
            </button>
          </div>
        </div>

        {/* Activity Switcher Tabs (Seminar vs Sidang) */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200/80">
          <button
            type="button"
            onClick={() => setActiveTab('seminar')}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'seminar'
                ? 'bg-white text-emerald-700 shadow-xs border border-emerald-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Rekap &amp; Laporan Seminar</span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono ${
              activeTab === 'seminar' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
            }`}>
              {seminarSchedules.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sidang')}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'sidang'
                ? 'bg-white text-indigo-700 shadow-xs border border-indigo-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Rekap &amp; Laporan Sidang</span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono ${
              activeTab === 'sidang' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-200 text-slate-600'
            }`}>
              {sidangSchedules.length}
            </span>
          </button>
        </div>
      </div>

      {/* ── Filter Bar (Dashboard Integrated) ── */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4 print:hidden">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Filter Rekapitulasi</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Hasil:</span>
            <span className={`text-xs font-bold px-3 py-1 rounded-full font-mono border ${
              activeTab === 'seminar'
                ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                : 'text-indigo-700 bg-indigo-50 border-indigo-200'
            }`}>
              {filteredReportList.length} Data {activeTab === 'seminar' ? 'Seminar' : 'Sidang'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Filter Periode Akademik */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Periode Akademik:</label>
            <select
              value={selectedPeriodFilter}
              onChange={e => setSelectedPeriodFilter(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
            >
              <option value="active">
                Periode Aktif {activePeriod ? `(${activePeriod.academicYear} ${activePeriod.semester})` : ''}
              </option>
              <option value="all">Semua Periode Akademik</option>
              {academicPeriods.map(p => (
                <option key={p.id} value={p.id}>
                  TA {p.academicYear} {p.semester} ({p.status}){p.isActive ? ' ★' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Tahun Akademik */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Tahun Akademik:</label>
            <select
              value={selectedYearFilter}
              onChange={e => setSelectedYearFilter(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
            >
              <option value="all">Semua Tahun</option>
              {academicYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          {/* Filter Semester */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Semester:</label>
            <select
              value={selectedSemesterFilter}
              onChange={e => setSelectedSemesterFilter(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
            >
              <option value="all">Semua Semester</option>
              <option value="Ganjil">Ganjil</option>
              <option value="Genap">Genap</option>
            </select>
          </div>

          {/* ── Filter Status Aktivitas */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {activeTab === 'seminar' ? 'Status Seminar:' : 'Status Sidang:'}
            </label>
            <select
              value={selectedStatusFilter}
              onChange={e => setSelectedStatusFilter(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
            >
              <option value="all">Semua Status</option>
              <option value="completed">
                {activeTab === 'seminar' ? '✅ Selesai / Lulus Seminar' : '✅ Selesai Sidang'}
              </option>
              <option value="scheduled">📅 Terjadwal</option>
              <option value="unassigned">🕐 Antrean (Belum Terjadwal)</option>
            </select>
          </div>

          {/* Filter Tanggal */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {activeTab === 'seminar' ? 'Tanggal Seminar:' : 'Tanggal Sidang:'}
            </label>
            <CalendarDatePicker
              value={filterDate}
              onChange={setFilterDate}
              highlightedDates={scheduledDates}
              dateCounts={matrixCardCountsByDate}
              allowAll={true}
              allLabel="Semua Tanggal"
            />
          </div>
        </div>
      </div>

      {/* ── Summary Stats Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 print:hidden">
        {/* Total Selesai ditampilkan */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Ditampilkan</p>
            <p className="text-xl font-bold text-slate-900">{filteredReportList.length}</p>
          </div>
        </div>
        {/* Selesai */}
        <button
          onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'completed' ? 'all' : 'completed')}
          className={`rounded-2xl p-4 border shadow-xs flex items-center gap-3 text-left transition-all ${
            selectedStatusFilter === 'completed'
              ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-200'
              : 'bg-white border-slate-200/80 hover:bg-emerald-50/60 hover:border-emerald-200'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-emerald-700">
              {activeTab === 'seminar' ? 'Lulus / Selesai' : 'Selesai Sidang'}
            </p>
            <p className="text-xl font-bold text-emerald-800">
              {activeSchedules.filter(s => isItemDone(s)).length}
            </p>
          </div>
        </button>
        {/* Terjadwal */}
        <button
          onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'scheduled' ? 'all' : 'scheduled')}
          className={`rounded-2xl p-4 border shadow-xs flex items-center gap-3 text-left transition-all ${
            selectedStatusFilter === 'scheduled'
              ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-200'
              : 'bg-white border-slate-200/80 hover:bg-blue-50/60 hover:border-blue-200'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-blue-700">Terjadwal</p>
            <p className="text-xl font-bold text-blue-800">
              {activeSchedules.filter(s => s.status === 'scheduled' && !isItemDone(s)).length}
            </p>
          </div>
        </button>
        {/* Antrean */}
        <button
          onClick={() => setSelectedStatusFilter(selectedStatusFilter === 'unassigned' ? 'all' : 'unassigned')}
          className={`rounded-2xl p-4 border shadow-xs flex items-center gap-3 text-left transition-all ${
            selectedStatusFilter === 'unassigned'
              ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-200'
              : 'bg-white border-slate-200/80 hover:bg-amber-50/60 hover:border-amber-200'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-amber-700">Antrean</p>
            <p className="text-xl font-bold text-amber-800">
              {activeSchedules.filter(s => s.status === 'unassigned').length}
            </p>
          </div>
        </button>
      </div>

      {/* ── Perbandingan Jumlah Peserta Sidang Antarperiode ── */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden print:hidden">
        <div 
          onClick={() => setShowComparison(!showComparison)}
          className="p-4 bg-slate-50/80 hover:bg-slate-100/80 flex items-center justify-between cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">
              {activeTab === 'seminar'
                ? 'Perbandingan Jumlah Peserta Seminar Antarperiode'
                : 'Perbandingan Jumlah Peserta Sidang Antarperiode'}
            </h3>
            <span className="text-xs text-slate-500">
              ({periodComparisonStats.length} periode tercatat)
            </span>
          </div>

          <button className="text-slate-400 hover:text-slate-600">
            {showComparison ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {showComparison && (
          <div className="p-4 overflow-x-auto border-t border-slate-200">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                  <th className="p-2.5">Tahun Akademik</th>
                  <th className="p-2.5">Semester</th>
                  <th className="p-2.5 text-center">Status Periode</th>
                  <th className="p-2.5 text-center">Periode Aktif</th>
                  <th className="p-2.5 text-center font-bold text-slate-900">Total Pengajuan</th>
                  <th className="p-2.5 text-center text-emerald-700">
                    {activeTab === 'seminar' ? 'Lulus / Selesai' : 'Sidang Selesai'}
                  </th>
                  <th className="p-2.5 text-center text-blue-700">Terjadwal</th>
                  <th className="p-2.5 text-center text-amber-700">Antrean</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {periodComparisonStats.map(({ period, total, scheduled, completed, unassigned }) => (
                  <tr key={period.id} className={period.isActive ? 'bg-indigo-50/40 font-semibold' : 'hover:bg-slate-50/50'}>
                    <td className="p-2.5 font-bold text-slate-900">{period.academicYear}</td>
                    <td className="p-2.5">{period.semester}</td>
                    <td className="p-2.5 text-center capitalize">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        period.status === 'berjalan' ? 'bg-emerald-100 text-emerald-800' :
                        period.status === 'persiapan' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {period.status}
                      </span>
                    </td>
                    <td className="p-2.5 text-center">
                      {period.isActive ? (
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          Aktif
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center font-bold text-slate-900">{total}</td>
                    <td className="p-2.5 text-center text-emerald-700 font-semibold">{completed}</td>
                    <td className="p-2.5 text-center text-blue-700 font-semibold">{scheduled}</td>
                    <td className="p-2.5 text-center text-amber-700 font-semibold">{unassigned}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Printable & Viewable Report Card ── */}
      <style>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 10mm;
          }
          #printable-report-area,
          #printable-report-area * {
            overflow: visible !important;
          }
          #printable-report-area table {
            width: 100% !important;
            table-layout: auto !important;
            border-collapse: collapse !important;
            font-size: 9pt !important;
          }
          #printable-report-area th,
          #printable-report-area td {
            min-width: 0 !important;
            padding: 4px 6px !important;
            word-break: break-word !important;
            white-space: normal !important;
          }
          #printable-report-area tr {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          #printable-report-area thead {
            display: table-header-group !important;
          }
        }
      `}</style>
      <div
        id="printable-report-area"
        className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 md:p-8 overflow-hidden print:overflow-visible print:border-none print:shadow-none print:p-0"
      >
        {/* Institutional Print Header */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b-2 border-slate-900 gap-4">
          <img
            src="/logo-unikom.png"
            alt="Logo UNIKOM"
            className="w-16 h-16 object-contain shrink-0"
          />
          <div className="text-center flex-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              UNIVERSITAS KOMPUTER INDONESIA (UNIKOM)
            </h2>
            <h1 className="text-base font-bold uppercase tracking-wide text-slate-900 leading-tight mt-0.5">
              PANITIA SKRIPSI PROGRAM STUDI TEKNIK INFORMATIKA
            </h1>
            <p className="text-xs text-slate-700 mt-1 font-semibold">
              Tahun Akademik {reportAcademicYear || activePeriod?.academicYear || '-'}
            </p>
            {filterDate !== 'all' && (
              <p className="text-xs font-bold text-indigo-700 mt-1 print:text-black">
                Hari/Tanggal {activeTab === 'seminar' ? 'Seminar' : 'Sidang'}: {formatIndonesianDate(filterDate, true)}
              </p>
            )}
          </div>
          <div className="w-16 shrink-0 hidden sm:block print:block" />
        </div>

        {/* Table (Tabular Report per Aktivitas) */}
        <div className="overflow-x-auto print:overflow-visible">
          {activeTab === 'seminar' ? (
            <table className="w-full text-left text-sm border border-slate-200">
              <thead>
                <tr className="bg-emerald-50/70 text-slate-700 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                  <th className="p-2.5 border-r border-slate-200 text-center w-10">No</th>
                  <th className="p-2.5 border-r border-slate-200 min-w-[110px]">Periode</th>
                  <th className="p-2.5 border-r border-slate-200 min-w-[140px]">Waktu &amp; Ruang</th>
                  <th className="p-2.5 border-r border-slate-200 min-w-[180px]">Mahasiswa</th>
                  <th className="p-2.5 border-r border-slate-200 min-w-[220px]">Judul Skripsi</th>
                  <th className="p-2.5 border-r border-slate-200 min-w-[160px]">Dosen Reviewer</th>
                  <th className="p-2.5 border-r border-slate-200 min-w-[160px]">Dosen Pembimbing</th>
                  <th className="p-2.5 border-r border-slate-200 text-center min-w-[85px]">Nilai</th>
                  <th className="p-2.5 text-center min-w-[110px]">Status &amp; Hasil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredReportList.length > 0 ? (
                  filteredReportList.map((item, idx) => {
                    const p = item.academicPeriodId ? periodMap.get(item.academicPeriodId) : activePeriod;
                    const rev = lecturerObjMap.get(item.examiner1Id);
                    const adv = lecturerObjMap.get(item.examiner2Id);
                    const isSemDone = item.status === 'completed' || item.seminarResult === 'lulus';
                    const hasScore = item.seminarScore !== undefined && item.seminarScore !== '';

                    return (
                      <tr key={item.id} className="hover:bg-emerald-50/20">
                        <td className="p-2.5 border-r border-slate-200 text-center font-semibold text-slate-500 align-top text-xs">
                          {idx + 1}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 align-top text-xs">
                          <div className="font-bold text-slate-900">{p ? p.academicYear : '2025/2026'}</div>
                          <div className="text-[11px] text-emerald-700 font-semibold">{p ? p.semester : 'Genap'}</div>
                        </td>
                        <td className="p-2.5 border-r border-slate-200 align-top space-y-1 text-xs">
                          {item.date ? (
                            <>
                              <div className="font-bold text-slate-900 flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-emerald-600 print:hidden" />
                                <span>{formatIndonesianDate(item.date)}</span>
                              </div>
                              <div className="font-mono text-[11px] font-semibold text-emerald-700 print:text-black">
                                {timeSlotMap.get(item.timeSlotId || '') || '-'} WIB
                              </div>
                              <div className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                                <Building2 className="w-3 h-3 text-slate-400 print:hidden" />
                                <span>Ruang {roomMap.get(item.roomId || '') || '-'}</span>
                              </div>
                            </>
                          ) : (
                            <span className="text-amber-700 italic font-semibold">Belum Dijadwalkan</span>
                          )}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 align-top text-xs">
                          <div className="font-bold text-slate-900 leading-tight uppercase">{item.studentName}</div>
                          <div className="font-mono text-[11px] text-slate-500 mt-0.5">NIM: {item.nim}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{item.studyProgram}</div>
                        </td>
                        <td className="p-2.5 border-r border-slate-200 align-top text-xs">
                          <p className="text-slate-700 leading-relaxed font-medium">&ldquo;{item.thesisTitle}&rdquo;</p>
                        </td>
                        <td className="p-2.5 border-r border-slate-200 align-top text-xs font-semibold text-slate-900">
                          {rev ? rev.name : item.reviewerName || '-'}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 align-top text-xs font-semibold text-slate-900">
                          {adv ? adv.name : item.advisorName || '-'}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 align-top text-center font-mono text-xs font-bold text-slate-800">
                          {hasScore ? Number(item.seminarScore).toFixed(2) : '-'}
                        </td>
                        <td className="p-2.5 align-top text-center text-xs space-y-1">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isSemDone
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : item.seminarResult === 'belum_lulus'
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : item.status === 'scheduled'
                              ? 'bg-blue-100 text-blue-800 border border-blue-300'
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}>
                            {isSemDone
                              ? 'Lulus (Selesai)'
                              : item.seminarResult === 'belum_lulus'
                              ? 'Belum Lulus'
                              : item.status === 'scheduled'
                              ? 'Terjadwal'
                              : 'Antrean'}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-slate-400">
                      Tidak ada jadwal seminar ditemukan untuk kriteria filter yang dipilih.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-sm border border-slate-200">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                  <th className="p-2.5 border-r border-slate-200 text-center w-10">No</th>
                  <th className="p-2.5 border-r border-slate-200 min-w-[110px]">Periode</th>
                  <th className="p-2.5 border-r border-slate-200 min-w-[140px]">Waktu &amp; Ruang</th>
                  <th className="p-2.5 border-r border-slate-200 min-w-[180px]">Mahasiswa</th>
                  <th className="p-2.5 border-r border-slate-200 min-w-[220px]">Judul Skripsi</th>
                  <th className="p-2.5 border-r border-slate-200 min-w-[150px]">P1 (Ketua)</th>
                  <th className="p-2.5 border-r border-slate-200 min-w-[150px]">P2 (Pembimbing)</th>
                  <th className="p-2.5 border-r border-slate-200 min-w-[150px]">P3 (Komprehensif)</th>
                  <th className="p-2.5 text-center min-w-[120px]">Nilai &amp; Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredReportList.length > 0 ? (
                  filteredReportList.map((item, idx) => {
                    const p = item.academicPeriodId ? periodMap.get(item.academicPeriodId) : activePeriod;
                    const p1 = lecturerObjMap.get(item.examiner1Id);
                    const p2 = lecturerObjMap.get(item.examiner2Id);
                    const p3 = lecturerObjMap.get(item.examiner3Id);

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/50">
                        <td className="p-2.5 border-r border-slate-200 text-center font-semibold text-slate-500 align-top text-xs">
                          {idx + 1}
                        </td>

                        <td className="p-2.5 border-r border-slate-200 align-top text-xs">
                          <div className="font-bold text-slate-900">{p ? p.academicYear : '2025/2026'}</div>
                          <div className="text-[11px] text-indigo-700 font-semibold">{p ? p.semester : 'Genap'}</div>
                        </td>

                        <td className="p-2.5 border-r border-slate-200 align-top space-y-1 text-xs">
                          {item.date ? (
                            <>
                              <div className="font-bold text-slate-900 flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-indigo-600 print:hidden" />
                                <span>{formatIndonesianDate(item.date)}</span>
                              </div>
                              <div className="font-mono text-[11px] font-semibold text-indigo-700 print:text-black">
                                {timeSlotMap.get(item.timeSlotId || '') || '-'} WIB
                              </div>
                              <div className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                                <Building2 className="w-3 h-3 text-slate-400 print:hidden" />
                                <span>Ruang {roomMap.get(item.roomId || '') || '-'}</span>
                              </div>
                            </>
                          ) : (
                            <span className="text-amber-700 italic font-semibold">Belum Dijadwalkan</span>
                          )}
                        </td>

                        <td className="p-2.5 border-r border-slate-200 align-top text-xs">
                          <div className="font-bold text-slate-900 leading-tight uppercase">{item.studentName}</div>
                          <div className="font-mono text-[11px] text-slate-500 mt-0.5">NIM: {item.nim}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{item.studyProgram}</div>
                        </td>

                        <td className="p-2.5 border-r border-slate-200 align-top text-xs">
                          <p className="text-slate-700 leading-relaxed font-medium">&ldquo;{item.thesisTitle}&rdquo;</p>
                        </td>

                        <td className="p-2.5 border-r border-slate-200 align-top text-xs font-semibold text-slate-900">
                          {p1 ? p1.name : '-'}
                        </td>

                        <td className="p-2.5 border-r border-slate-200 align-top text-xs font-semibold text-slate-900">
                          {p2 ? p2.name : item.advisorName || '-'}
                        </td>

                        <td className="p-2.5 border-r border-slate-200 align-top text-xs font-semibold text-slate-900">
                          {p3 ? p3.name : '-'}
                        </td>

                        <td className="p-2.5 align-top text-center text-xs space-y-1.5">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                            item.status === 'completed'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : item.status === 'scheduled'
                              ? 'bg-blue-100 text-blue-800 border border-blue-300'
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}>
                            {item.status === 'completed' ? 'Selesai' : item.status === 'scheduled' ? 'Terjadwal' : 'Antrean'}
                          </span>
                          {item.sidangAssessment && (
                            <div className="font-mono text-[11px] font-bold text-slate-700">
                              {item.sidangAssessment.totalNilaiAkhir.toFixed(2)} ({item.sidangAssessment.grade})
                            </div>
                          )}
                          {(item.status === 'scheduled' || item.status === 'completed') && (
                            <div className="print:hidden">
                              <button
                                type="button"
                                onClick={() => setGradingSidangItem(item)}
                                className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors"
                                title="Edit atau perbarui nilai sidang"
                              >
                                <ClipboardCheck className="w-3 h-3" />
                                <span>Edit Nilai</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-slate-400">
                      Tidak ada jadwal sidang ditemukan untuk kriteria filter yang dipilih.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Signatures */}
        <div className="mt-8 pt-6 flex justify-between items-end text-xs text-slate-800">
          <div>
            <p className="text-[11px] text-slate-500">
              Dokumen dicetak secara resmi melalui SIM Skripsi IF UNIKOM
            </p>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">
              Dicetak pada: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>

          <div className="text-center min-w-[200px]">
            <p>Bandung, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <p className="font-bold mt-1">Ketua Panitia Skripsi</p>
            <div className="h-16" />
            {ketuaPanitiaInfo ? (
              <>
                <p className="font-bold underline">{ketuaPanitiaInfo.name}</p>
                {ketuaPanitiaInfo.nipLabel && (
                  <p className="text-[11px] text-slate-500">{ketuaPanitiaInfo.nipLabel}</p>
                )}
              </>
            ) : (
              <>
                <p className="font-bold underline text-slate-400">(Belum Ditetapkan)</p>
                <p className="text-[10px] text-slate-400 print:hidden">
                  Set status &ldquo;Ketua Panitia Skripsi&rdquo; di Data Pengguna
                </p>
              </>
            )}
          </div>
        </div>
      </div>
      {/* Admin Edit / Update Nilai Sidang Modal */}
      <SidangGradingModal
        item={gradingSidangItem}
        examinerRole="ketua"
        lecturerName="Administrator"
        isOpen={!!gradingSidangItem}
        onClose={() => setGradingSidangItem(null)}
      />
    </div>
  );
};
