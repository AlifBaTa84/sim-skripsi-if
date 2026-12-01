export type UserRole = 'admin' | 'dosen' | 'mahasiswa';

export interface Lecturer {
  id: string;
  name: string;
  nip?: string;
  nidn: string;
  department: string;
  email: string;
  code: string;
  expertise?: string[]; // Daftar bidang keahlian dosen (relasi bidang_keahlian)
  sintaUrl?: string;    // URL Profil SINTA
  scholarUrl?: string;  // URL Google Scholar
  photoUrl?: string;    // URL foto profil dosen (base64 data URL atau path)
}

export interface Room {
  id: string;
  name: string;
  building: string;
  floor: string;
  capacity: number;
}

export interface TimeSlot {
  id: string;
  startTime: string; // e.g. "09:15"
  endTime: string;   // e.g. "10:30"
  label: string;     // e.g. "09.15 - 10.30"
}

export interface AcademicPeriod {
  id: string;
  academicYear: string; // e.g. "2026/2027"
  semester: 'Ganjil' | 'Genap';
  startDate?: string;   // YYYY-MM-DD
  endDate?: string;     // YYYY-MM-DD
  isActive: boolean;
  status: 'persiapan' | 'berjalan' | 'selesai';
  createdAt?: string;
  updatedAt?: string;
}

export type ActivityType = 'seminar' | 'sidang';

export type SeminarRegistrationStatus = 'terdaftar' | 'terjadwal' | 'dalam_proses' | 'selesai' | 'dibatalkan';

export type SeminarExecutionStatus = 'unassigned' | 'scheduled' | 'completed' | 'cancelled';

export type SeminarResult = 'belum_dinilai' | 'lulus' | 'belum_lulus';

export interface SeminarHistoryItem {
  id?: string;
  attemptNumber: number;          // Pelaksanaan ke-1, ke-2, ke-3...
  date: string;
  timeSlotId: string | null;
  roomId: string | null;
  reviewerId: string;
  reviewerName: string;
  advisorId: string;
  advisorName: string;
  score?: number;
  result: SeminarResult;
  feedback?: string;
  evaluatedAt?: string;
  evaluatedBy?: string;
  academicPeriodId: string;
  academicYear: string;
}

export interface ScheduleItem {
  id: string;
  nim: string;
  studentName: string;
  thesisTitle: string;
  studyProgram: string;
  academicYear: string;
  academicPeriodId?: string;    // Relasi FK ke Periode Akademik aktif/historis
  thesisType?: string;          // e.g. 'Skripsi' | 'Tugas Akhir' (dari kolom Jenis)
  
  // Jenis Kegiatan: 'seminar' atau 'sidang' (default 'sidang')
  activityType?: ActivityType;
  
  // Seminar Specific Properties (Decision 2.1 & 2.2)
  seminarRegistrationId?: string;
  attemptNumber?: number;             // Pelaksanaan ke-N pada pendaftaran yang sama (same_schedule)
  seminarStatus?: SeminarRegistrationStatus;
  seminarResult?: SeminarResult;      // 'belum_dinilai' | 'lulus' | 'belum_lulus'
  seminarHistory?: SeminarHistoryItem[]; // Riwayat pelaksanaan sebelumnya tetap tersimpan
  isSeminarPassed?: boolean;          // Status sah kelayakan mengikuti Sidang (Syarat Wajib Sidang)
  
  // Examiners:
  // - Pada Seminar: examiner1Id = Reviewer (Dipilih Admin pada Papan Jadwal), examiner2Id = Pembimbing, examiner3Id = '' (Tidak ada P3)
  // - Pada Sidang: examiner1Id = Ketua Penguji (Terkunci dari Reviewer Seminar Lulus), examiner2Id = Pembimbing Seminar, examiner3Id = Ditentukan Admin
  advisorName?: string;         // Dosen Pembimbing (Seminar & Sidang)
  reviewerName?: string;        // Dosen Reviewer (Ketua Penguji)
  seminarScore?: string | number; // Nilai Seminar Skripsi
  examiner1Id: string;          // Reviewer (Seminar) / Ketua Penguji (Sidang)
  examiner2Id: string;          // Pembimbing (Seminar & Sidang)
  examiner3Id: string;          // Penguji 3 (Hanya Sidang, Seminar kosong)
  date: string;                 // YYYY-MM-DD
  timeSlotId: string | null;
  roomId: string | null;
  status: 'unassigned' | 'scheduled' | 'completed';
  notes?: string;
  seminarAssessment?: SeminarAssessment;
  sidangAssessment?: SidangAssessment;
}

export type SeminarGrade = 'A' | 'B' | 'C' | 'TIDAK_LULUS';

export interface SeminarAssessment {
  presentasi: number;        // Bobot 0.20 (20%)
  penguasaanMateri: number;  // Bobot 0.30 (30%)
  penulisan: number;         // Bobot 0.35 (35%)
  hasilAkhir: number;        // Bobot 0.15 (15%)
  nilaiAkhir: number;        // Hasil perhitungan otomatis
  grade: SeminarGrade;       // A (>=80), B (70-79.99), C (60-69.99), TIDAK_LULUS (<60)
  isPassed: boolean;         // nilaiAkhir >= 60
  correctionPoints?: string[]; // Poin-poin koreksi dari Reviewer untuk Lembar Koreksi Seminar Skripsi
  executionStatus?: 'lancar' | 'bermasalah'; // Hasil pelaksanaan seminar pada Berita Acara
  executionIssues?: string[];  // Masalah yang dijumpai bila executionStatus === 'bermasalah'
  revisionDays?: number;       // Masa perbaikan (maksimal 14 hari dari tanggal pelaksanaan)
  revisionStartDate?: string;  // Tanggal mulai perbaikan (YYYY-MM-DD, tanggal pelaksanaan seminar)
  revisionEndDate?: string;    // Tanggal selesai perbaikan (YYYY-MM-DD)
  submittedAt?: string;
  submittedBy?: string;
}

export interface SidangKetuaScore {
  presentasi: number;        // Bobot 0.20
  penguasaanMateri: number;  // Bobot 0.30
  penulisan: number;         // Bobot 0.15
  hasilAkhir: number;        // Bobot 0.35
  nilaiAkhir: number;        // Total (0-100)
  submittedAt?: string;
  submittedBy?: string;
}

export interface SidangPembimbingScore {
  sidang: {
    presentasi: number;        // Bobot 0.20
    penguasaanMateri: number;  // Bobot 0.30
    penulisan: number;         // Bobot 0.15
    hasilAkhir: number;        // Bobot 0.35
    nilaiAkhir: number;        // Total Nilai Sidang Pembimbing
  };
  bimbingan: {
    ketepatan: number;         // Bobot 0.40
    ketekunanUsaha: number;    // Bobot 0.30
    tingkahLaku: number;       // Bobot 0.30
    nilaiAkhir: number;        // Total Nilai Bimbingan
  };
  submittedAt?: string;
  submittedBy?: string;
}

export interface SidangKomprehensifScore {
  caraMenjawab: number;      // Bobot 0.30
  kecepatanMenjawab: number; // Bobot 0.30
  ketepatanMenjawab: number; // Bobot 0.40
  nilaiAkhir: number;        // Total (0-100)
  submittedAt?: string;
  submittedBy?: string;
}

export type SidangGrade = 'A' | 'B' | 'C' | 'D' | 'E';

export interface SidangAssessment {
  ketua?: SidangKetuaScore;
  pembimbing?: SidangPembimbingScore;
  komprehensif?: SidangKomprehensifScore;
  nilaiSeminar: number;       // Diambil dari hasil seminar (item.seminarScore), bobot 0.30
  totalNilaiSidang: number;   // ketua * 0.425 + pembimbing.sidang * 0.425 + komprehensif * 0.15
  totalNilaiAkhir: number;    // nilaiSeminar * 0.30 + totalNilaiSidang * 0.40 + nilaiBimbingan * 0.30
  grade: SidangGrade;
  updatedAt?: string;
}

export interface ImportedStudentRow {
  nim: string;
  nama: string;
  judul: string;
  jenis: string;
  dosenPembimbing: string;
  dosenReviewer?: string;       // Opsional pada Impor Seminar
  nilaiSeminar?: string | number;
  activityType?: ActivityType;
  matchedAdvisorId?: string;
  matchedReviewerId?: string;
  selectedExaminer3Id?: string;
  isValid: boolean;
  validationErrors: string[];
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  reasons: string[];
  conflictType?: 'room_busy' | 'examiner1_busy' | 'examiner2_busy' | 'examiner3_busy' | 'student_busy';
  details?: {
    lecturerName?: string;
    existingStudent?: string;
    existingRoom?: string;
  }[];
}

export interface FilterState {
  searchQuery: string;
  selectedDate: string;
  selectedRoomId: string;
  selectedLecturerId: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  roles: UserRole[];       // Mendukung peran ganda, misal: ['dosen', 'admin']
  activeRole: UserRole;    // Peran aktif yang sedang digunakan
  lecturerId?: string;     // ID relasi ke Dosen jika akun dosen
  studentNim?: string;     // NIM relasi ke Mahasiswa jika akun mahasiswa
  department?: string;
  avatarUrl?: string;
  isActive?: boolean;
}

export interface PasswordValidationResult {
  isValid: boolean;
  hasMinLength: boolean; // Minimal 8 karakter
  hasUppercase: boolean; // Huruf besar (A-Z)
  hasLowercase: boolean; // Huruf kecil (a-z)
  hasSymbol: boolean;    // Simbol (!@#$%^&*...)
  errors: string[];
}
