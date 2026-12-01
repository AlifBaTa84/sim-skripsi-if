import {
  SeminarAssessment,
  SeminarGrade,
  SidangAssessment,
  SidangGrade,
  SidangKetuaScore,
  SidangKomprehensifScore,
  SidangPembimbingScore,
} from '../types';

/**
 * Bobot Penilaian Seminar Skripsi (sesuai lembar Nilai Seminar)
 * - Presentasi: 20%
 * - Penguasaan Materi: 30%
 * - Penulisan: 35%
 * - Hasil Akhir: 15%
 */
export const SEMINAR_WEIGHTS = {
  presentasi: 0.2,
  penguasaanMateri: 0.3,
  penulisan: 0.35,
  hasilAkhir: 0.15,
} as const;

/**
 * Bobot Penilaian Sidang Skripsi (sesuai template Excel NILAI AKHIR SKRIPSI)
 */
export const KETUA_WEIGHTS = {
  presentasi: 0.2,
  penguasaanMateri: 0.3,
  penulisan: 0.15,
  hasilAkhir: 0.35,
} as const;

export const PEMBIMBING_SIDANG_WEIGHTS = {
  presentasi: 0.2,
  penguasaanMateri: 0.3,
  penulisan: 0.15,
  hasilAkhir: 0.35,
} as const;

export const PEMBIMBING_BIMBINGAN_WEIGHTS = {
  ketepatan: 0.4,
  ketekunanUsaha: 0.3,
  tingkahLaku: 0.3,
} as const;

export const KOMPREHENSIF_WEIGHTS = {
  caraMenjawab: 0.3,
  kecepatanMenjawab: 0.3,
  ketepatanMenjawab: 0.4,
} as const;

export const REKAP_SIDANG_WEIGHTS = {
  ketua: 0.425,
  pembimbingSidang: 0.425,
  komprehensif: 0.15,
} as const;

export const REKAP_AKHIR_WEIGHTS = {
  seminar: 0.3,
  sidang: 0.4,
  bimbingan: 0.3,
} as const;

export function round2(val: number): number {
  return Math.round((Number.isFinite(val) ? val : 0) * 100) / 100;
}

export function clampScore(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(100, val));
}

export function calculateSeminarGrade(nilaiAkhir: number): SeminarGrade {
  if (nilaiAkhir >= 80) return 'A';
  if (nilaiAkhir >= 70) return 'B';
  if (nilaiAkhir >= 60) return 'C';
  return 'TIDAK_LULUS';
}

export interface SeminarBeritaAcaraMeta {
  executionStatus?: 'lancar' | 'bermasalah';
  executionIssues?: string[];
  revisionDays?: number;
  revisionStartDate?: string;
  revisionEndDate?: string;
}

export function calculateSeminarScore(
  presentasi: number,
  penguasaanMateri: number,
  penulisan: number,
  hasilAkhir: number,
  submittedBy?: string,
  correctionPoints?: string[],
  beritaAcaraMeta?: SeminarBeritaAcaraMeta
): SeminarAssessment {
  const p = clampScore(presentasi);
  const pm = clampScore(penguasaanMateri);
  const pn = clampScore(penulisan);
  const ha = clampScore(hasilAkhir);

  const nilaiAkhir = round2(
    p * SEMINAR_WEIGHTS.presentasi +
      pm * SEMINAR_WEIGHTS.penguasaanMateri +
      pn * SEMINAR_WEIGHTS.penulisan +
      ha * SEMINAR_WEIGHTS.hasilAkhir
  );

  const grade = calculateSeminarGrade(nilaiAkhir);
  const isPassed = nilaiAkhir >= 60;

  return {
    presentasi: p,
    penguasaanMateri: pm,
    penulisan: pn,
    hasilAkhir: ha,
    nilaiAkhir,
    grade,
    isPassed,
    correctionPoints: correctionPoints?.map((pt) => pt.trim()).filter(Boolean),
    executionStatus: beritaAcaraMeta?.executionStatus,
    executionIssues: beritaAcaraMeta?.executionIssues?.map((i) => i.trim()).filter(Boolean),
    revisionDays: beritaAcaraMeta?.revisionDays,
    revisionStartDate: beritaAcaraMeta?.revisionStartDate,
    revisionEndDate: beritaAcaraMeta?.revisionEndDate,
    submittedAt: new Date().toISOString(),
    submittedBy,
  };
}

export function calculateKetuaScore(
  presentasi: number,
  penguasaanMateri: number,
  penulisan: number,
  hasilAkhir: number,
  submittedBy?: string
): SidangKetuaScore {
  const p = clampScore(presentasi);
  const pm = clampScore(penguasaanMateri);
  const pn = clampScore(penulisan);
  const ha = clampScore(hasilAkhir);

  const nilaiAkhir = round2(
    p * KETUA_WEIGHTS.presentasi +
      pm * KETUA_WEIGHTS.penguasaanMateri +
      pn * KETUA_WEIGHTS.penulisan +
      ha * KETUA_WEIGHTS.hasilAkhir
  );

  return {
    presentasi: p,
    penguasaanMateri: pm,
    penulisan: pn,
    hasilAkhir: ha,
    nilaiAkhir,
    submittedAt: new Date().toISOString(),
    submittedBy,
  };
}

export function calculatePembimbingScore(
  sidangInput: {
    presentasi: number;
    penguasaanMateri: number;
    penulisan: number;
    hasilAkhir: number;
  },
  bimbinganInput: {
    ketepatan: number;
    ketekunanUsaha: number;
    tingkahLaku: number;
  },
  submittedBy?: string
): SidangPembimbingScore {
  const sp = clampScore(sidangInput.presentasi);
  const spm = clampScore(sidangInput.penguasaanMateri);
  const spn = clampScore(sidangInput.penulisan);
  const sha = clampScore(sidangInput.hasilAkhir);

  const sidangNilaiAkhir = round2(
    sp * PEMBIMBING_SIDANG_WEIGHTS.presentasi +
      spm * PEMBIMBING_SIDANG_WEIGHTS.penguasaanMateri +
      spn * PEMBIMBING_SIDANG_WEIGHTS.penulisan +
      sha * PEMBIMBING_SIDANG_WEIGHTS.hasilAkhir
  );

  const bk = clampScore(bimbinganInput.ketepatan);
  const bku = clampScore(bimbinganInput.ketekunanUsaha);
  const btl = clampScore(bimbinganInput.tingkahLaku);

  const bimbinganNilaiAkhir = round2(
    bk * PEMBIMBING_BIMBINGAN_WEIGHTS.ketepatan +
      bku * PEMBIMBING_BIMBINGAN_WEIGHTS.ketekunanUsaha +
      btl * PEMBIMBING_BIMBINGAN_WEIGHTS.tingkahLaku
  );

  return {
    sidang: {
      presentasi: sp,
      penguasaanMateri: spm,
      penulisan: spn,
      hasilAkhir: sha,
      nilaiAkhir: sidangNilaiAkhir,
    },
    bimbingan: {
      ketepatan: bk,
      ketekunanUsaha: bku,
      tingkahLaku: btl,
      nilaiAkhir: bimbinganNilaiAkhir,
    },
    submittedAt: new Date().toISOString(),
    submittedBy,
  };
}

export function calculateKomprehensifScore(
  caraMenjawab: number,
  kecepatanMenjawab: number,
  ketepatanMenjawab: number,
  submittedBy?: string
): SidangKomprehensifScore {
  const cm = clampScore(caraMenjawab);
  const kcm = clampScore(kecepatanMenjawab);
  const ktm = clampScore(ketepatanMenjawab);

  const nilaiAkhir = round2(
    cm * KOMPREHENSIF_WEIGHTS.caraMenjawab +
      kcm * KOMPREHENSIF_WEIGHTS.kecepatanMenjawab +
      ktm * KOMPREHENSIF_WEIGHTS.ketepatanMenjawab
  );

  return {
    caraMenjawab: cm,
    kecepatanMenjawab: kcm,
    ketepatanMenjawab: ktm,
    nilaiAkhir,
    submittedAt: new Date().toISOString(),
    submittedBy,
  };
}

export function calculateGrade(totalNilaiAkhir: number): SidangGrade {
  if (totalNilaiAkhir >= 80) return 'A';
  if (totalNilaiAkhir >= 68) return 'B';
  if (totalNilaiAkhir >= 56) return 'C';
  if (totalNilaiAkhir >= 45) return 'D';
  return 'E';
}

export function computeSidangAssessment(
  partial: {
    ketua?: SidangKetuaScore;
    pembimbing?: SidangPembimbingScore;
    komprehensif?: SidangKomprehensifScore;
  },
  seminarScoreRaw: string | number | undefined
): SidangAssessment {
  const nilaiSeminar = clampScore(Number(seminarScoreRaw) || 0);
  const nilaiKetua = partial.ketua?.nilaiAkhir ?? 0;
  const nilaiPembimbingSidang = partial.pembimbing?.sidang.nilaiAkhir ?? 0;
  const nilaiKomprehensif = partial.komprehensif?.nilaiAkhir ?? 0;
  const nilaiBimbingan = partial.pembimbing?.bimbingan.nilaiAkhir ?? 0;

  const totalNilaiSidang = round2(
    nilaiKetua * REKAP_SIDANG_WEIGHTS.ketua +
      nilaiPembimbingSidang * REKAP_SIDANG_WEIGHTS.pembimbingSidang +
      nilaiKomprehensif * REKAP_SIDANG_WEIGHTS.komprehensif
  );

  const totalNilaiAkhir = round2(
    nilaiSeminar * REKAP_AKHIR_WEIGHTS.seminar +
      totalNilaiSidang * REKAP_AKHIR_WEIGHTS.sidang +
      nilaiBimbingan * REKAP_AKHIR_WEIGHTS.bimbingan
  );

  const grade = calculateGrade(totalNilaiAkhir);

  return {
    ketua: partial.ketua,
    pembimbing: partial.pembimbing,
    komprehensif: partial.komprehensif,
    nilaiSeminar: round2(nilaiSeminar),
    totalNilaiSidang,
    totalNilaiAkhir,
    grade,
    updatedAt: new Date().toISOString(),
  };
}
