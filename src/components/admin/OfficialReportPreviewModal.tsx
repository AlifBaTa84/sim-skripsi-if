import React from 'react';
import { X, Printer, Download, FileSpreadsheet, Eye } from 'lucide-react';
import { OfficialReportDocument, OfficialReportDocumentProps } from './OfficialReportDocument';

interface OfficialReportPreviewModalProps extends OfficialReportDocumentProps {
  isOpen: boolean;
  onClose: () => void;
  onPrint: () => void;
  onExportExcel: () => void;
  onExportCSV: () => void;
}

export const OfficialReportPreviewModal: React.FC<OfficialReportPreviewModalProps> = ({
  isOpen,
  onClose,
  onPrint,
  onExportExcel,
  onExportCSV,
  ...docProps
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex flex-col overflow-hidden print:static print:bg-white print:p-0 print:overflow-visible"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Preview Toolbar (Hidden on Print) */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-xs print:hidden">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            docProps.activeTab === 'seminar'
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-indigo-100 text-indigo-700'
          }`}>
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              Preview Laporan Resmi — {docProps.activeTab === 'seminar' ? 'Seminar Skripsi' : 'Sidang Skripsi'}
            </h3>
            <p className="text-xs text-slate-500">
              Format cetak A4 Landscape • {docProps.filteredReportList.length} data ditampilkan
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onExportExcel}
            className="flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Unduh Excel</span>
          </button>
          <button
            type="button"
            onClick={onExportCSV}
            className="flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition-colors"
          >
            <Download className="w-4 h-4 text-indigo-600" />
            <span>Unduh CSV</span>
          </button>
          <button
            type="button"
            onClick={onPrint}
            className={`flex items-center gap-1.5 h-9 px-4 text-xs font-bold text-white rounded-xl shadow-xs transition-colors ${
              docProps.activeTab === 'seminar'
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Laporan (A4)</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 transition-colors"
            title="Tutup Preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable A4 Landscape Sheet Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-200/70 print:p-0 print:bg-white print:overflow-visible">
        <div className="max-w-[1160px] mx-auto print:max-w-none print:w-full">
          <OfficialReportDocument {...docProps} />
        </div>
      </div>
    </div>
  );
};
