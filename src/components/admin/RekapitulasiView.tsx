import React, { useState, useMemo, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { useSchedule } from '../../context/ScheduleContext';
import { dbRepository } from '../../db/repository';
import { PenggunaRecord } from '../../db/types';
import {
  Building2,
  Calendar,
  FileText,
  CalendarDays,
  BarChart3,
  Layers,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  BookOpen,
  GraduationCap,
  Eye,
} from 'lucide-react';
import { formatIndonesianDate, exportToCSV } from '../../utils/formatters';
import { CalendarDatePicker } from '../shared/CalendarDatePicker';
import { ScheduleItem } from '../../types';
import { SidangGradingModal } from '../dosen/SidangGradingModal';
import { Pagination, usePagination, DEFAULT_PAGE_SIZE } from '../shared/Pagination';
import { OfficialReportDocument } from './OfficialReportDocument';
import { OfficialReportPreviewModal } from './OfficialReportPreviewModal';

export const RekapitulasiView: React.FC = () => {
  const {
    schedules,
    lecturers,
    rooms,
    timeSlots,
    scheduledDates,
    matrixCardCountsByDate,
    academicPeriods,
    activePeriod,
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
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);
  const [usersList, setUsersList] = useState<PenggunaRecord[]>([]);

  useEffect(() => {
    let mounted = true;
    dbRepository
      .getUsers()
      .then((list) => {
        if (mounted) setUsersList(list || []);
      })
      .catch((err) => {
        console.warn('Gagal memuat data pengguna:', err);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const lecturerMap = new Map(lecturers.map((l) => [l.id, l.name]));
  const lecturerObjMap = new Map(lecturers.map((l) => [l.id, l]));
  const roomMap = new Map(rooms.map((r) => [r.id, r.name]));
  const timeSlotMap = new Map(timeSlots.map((t) => [t.id, t.label]));
  const periodMap = new Map(academicPeriods.map((p) => [p.id, p]));

  // Tentukan Tahun Akademik sasaran laporan (dari filter tahun/periode atau periode aktif)
  const reportAcademicYear = useMemo(() => {
    if (selectedYearFilter !== 'all') return selectedYearFilter;
    if (selectedPeriodFilter !== 'all' && selectedPeriodFilter !== 'active') {
      return periodMap.get(selectedPeriodFilter)?.academicYear || activePeriod?.academicYear || '';
    }
    return activePeriod?.academicYear || '';
  }, [selectedYearFilter, selectedPeriodFilter, periodMap, activePeriod]);

  const ketuaPanitiaInfo = useMemo(() => {
    const activeDosen = usersList.filter((u) => u.roles.includes('dosen') && u.is_active !== false);
    const ketuaPanitiaUser =
      (reportAcademicYear
        ? activeDosen.find((u) => u.ketua_panitia_years?.includes(reportAcademicYear))
        : undefined) ||
      activeDosen.find(
        (u) => u.is_ketua_panitia && (!u.ketua_panitia_years || u.ketua_panitia_years.length === 0)
      );

    if (!ketuaPanitiaUser) return null;
    const matchedLecturer =
      (ketuaPanitiaUser.lecturer_id ? lecturerObjMap.get(ketuaPanitiaUser.lecturer_id) : undefined) ||
      lecturers.find(
        (l) =>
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

  const seminarSchedules = useMemo(
    () => schedules.filter((s) => s.activityType === 'seminar'),
    [schedules]
  );

  const sidangSchedules = useMemo(
    () => schedules.filter((s) => !s.activityType || s.activityType === 'sidang'),
    [schedules]
  );

  const activeSchedules = useMemo(() => {
    const raw = activeTab === 'seminar' ? seminarSchedules : sidangSchedules;
    // Hindari penghitungan ganda jika terdapat duplikasi id
    const uniqueMap = new Map<string, ScheduleItem>();
    for (const item of raw) {
      if (!uniqueMap.has(item.id)) uniqueMap.set(item.id, item);
    }
    return Array.from(uniqueMap.values());
  }, [activeTab, seminarSchedules, sidangSchedules]);

  // Definisi status tunggal (mutually exclusive) mengikuti business logic aplikasi
  const classifyStatus = (s: ScheduleItem): 'completed' | 'scheduled' | 'unassigned' => {
    if (activeTab === 'seminar') {
      if (s.status === 'completed' || s.seminarResult === 'lulus') return 'completed';
      if (s.status === 'scheduled') return 'scheduled';
      return 'unassigned';
    }
    if (s.status === 'completed') return 'completed';
    if (s.status === 'scheduled') return 'scheduled';
    return 'unassigned';
  };

  // Unique academic years from periods
  const academicYears = useMemo(() => {
    return Array.from(new Set(academicPeriods.map((p) => p.academicYear))).sort().reverse();
  }, [academicPeriods]);

  // Comparison Statistics across all periods for active activity (1 item = 1 periode)
  const periodComparisonStats = useMemo(() => {
    return academicPeriods.map((p) => {
      const items = activeSchedules.filter((s) => {
        const targetPeriodId = s.academicPeriodId || activePeriod?.id || '';
        return targetPeriodId === p.id;
      });
      let completed = 0;
      let scheduled = 0;
      let unassigned = 0;
      for (const s of items) {
        const st = classifyStatus(s);
        if (st === 'completed') completed++;
        else if (st === 'scheduled') scheduled++;
        else unassigned++;
      }

      return {
        period: p,
        total: items.length,
        scheduled,
        completed,
        unassigned,
      };
    });
  }, [academicPeriods, activeSchedules, activeTab, activePeriod]);

  // Data sesuai cakupan filter Periode, Tahun, Semester, dan Tanggal (sebelum filter Status)
  const scopedSchedules = useMemo(() => {
    return activeSchedules.filter((item) => {
      if (selectedPeriodFilter === 'active') {
        const itemPeriodId = item.academicPeriodId || activePeriod?.id || '';
        if (!activePeriod || itemPeriodId !== activePeriod.id) return false;
      } else if (selectedPeriodFilter !== 'all') {
        const itemPeriodId = item.academicPeriodId || activePeriod?.id || '';
        if (itemPeriodId !== selectedPeriodFilter) return false;
      }

      if (selectedYearFilter !== 'all') {
        const p = item.academicPeriodId ? periodMap.get(item.academicPeriodId) : activePeriod;
        if (!p || p.academicYear !== selectedYearFilter) return false;
      }

      if (selectedSemesterFilter !== 'all') {
        const p = item.academicPeriodId ? periodMap.get(item.academicPeriodId) : activePeriod;
        if (!p || p.semester !== selectedSemesterFilter) return false;
      }

      if (filterDate !== 'all' && item.date !== filterDate) {
        return false;
      }

      return true;
    });
  }, [
    activeSchedules,
    selectedPeriodFilter,
    selectedYearFilter,
    selectedSemesterFilter,
    filterDate,
    activePeriod,
    periodMap,
  ]);

  // Filtered schedules for table & report (konsisten dengan KPI + filter Status)
  const filteredReportList = useMemo(() => {
    if (selectedStatusFilter === 'all') return scopedSchedules;
    return scopedSchedules.filter((item) => classifyStatus(item) === selectedStatusFilter);
  }, [scopedSchedules, selectedStatusFilter, activeTab]);

  // KPI aktual dari cakupan filter aktif (Total = Selesai + Terjadwal + Antrean)
  const kpiStats = useMemo(() => {
    let completed = 0;
    let scheduled = 0;
    let unassigned = 0;
    for (const s of scopedSchedules) {
      const st = classifyStatus(s);
      if (st === 'completed') completed++;
      else if (st === 'scheduled') scheduled++;
      else unassigned++;
    }
    const total = scopedSchedules.length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, scheduled, unassigned, completionRate };
  }, [scopedSchedules, activeTab]);

  // Perbandingan ringkas Periode Aktif vs Seluruh Periode Akademik (selalu dari DB aktual)
  const scopeComparisonSummary = useMemo(() => {
    const allTotal = activeSchedules.length;
    const activeTotal = activePeriod
      ? activeSchedules.filter((s) => (s.academicPeriodId || activePeriod.id) === activePeriod.id).length
      : 0;
    return { allTotal, activeTotal };
  }, [activeSchedules, activePeriod]);

  const scopeLabel = useMemo(() => {
    if (selectedPeriodFilter === 'active') {
      return activePeriod
        ? `Periode Aktif (${activePeriod.academicYear} ${activePeriod.semester})`
        : 'Periode Aktif';
    }
    if (selectedPeriodFilter === 'all') {
      return 'Seluruh Periode Akademik';
    }
    const p = periodMap.get(selectedPeriodFilter);
    return p ? `TA ${p.academicYear} ${p.semester}` : 'Periode Terpilih';
  }, [selectedPeriodFilter, activePeriod, periodMap]);

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    pageSize,
    startIndex,
    paginatedItems: paginatedDashboardList,
  } = usePagination(
    filteredReportList,
    DEFAULT_PAGE_SIZE,
    `${activeTab}|${selectedPeriodFilter}|${selectedYearFilter}|${selectedSemesterFilter}|${selectedStatusFilter}|${filterDate}`
  );

  // Build tabular export data (shared by CSV and Excel)
  const buildExportDataset = () => {
    const periodLabel =
      selectedPeriodFilter === 'active'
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
        'Status',
      ];

      const rows = filteredReportList.map((item, index) => {
        const p = item.academicPeriodId ? periodMap.get(item.academicPeriodId) : activePeriod;
        const done = item.status === 'completed' || item.seminarResult === 'lulus';
        const statusLabel = done
          ? 'Selesai (Lulus)'
          : item.status === 'scheduled'
          ? 'Terjadwal'
          : 'Antrean';
        const hasilLabel =
          item.seminarResult === 'lulus'
            ? 'Lulus'
            : item.seminarResult === 'belum_lulus'
            ? 'Belum Lulus'
            : 'Belum Dinilai';

        return [
          index + 1,
          p?.academicYear || activePeriod?.academicYear || '-',
          p?.semester || activePeriod?.semester || '-',
          item.date ? formatIndonesianDate(item.date) : '-',
          timeSlotMap.get(item.timeSlotId || '') || '-',
          roomMap.get(item.roomId || '') || '-',
          item.nim,
          item.studentName,
          item.studyProgram,
          item.thesisTitle,
          lecturerMap.get(item.examiner1Id) || '-',
          lecturerMap.get(item.examiner2Id) || item.advisorName || '-',
          item.seminarScore !== undefined && item.seminarScore !== ''
            ? Number(item.seminarScore).toFixed(2)
            : '-',
          hasilLabel,
          statusLabel,
        ];
      });

      return {
        filename: `Rekapitulasi_Seminar_${periodLabel}`,
        sheetName: 'Rekap Seminar',
        headers,
        rows,
      };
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
      'Status Sidang',
    ];

    const rows = filteredReportList.map((item, index) => {
      const p = item.academicPeriodId ? periodMap.get(item.academicPeriodId) : activePeriod;
      const statusLabel =
        item.status === 'completed' ? 'Selesai' : item.status === 'scheduled' ? 'Terjadwal' : 'Antrean';

      return [
        index + 1,
        p?.academicYear || activePeriod?.academicYear || '-',
        p?.semester || activePeriod?.semester || '-',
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
        item.sidangAssessment
          ? item.sidangAssessment.nilaiSeminar.toFixed(2)
          : item.seminarScore
          ? Number(item.seminarScore).toFixed(2)
          : '-',
        item.sidangAssessment ? item.sidangAssessment.totalNilaiSidang.toFixed(2) : '-',
        item.sidangAssessment ? item.sidangAssessment.totalNilaiAkhir.toFixed(2) : '-',
        item.sidangAssessment ? item.sidangAssessment.grade : '-',
        statusLabel,
      ];
    });

    return {
      filename: `Rekapitulasi_Sidang_Skripsi_${periodLabel}`,
      sheetName: 'Rekap Sidang',
      headers,
      rows,
    };
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const { filename, headers, rows } = buildExportDataset();
    exportToCSV(filename, [headers, ...rows]);
  };

  const handleExportExcel = () => {
    const { filename, sheetName, headers, rows } = buildExportDataset();
    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    worksheet['!cols'] = headers.map((h, i) => {
      const maxLen = Math.max(
        h.length,
        ...rows.map((r) => String(r[i] ?? '').length)
      );
      return { wch: Math.min(Math.max(maxLen + 3, 10), 48) };
    });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  };

  const reportDocProps = {
    activeTab,
    reportAcademicYear,
    activePeriod,
    filterDate,
    filteredReportList,
    periodMap,
    lecturerObjMap,
    roomMap,
    timeSlotMap,
    ketuaPanitiaInfo,
  };

  return (
    <div className="space-y-6">
      {/* ═══════════════════════════════════════════════════════════════════════
          BAGIAN 1: DASHBOARD REKAPITULASI (KPI, FILTER, GRAFIK, TABEL DATA)
      ═══════════════════════════════════════════════════════════════════════ */}
      <div className="space-y-6 print:hidden">
        {/* Top Header Card */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                    activeTab === 'seminar'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  }`}
                >
                  Dashboard Rekapitulasi &amp; Laporan Resmi
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 mt-1.5 flex items-center gap-2">
                <CalendarDays
                  className={`w-5 h-5 ${activeTab === 'seminar' ? 'text-emerald-600' : 'text-indigo-600'}`}
                />
                <span>
                  {activeTab === 'seminar'
                    ? 'Rekapitulasi Jadwal Seminar Skripsi'
                    : 'Rekapitulasi Jadwal Sidang Skripsi IF UNIKOM'}
                </span>
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                {activeTab === 'seminar'
                  ? 'Pantau KPI, grafik antarperiode, data seminar, serta akses laporan resmi UNIKOM.'
                  : 'Pantau KPI, grafik antarperiode, data sidang skripsi, serta akses laporan resmi UNIKOM.'}
              </p>
            </div>

            {/* Official Report Preview Button */}
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                type="button"
                onClick={() => setIsPreviewOpen(true)}
                className={`flex items-center gap-2 h-10 px-5 text-xs sm:text-sm font-semibold text-white rounded-xl shadow-xs transition-colors ${
                  activeTab === 'seminar'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                <Eye className="w-4 h-4" />
                <span>Preview Laporan</span>
              </button>
            </div>
          </div>

          {/* Activity Switcher Tabs */}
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
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-mono ${
                  activeTab === 'seminar' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                }`}
              >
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
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-mono ${
                  activeTab === 'sidang' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {sidangSchedules.length}
              </span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Filter Rekapitulasi
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Hasil:</span>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full font-mono border ${
                  activeTab === 'seminar'
                    ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                    : 'text-indigo-700 bg-indigo-50 border-indigo-200'
                }`}
              >
                {filteredReportList.length} Data {activeTab === 'seminar' ? 'Seminar' : 'Sidang'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Periode Akademik:</label>
              <select
                value={selectedPeriodFilter}
                onChange={(e) => setSelectedPeriodFilter(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
              >
                <option value="active">
                  Periode Aktif {activePeriod ? `(${activePeriod.academicYear} ${activePeriod.semester})` : ''}
                </option>
                <option value="all">Semua Periode Akademik</option>
                {academicPeriods.map((p) => (
                  <option key={p.id} value={p.id}>
                    TA {p.academicYear} {p.semester} ({p.status})
                    {p.isActive ? ' ★' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tahun Akademik:</label>
              <select
                value={selectedYearFilter}
                onChange={(e) => setSelectedYearFilter(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
              >
                <option value="all">Semua Tahun</option>
                {academicYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Semester:</label>
              <select
                value={selectedSemesterFilter}
                onChange={(e) => setSelectedSemesterFilter(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
              >
                <option value="all">Semua Semester</option>
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {activeTab === 'seminar' ? 'Status Seminar:' : 'Status Sidang:'}
              </label>
              <select
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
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

        {/* KPI Cards (4 KPI Utama sesuai Aktivitas + Cakupan Periode) */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
            <div className="flex items-center gap-2 text-slate-600">
              <span className="font-bold text-slate-800">
                KPI {activeTab === 'seminar' ? 'Seminar Skripsi' : 'Sidang Skripsi'}
              </span>
              <span className="text-slate-300">•</span>
              <span>
                Cakupan: <strong className="text-indigo-700">{scopeLabel}</strong>
              </span>
              {selectedStatusFilter !== 'all' && (
                <span className="text-[11px] text-slate-500">
                  (Menampilkan {filteredReportList.length} data di tabel)
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 font-medium">
                Periode Aktif: <strong className="text-slate-800">{scopeComparisonSummary.activeTotal}</strong>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 font-medium">
                Seluruh Periode: <strong className="text-slate-800">{scopeComparisonSummary.allTotal}</strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => setSelectedStatusFilter('all')}
              className={`rounded-2xl p-4 border shadow-xs flex items-center gap-3 text-left transition-all ${
                selectedStatusFilter === 'all'
                  ? 'bg-indigo-50/70 border-indigo-300 ring-2 ring-indigo-200'
                  : 'bg-white border-slate-200/80 hover:bg-indigo-50/40 hover:border-indigo-200'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-600">
                  {activeTab === 'seminar' ? 'Total Seminar' : 'Total Sidang'}
                </p>
                <p className="text-xl font-bold text-slate-900">{kpiStats.total}</p>
              </div>
            </button>

            <button
              type="button"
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
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-emerald-700">Selesai</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-xl font-bold text-emerald-800">{kpiStats.completed}</p>
                  <span className="text-[11px] font-semibold text-emerald-600">({kpiStats.completionRate}%)</span>
                </div>
              </div>
            </button>

            <button
              type="button"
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
                <p className="text-xl font-bold text-blue-800">{kpiStats.scheduled}</p>
              </div>
            </button>

            <button
              type="button"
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
                <p className="text-xl font-bold text-amber-800">{kpiStats.unassigned}</p>
              </div>
            </button>
          </div>
        </div>

        {/* Grafik & Perbandingan Antarperiode */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div
            onClick={() => setShowComparison(!showComparison)}
            className="p-4 bg-slate-50/80 hover:bg-slate-100/80 flex items-center justify-between cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <BarChart3 className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">
                {activeTab === 'seminar'
                  ? 'Grafik & Perbandingan Peserta Seminar Antarperiode'
                  : 'Grafik & Perbandingan Peserta Sidang Antarperiode'}
              </h3>
              <span className="text-xs text-slate-500">({periodComparisonStats.length} periode tercatat)</span>
            </div>

            <button type="button" className="text-slate-400 hover:text-slate-600">
              {showComparison ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {showComparison && (
            <div className="p-4 border-t border-slate-200 space-y-5">
              {/* Visual Stacked Bar Chart */}
              {periodComparisonStats.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Distribusi Status per Periode
                    </span>
                    <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
                        {activeTab === 'seminar' ? 'Lulus / Selesai' : 'Selesai'}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-xs bg-blue-500" />
                        Terjadwal
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-xs bg-amber-400" />
                        Antrean
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {(() => {
                      const maxTotal = Math.max(1, ...periodComparisonStats.map((s) => s.total));
                      return periodComparisonStats.map(({ period, total, completed, scheduled, unassigned }) => {
                        const completedPct = (completed / maxTotal) * 100;
                        const scheduledPct = (scheduled / maxTotal) * 100;
                        const unassignedPct = (unassigned / maxTotal) * 100;
                        return (
                          <div key={`chart-${period.id}`} className="flex items-center gap-3 text-xs">
                            <div className="w-36 sm:w-44 shrink-0 font-semibold text-slate-700 truncate">
                              TA {period.academicYear} {period.semester}
                            </div>
                            <div className="flex-1 h-5 bg-slate-100 rounded-lg overflow-hidden flex">
                              {completed > 0 && (
                                <div
                                  style={{ width: `${completedPct}%` }}
                                  className="bg-emerald-500 h-full transition-all"
                                  title={`Selesai: ${completed}`}
                                />
                              )}
                              {scheduled > 0 && (
                                <div
                                  style={{ width: `${scheduledPct}%` }}
                                  className="bg-blue-500 h-full transition-all"
                                  title={`Terjadwal: ${scheduled}`}
                                />
                              )}
                              {unassigned > 0 && (
                                <div
                                  style={{ width: `${unassignedPct}%` }}
                                  className="bg-amber-400 h-full transition-all"
                                  title={`Antrean: ${unassigned}`}
                                />
                              )}
                            </div>
                            <div className="w-16 text-right font-mono font-bold text-slate-800 shrink-0">
                              {total} mhs
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}

              {/* Ringkasan Tabel Antarperiode */}
              <div className="overflow-x-auto border-t border-slate-100 pt-4">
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
                      <tr
                        key={period.id}
                        className={period.isActive ? 'bg-indigo-50/40 font-semibold' : 'hover:bg-slate-50/50'}
                      >
                        <td className="p-2.5 font-bold text-slate-900">{period.academicYear}</td>
                        <td className="p-2.5">{period.semester}</td>
                        <td className="p-2.5 text-center capitalize">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              period.status === 'berjalan'
                                ? 'bg-emerald-100 text-emerald-800'
                                : period.status === 'persiapan'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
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
            </div>
          )}
        </div>

        {/* Tabel Data Interaktif Dashboard (Paged 10/halaman) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200/80 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {activeTab === 'seminar' ? 'Data Pelaksanaan Seminar Skripsi' : 'Data Pelaksanaan Sidang Skripsi'}
              </h3>
              <p className="text-[11px] text-slate-500">
                Gunakan tombol &ldquo;Preview Laporan&rdquo; untuk melihat, mengunduh Excel/CSV, dan mencetak format resmi UNIKOM (A4 Landscape).
              </p>
            </div>
            {ketuaPanitiaInfo && (
              <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                Ketua Panitia ({reportAcademicYear || '-'}): {ketuaPanitiaInfo.name}
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            {activeTab === 'seminar' ? (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                    <th className="p-3 text-center w-12">No</th>
                    <th className="p-3 min-w-[110px]">Periode</th>
                    <th className="p-3 min-w-[140px]">Waktu &amp; Ruang</th>
                    <th className="p-3 min-w-[180px]">Mahasiswa</th>
                    <th className="p-3 min-w-[220px]">Judul Skripsi</th>
                    <th className="p-3 min-w-[160px]">Dosen Reviewer</th>
                    <th className="p-3 min-w-[160px]">Dosen Pembimbing</th>
                    <th className="p-3 text-center min-w-[80px]">Nilai</th>
                    <th className="p-3 text-center min-w-[120px]">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedDashboardList.length > 0 ? (
                    paginatedDashboardList.map((item, idx) => {
                      const p = item.academicPeriodId ? periodMap.get(item.academicPeriodId) : activePeriod;
                      const rev = lecturerObjMap.get(item.examiner1Id);
                      const adv = lecturerObjMap.get(item.examiner2Id);
                      const isSemDone = item.status === 'completed' || item.seminarResult === 'lulus';
                      const hasScore = item.seminarScore !== undefined && item.seminarScore !== '';

                      return (
                        <tr key={item.id} className="hover:bg-emerald-50/20 transition-colors">
                          <td className="p-3 text-center font-semibold text-slate-400 align-top text-xs">
                            {startIndex + idx + 1}
                          </td>
                          <td className="p-3 align-top text-xs">
                            <div className="font-bold text-slate-900">{p?.academicYear || activePeriod?.academicYear || '-'}</div>
                            <div className="text-[11px] text-emerald-700 font-semibold">
                              {p?.semester || activePeriod?.semester || '-'}
                            </div>
                          </td>
                          <td className="p-3 align-top space-y-1 text-xs">
                            {item.date ? (
                              <>
                                <div className="font-bold text-slate-900 flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-emerald-600" />
                                  <span>{formatIndonesianDate(item.date)}</span>
                                </div>
                                <div className="font-mono text-[11px] font-semibold text-emerald-700">
                                  {timeSlotMap.get(item.timeSlotId || '') || '-'} WIB
                                </div>
                                <div className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                                  <Building2 className="w-3 h-3 text-slate-400" />
                                  <span>Ruang {roomMap.get(item.roomId || '') || '-'}</span>
                                </div>
                              </>
                            ) : (
                              <span className="text-amber-700 italic font-semibold">Belum Dijadwalkan</span>
                            )}
                          </td>
                          <td className="p-3 align-top text-xs">
                            <div className="font-bold text-slate-900 leading-tight uppercase">{item.studentName}</div>
                            <div className="font-mono text-[11px] text-slate-500 mt-0.5">NIM: {item.nim}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{item.studyProgram}</div>
                          </td>
                          <td className="p-3 align-top text-xs">
                            <p className="text-slate-700 leading-relaxed font-medium line-clamp-3">
                              &ldquo;{item.thesisTitle}&rdquo;
                            </p>
                          </td>
                          <td className="p-3 align-top text-xs font-semibold text-slate-900">
                            {rev ? rev.name : item.reviewerName || '-'}
                          </td>
                          <td className="p-3 align-top text-xs font-semibold text-slate-900">
                            {adv ? adv.name : item.advisorName || '-'}
                          </td>
                          <td className="p-3 align-top text-center font-mono text-xs font-bold text-slate-800">
                            {hasScore ? Number(item.seminarScore).toFixed(2) : '-'}
                          </td>
                          <td className="p-3 align-top text-center text-xs">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                isSemDone
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : item.seminarResult === 'belum_lulus'
                                  ? 'bg-rose-100 text-rose-800 border border-rose-300'
                                  : item.status === 'scheduled'
                                  ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                  : 'bg-amber-100 text-amber-800 border border-amber-300'
                              }`}
                            >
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
                      <td colSpan={9} className="p-10 text-center text-slate-400 text-sm">
                        Tidak ada data seminar ditemukan untuk kriteria filter yang dipilih.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                    <th className="p-3 text-center w-12">No</th>
                    <th className="p-3 min-w-[110px]">Periode</th>
                    <th className="p-3 min-w-[140px]">Waktu &amp; Ruang</th>
                    <th className="p-3 min-w-[180px]">Mahasiswa</th>
                    <th className="p-3 min-w-[220px]">Judul Skripsi</th>
                    <th className="p-3 min-w-[150px]">P1 (Ketua)</th>
                    <th className="p-3 min-w-[150px]">P2 (Pembimbing)</th>
                    <th className="p-3 min-w-[150px]">P3 (Komprehensif)</th>
                    <th className="p-3 text-center min-w-[100px]">Status</th>
                    <th className="p-3 text-center min-w-[125px]">Nilai</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedDashboardList.length > 0 ? (
                    paginatedDashboardList.map((item, idx) => {
                      const p = item.academicPeriodId ? periodMap.get(item.academicPeriodId) : activePeriod;
                      const p1 = lecturerObjMap.get(item.examiner1Id);
                      const p2 = lecturerObjMap.get(item.examiner2Id);
                      const p3 = lecturerObjMap.get(item.examiner3Id);

                      return (
                        <tr key={item.id} className="hover:bg-indigo-50/20 transition-colors">
                          <td className="p-3 text-center font-semibold text-slate-400 align-top text-xs">
                            {startIndex + idx + 1}
                          </td>
                          <td className="p-3 align-top text-xs">
                            <div className="font-bold text-slate-900">{p?.academicYear || activePeriod?.academicYear || '-'}</div>
                            <div className="text-[11px] text-indigo-700 font-semibold">
                              {p?.semester || activePeriod?.semester || '-'}
                            </div>
                          </td>
                          <td className="p-3 align-top space-y-1 text-xs">
                            {item.date ? (
                              <>
                                <div className="font-bold text-slate-900 flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-indigo-600" />
                                  <span>{formatIndonesianDate(item.date)}</span>
                                </div>
                                <div className="font-mono text-[11px] font-semibold text-indigo-700">
                                  {timeSlotMap.get(item.timeSlotId || '') || '-'} WIB
                                </div>
                                <div className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                                  <Building2 className="w-3 h-3 text-slate-400" />
                                  <span>Ruang {roomMap.get(item.roomId || '') || '-'}</span>
                                </div>
                              </>
                            ) : (
                              <span className="text-amber-700 italic font-semibold">Belum Dijadwalkan</span>
                            )}
                          </td>
                          <td className="p-3 align-top text-xs">
                            <div className="font-bold text-slate-900 leading-tight uppercase">{item.studentName}</div>
                            <div className="font-mono text-[11px] text-slate-500 mt-0.5">NIM: {item.nim}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{item.studyProgram}</div>
                          </td>
                          <td className="p-3 align-top text-xs">
                            <p className="text-slate-700 leading-relaxed font-medium line-clamp-3">
                              &ldquo;{item.thesisTitle}&rdquo;
                            </p>
                          </td>
                          <td className="p-3 align-top text-xs font-semibold text-slate-900">
                            {p1 ? p1.name : '-'}
                          </td>
                          <td className="p-3 align-top text-xs font-semibold text-slate-900">
                            {p2 ? p2.name : item.advisorName || '-'}
                          </td>
                          <td className="p-3 align-top text-xs font-semibold text-slate-900">
                            {p3 ? p3.name : '-'}
                          </td>
                          <td className="p-3 align-top text-center text-xs">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                                item.status === 'completed'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : item.status === 'scheduled'
                                  ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                  : 'bg-amber-100 text-amber-800 border border-amber-300'
                              }`}
                            >
                              {item.status === 'completed'
                                ? 'Selesai'
                                : item.status === 'scheduled'
                                ? 'Terjadwal'
                                : 'Antrean'}
                            </span>
                          </td>
                          <td className="p-3 align-top text-center text-xs space-y-1.5">
                            {item.sidangAssessment ? (
                              <div className="font-mono text-[11px] font-bold text-slate-700">
                                {item.sidangAssessment.totalNilaiAkhir.toFixed(2)} ({item.sidangAssessment.grade})
                              </div>
                            ) : (
                              <div className="font-mono text-[11px] text-slate-400">-</div>
                            )}
                            {(item.status === 'scheduled' || item.status === 'completed') && (
                              <div>
                                <button
                                  type="button"
                                  onClick={() => setGradingSidangItem(item)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors"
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
                      <td colSpan={10} className="p-10 text-center text-slate-400 text-sm">
                        Tidak ada data sidang ditemukan untuk kriteria filter yang dipilih.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            itemLabel={activeTab === 'seminar' ? 'seminar' : 'sidang'}
          />
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          BAGIAN 2: LAPORAN RESMI UNIKOM (PREVIEW MODAL & TARGET CETAK A4 LANDSCAPE)
      ═══════════════════════════════════════════════════════════════════════ */}
      <OfficialReportPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onPrint={handlePrint}
        onExportExcel={handleExportExcel}
        onExportCSV={handleExportCSV}
        {...reportDocProps}
      />

      {/* Hidden on screen when preview is closed, shown exclusively on print */}
      {!isPreviewOpen && (
        <div className="hidden print:block">
          <OfficialReportDocument {...reportDocProps} />
        </div>
      )}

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
