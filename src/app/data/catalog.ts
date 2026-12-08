import type { SubjectInfo } from './subject-types';

export const SUBJECT_CATALOG: readonly SubjectInfo[] = [
  {
    id: 'cpns',
    name: 'Tes CPNS',
    icon: 'landmark',
    summary: {
      id: 'Seleksi Kompetensi Dasar (SKD): wawasan kebangsaan, intelegensia umum, dan karakteristik pribadi.',
      en: 'Basic Competency Selection (SKD): national insight, general intelligence, and personal character.',
    },
    audience: {
      id: 'Pelamar CPNS yang menghadapi ujian berbasis komputer (CAT).',
      en: 'Civil service applicants facing the computer-based test (CAT).',
    },
    durationMinutes: 100,
    questionCount: 110,
    parts: 'TWK · TIU · TKP',
    contentLanguage: 'id',
    formatNote: {
      id: 'Mengikuti ketentuan SKD CPNS 2026: 110 soal (TWK 30, TIU 35, TKP 45) dalam 100 menit, dengan ambang batas formasi umum TWK 65, TIU 80, TKP 166.',
      en: 'Follows the 2026 CPNS SKD rules: 110 questions (TWK 30, TIU 35, TKP 45) in 100 minutes, with general-formation thresholds of TWK 65, TIU 80, TKP 166.',
    },
  },
  {
    id: 'toefl',
    name: 'TOEFL',
    icon: 'language',
    summary: {
      id: 'Structure and Written Expression: melengkapi kalimat dan menemukan kesalahan tata bahasa.',
      en: 'Structure and Written Expression: completing sentences and spotting grammar errors.',
    },
    audience: {
      id: 'Calon mahasiswa, pelamar beasiswa, dan pekerja yang butuh skor TOEFL ITP.',
      en: 'Prospective students, scholarship applicants, and workers who need a TOEFL ITP score.',
    },
    durationMinutes: 25,
    questionCount: 40,
    parts: 'Structure · Written Expression',
    contentLanguage: 'en',
    formatNote: {
      id: 'Mengikuti format bagian Structure and Written Expression TOEFL ITP: 40 soal (15 Structure, 25 Written Expression) dalam 25 menit. Skor skala resmi tidak dihitung di sini.',
      en: 'Follows the TOEFL ITP Structure and Written Expression section: 40 questions (15 Structure, 25 Written Expression) in 25 minutes. Official scaled scores are not calculated here.',
    },
  },
  {
    id: 'psikotest',
    name: 'Psikotest',
    icon: 'shapes',
    summary: {
      id: 'Deret angka dan huruf, sinonim, antonim, analogi, penalaran logis, dan hitungan cepat.',
      en: 'Number and letter series, synonyms, antonyms, analogies, logical reasoning, and quick arithmetic.',
    },
    audience: {
      id: 'Pelamar kerja, calon mahasiswa, dan peserta seleksi instansi.',
      en: 'Job applicants, prospective students, and institutional selection candidates.',
    },
    durationMinutes: 30,
    questionCount: 40,
    parts: 'Deret · Verbal · Penalaran',
    contentLanguage: 'id',
    formatNote: {
      id: 'Psikotes tidak punya format baku nasional; setiap lembaga memakai alat tesnya sendiri. Ini format latihan Akademu: 40 soal kemampuan kognitif dalam 30 menit.',
      en: 'Psychological tests have no national standard format; each institution uses its own instruments. This is an Akademu practice format: 40 cognitive questions in 30 minutes.',
    },
  },
];

export function findSubjectInfo(id: string | null | undefined): SubjectInfo | undefined {
  return SUBJECT_CATALOG.find((subject) => subject.id === id);
}

export function subjectInfo(id: string): SubjectInfo {
  const info = findSubjectInfo(id);
  if (!info) {
    throw new Error(`Unknown subject "${id}".`);
  }
  return info;
}
