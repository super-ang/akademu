import type { IconName } from '../layout/icon';
import type { Copy } from './subject-types';

export interface CourseInfo {
  id: string;
  name: string;
  icon: IconName;
  tagline: Copy;
  description: Copy;
  imageUrl: string;
  imageAlt: Copy;
  /** Material ids in order, used by guards without loading the full question bank. */
  materialIds: readonly string[];
  examQuestionCount: number;
  examDurationMinutes: number;
}

export const BERANDA_BANNER = {
  imageUrl:
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1920&q=80',
  imageAlt: {
    id: 'Sekelompok orang belajar bersama di meja',
    en: 'A group of people studying together at a table',
  },
} as const;

export const COURSE_CATALOG: readonly CourseInfo[] = [
  {
    id: 'cpns',
    name: 'CPNS',
    icon: 'landmark',
    tagline: {
      id: 'Taklukkan SKD lewat TIU, TWK, dan TKP.',
      en: 'Master the SKD through TIU, TWK, and TKP.',
    },
    description: {
      id: 'Tiga materi bertahap dengan tes pemahaman 10 soal, lalu ujian akhir bergaya CAT.',
      en: 'Three progressive materials with 10-question comprehension tests, then a CAT-style final exam.',
    },
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Monumen_Nasional%2C_Jakarta%2C_Indonesia.jpg/1280px-Monumen_Nasional%2C_Jakarta%2C_Indonesia.jpg',
    imageAlt: {
      id: 'Monumen Nasional (Monas) di Jakarta',
      en: 'The National Monument (Monas) in Jakarta',
    },
    materialIds: ['tiu', 'twk', 'tkp'],
    examQuestionCount: 110,
    examDurationMinutes: 100,
  },
  {
    id: 'toefl',
    name: 'TOEFL',
    icon: 'language',
    tagline: {
      id: 'Kuasai Structure dan Written Expression.',
      en: 'Master Structure and Written Expression.',
    },
    description: {
      id: 'Dua materi tata bahasa dengan tes pemahaman, lalu ujian akhir format TOEFL ITP.',
      en: 'Two grammar materials with comprehension tests, then a TOEFL ITP-format final exam.',
    },
    imageUrl:
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=80',
    imageAlt: {
      id: 'Buku terbuka dan kacamata di atas meja belajar',
      en: 'An open book and glasses on a study desk',
    },
    materialIds: ['structure', 'written'],
    examQuestionCount: 40,
    examDurationMinutes: 25,
  },
  {
    id: 'psikotest',
    name: 'Psikotest',
    icon: 'shapes',
    tagline: {
      id: 'Asah logika, deret, dan kemampuan verbal.',
      en: 'Sharpen logic, series, and verbal skills.',
    },
    description: {
      id: 'Tiga materi kemampuan kognitif dengan tes pemahaman, lalu ujian akhir berwaktu.',
      en: 'Three cognitive materials with comprehension tests, then a timed final exam.',
    },
    imageUrl:
      'https://images.unsplash.com/photo-1494059980473-813e73ee784b?auto=format&fit=crop&w=900&q=80',
    imageAlt: {
      id: 'Potongan puzzle berwarna-warni',
      en: 'Colorful jigsaw puzzle pieces',
    },
    materialIds: ['deret', 'verbal', 'penalaran'],
    examQuestionCount: 40,
    examDurationMinutes: 30,
  },
];

export function findCourseInfo(id: string | null | undefined): CourseInfo | undefined {
  return COURSE_CATALOG.find((course) => course.id === id);
}

export function courseInfo(id: string): CourseInfo {
  const info = findCourseInfo(id);
  if (!info) {
    throw new Error(`Unknown course "${id}".`);
  }
  return info;
}
