import React from 'react';
import { Building2, Calendar } from 'lucide-react';
import { ScheduleItem, AcademicPeriod, Lecturer } from '../../types';
import { formatIndonesianDate } from '../../utils/formatters';

export interface OfficialReportDocumentProps {
  activeTab: 'seminar' | 'sidang';
  reportAcademicYear: string;
  activePeriod?: AcademicPeriod | null;
  filterDate: string;
  filteredReportList: ScheduleItem[];
  periodMap: Map<string, AcademicPeriod>;
  lecturerObjMap: Map<string, Lecturer>;
  roomMap: Map<string, string>;
  timeSlotMap: Map<string, string>;
  ketuaPanitiaInfo: { name: string; nipLabel: string } | null;
}

export const OfficialReportDocument: React.FC<OfficialReportDocumentProps> = ({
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
}) => {
  const printedDate = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <>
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
        {/* Kop Surat Resmi UNIKOM */}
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

        {/* Tabel Laporan Resmi */}
        <div className="overflow-x-auto print:overflow-visible">
          {activeTab === 'seminar' ? (
            <table className="w-full text-left text-sm border border-slate-300">
              <thead>
                <tr className="bg-emerald-50/70 text-slate-800 font-bold border-b border-slate-300 text-[11px] uppercase tracking-wider">
                  <th className="p-2.5 border-r border-slate-300 text-center w-10">No</th>
                  <th className="p-2.5 border-r border-slate-300 min-w-[100px]">Periode</th>
                  <th className="p-2.5 border-r border-slate-300 min-w-[130px]">Waktu &amp; Ruang</th>
                  <th className="p-2.5 border-r border-slate-300 min-w-[170px]">Mahasiswa</th>
                  <th className="p-2.5 border-r border-slate-300 min-w-[210px]">Judul Skripsi</th>
                  <th className="p-2.5 border-r border-slate-300 min-w-[150px]">Dosen Reviewer</th>
                  <th className="p-2.5 border-r border-slate-300 min-w-[150px]">Dosen Pembimbing</th>
                  <th className="p-2.5 border-r border-slate-300 text-center min-w-[70px]">Nilai</th>
                  <th className="p-2.5 text-center min-w-[100px]">Status</th>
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
                      <tr key={item.id}>
                        <td className="p-2.5 border-r border-slate-200 text-center font-semibold text-slate-600 align-top text-xs">
                          {idx + 1}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 align-top text-xs">
                          <div className="font-bold text-slate-900">{p?.academicYear || activePeriod?.academicYear || '-'}</div>
                          <div className="text-[11px] text-emerald-700 print:text-black font-semibold">
                            {p?.semester || activePeriod?.semester || '-'}
                          </div>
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
                              <div className="text-[11px] font-bold text-slate-600 print:text-black flex items-center gap-1">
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
                          <div className="font-mono text-[11px] text-slate-600 mt-0.5">NIM: {item.nim}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">{item.studyProgram}</div>
                        </td>
                        <td className="p-2.5 border-r border-slate-200 align-top text-xs">
                          <p className="text-slate-800 leading-relaxed font-medium">&ldquo;{item.thesisTitle}&rdquo;</p>
                        </td>
                        <td className="p-2.5 border-r border-slate-200 align-top text-xs font-semibold text-slate-900">
                          {rev ? rev.name : item.reviewerName || '-'}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 align-top text-xs font-semibold text-slate-900">
                          {adv ? adv.name : item.advisorName || '-'}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 align-top text-center font-mono text-xs font-bold text-slate-900">
                          {hasScore ? Number(item.seminarScore).toFixed(2) : '-'}
                        </td>
                        <td className="p-2.5 align-top text-center text-xs font-semibold text-slate-900">
                          {isSemDone
                            ? 'Lulus (Selesai)'
                            : item.seminarResult === 'belum_lulus'
                            ? 'Belum Lulus'
                            : item.status === 'scheduled'
                            ? 'Terjadwal'
                            : 'Antrean'}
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
            <table className="w-full text-left text-sm border border-slate-300">
              <thead>
                <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300 text-[11px] uppercase tracking-wider">
                  <th className="p-2.5 border-r border-slate-300 text-center w-10">No</th>
                  <th className="p-2.5 border-r border-slate-300 min-w-[100px]">Periode</th>
                  <th className="p-2.5 border-r border-slate-300 min-w-[130px]">Waktu &amp; Ruang</th>
                  <th className="p-2.5 border-r border-slate-300 min-w-[170px]">Mahasiswa</th>
                  <th className="p-2.5 border-r border-slate-300 min-w-[210px]">Judul Skripsi</th>
                  <th className="p-2.5 border-r border-slate-300 min-w-[140px]">P1 (Ketua)</th>
                  <th className="p-2.5 border-r border-slate-300 min-w-[140px]">P2 (Pembimbing)</th>
                  <th className="p-2.5 border-r border-slate-300 min-w-[140px]">P3 (Komprehensif)</th>
                  <th className="p-2.5 border-r border-slate-300 text-center min-w-[85px]">Status</th>
                  <th className="p-2.5 text-center min-w-[90px]">Nilai</th>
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
                      <tr key={item.id}>
                        <td className="p-2.5 border-r border-slate-200 text-center font-semibold text-slate-600 align-top text-xs">
                          {idx + 1}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 align-top text-xs">
                          <div className="font-bold text-slate-900">{p?.academicYear || activePeriod?.academicYear || '-'}</div>
                          <div className="text-[11px] text-indigo-700 print:text-black font-semibold">
                            {p?.semester || activePeriod?.semester || '-'}
                          </div>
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
                              <div className="text-[11px] font-bold text-slate-600 print:text-black flex items-center gap-1">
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
                          <div className="font-mono text-[11px] text-slate-600 mt-0.5">NIM: {item.nim}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">{item.studyProgram}</div>
                        </td>
                        <td className="p-2.5 border-r border-slate-200 align-top text-xs">
                          <p className="text-slate-800 leading-relaxed font-medium">&ldquo;{item.thesisTitle}&rdquo;</p>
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
                        <td className="p-2.5 border-r border-slate-200 align-top text-center text-xs font-bold text-slate-900">
                          {item.status === 'completed'
                            ? 'Selesai'
                            : item.status === 'scheduled'
                            ? 'Terjadwal'
                            : 'Antrean'}
                        </td>
                        <td className="p-2.5 align-top text-center text-xs font-mono font-bold text-slate-800">
                          {item.sidangAssessment
                            ? `${item.sidangAssessment.totalNilaiAkhir.toFixed(2)} (${item.sidangAssessment.grade})`
                            : '-'}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={10} className="p-8 text-center text-slate-400">
                      Tidak ada jadwal sidang ditemukan untuk kriteria filter yang dipilih.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Tanda Tangan & Informasi Pencetakan */}
        <div className="mt-8 pt-6 flex justify-between items-end text-xs text-slate-800">
          <div>
            <p className="text-[11px] text-slate-500 print:text-black">
              Dokumen dicetak secara resmi melalui SIM Skripsi IF UNIKOM
            </p>
            <p className="text-[11px] text-slate-400 print:text-black font-mono mt-0.5">
              Dicetak pada: {printedDate}
            </p>
          </div>

          <div className="text-center min-w-[220px]">
            <p>Bandung, {printedDate}</p>
            <p className="font-bold mt-1">Ketua Panitia Skripsi</p>
            <div className="h-16" />
            {ketuaPanitiaInfo ? (
              <>
                <p className="font-bold underline">{ketuaPanitiaInfo.name}</p>
                {ketuaPanitiaInfo.nipLabel && (
                  <p className="text-[11px] text-slate-500 print:text-black">{ketuaPanitiaInfo.nipLabel}</p>
                )}
              </>
            ) : (
              <>
                <p className="font-bold underline text-slate-400 print:text-black">(Belum Ditetapkan)</p>
                <p className="text-[10px] text-slate-400 print:hidden">
                  Set status &ldquo;Ketua Panitia Skripsi&rdquo; di Data Pengguna
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
