import React from 'react';
import { Lecturer } from '../../types';
import {
  X,
  User,
  Mail,
  Hash,
  BookOpen,
  Sparkles,
  ExternalLink,
  Link2,
  Pencil,
  Eye,
  Tag,
} from 'lucide-react';

interface LecturerProfileDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  lecturer: (Lecturer & {
    assignedAsP1?: number;
    assignedAsP2?: number;
    assignedAsP3?: number;
    totalAssigned?: number;
  }) | null;
  onEdit?: (lecturer: Lecturer) => void;
  onViewAssignments?: (lecturer: Lecturer) => void;
}

export const LecturerProfileDetailModal: React.FC<LecturerProfileDetailModalProps> = ({
  isOpen,
  onClose,
  lecturer,
  onEdit,
  onViewAssignments,
}) => {
  if (!isOpen || !lecturer) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] my-auto border border-slate-200/90 shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 bg-indigo-50/60 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3.5">
            {lecturer.photoUrl ? (
              <img
                src={lecturer.photoUrl}
                alt={lecturer.name}
                className="w-14 h-14 rounded-2xl object-cover shadow-sm border-2 border-indigo-200 shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-700 to-indigo-500 text-white font-bold text-lg flex items-center justify-center shadow-md shadow-indigo-500/20 font-mono shrink-0">
                {lecturer.code}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                  Detail Data Dosen
                </span>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-white text-indigo-700 border border-indigo-200">
                  Kode: {lecturer.code}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-1 leading-snug">{lecturer.name}</h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-5">
          {/* Identitas Kepegawaian & Kontak */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-1">
                <Hash className="w-3.5 h-3.5 text-indigo-600" />
                <span>Nomor Induk Pegawai (NIP)</span>
              </div>
              <div className="text-sm font-mono font-bold text-slate-900">{lecturer.nip || '-'}</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-1">
                <Hash className="w-3.5 h-3.5 text-indigo-600" />
                <span>NIDN</span>
              </div>
              <div className="text-sm font-mono font-bold text-slate-900">{lecturer.nidn || '-'}</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-1">
                <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                <span>Program Studi / Departemen</span>
              </div>
              <div className="text-sm font-semibold text-slate-900">{lecturer.department || '-'}</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-1">
                <Mail className="w-3.5 h-3.5 text-indigo-600" />
                <span>Email Institusi</span>
              </div>
              <div className="text-xs font-mono font-semibold text-slate-900 break-all">{lecturer.email || '-'}</div>
            </div>
          </div>

          {/* Bidang Keahlian Lengkap */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <div className="text-xs font-bold text-slate-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Bidang Keahlian</span>
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                {lecturer.expertise?.length || 0} Bidang
              </span>
            </div>

            {lecturer.expertise && lecturer.expertise.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {lecturer.expertise.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-white text-slate-800 border border-slate-200 shadow-2xs"
                  >
                    <Tag className="w-3 h-3 text-indigo-500" />
                    <span>{skill}</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Belum ada data bidang keahlian yang dicatat.</p>
            )}
          </div>

          {/* Tautan Profil Akademik (SINTA & Google Scholar) */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-indigo-600" />
              <span>Tautan Profil Akademik</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase text-indigo-700">Profil SINTA</div>
                  <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                    {lecturer.sintaUrl || 'Tidak tersedia'}
                  </div>
                </div>
                {lecturer.sintaUrl && (
                  <a
                    href={lecturer.sintaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors"
                  >
                    <span>Buka</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase text-emerald-700">Google Scholar</div>
                  <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                    {lecturer.scholarUrl || 'Tidak tersedia'}
                  </div>
                </div>
                {lecturer.scholarUrl && (
                  <a
                    href={lecturer.scholarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                  >
                    <span>Buka</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Ringkasan Beban Penugasan */}
          {lecturer.totalAssigned !== undefined && (
            <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-950">
                <User className="w-4 h-4 text-indigo-600" />
                <span>Ringkasan Beban Penugasan Aktif:</span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-mono font-bold text-xs px-2.5 py-1 rounded-md bg-white text-indigo-700 border border-indigo-200">
                  {lecturer.totalAssigned} Total
                </span>
                <span className="text-xs font-semibold px-2 py-1 rounded-md bg-indigo-100 text-indigo-800">
                  P1: {lecturer.assignedAsP1 ?? 0}
                </span>
                <span className="text-xs font-semibold px-2 py-1 rounded-md bg-sky-100 text-sky-800">
                  P2: {lecturer.assignedAsP2 ?? 0}
                </span>
                <span className="text-xs font-semibold px-2 py-1 rounded-md bg-teal-100 text-teal-800">
                  P3: {lecturer.assignedAsP3 ?? 0}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            {onViewAssignments && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewAssignments(lecturer);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-indigo-600" />
                <span>Detail Penugasan</span>
              </button>
            )}
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(lecturer);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Data Dosen</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
