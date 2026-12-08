import { subjectInfo } from './catalog';
import { single, Subject } from './subject-types';

type Letter = 'A' | 'B' | 'C' | 'D' | 'E';

const deret = (id: number, topic: string, prompt: string, options: string[], answer: Letter, explanation: string) =>
  single(`psikotest-deret-${id}`, 'deret', topic, prompt, options, answer, explanation);
const verbal = (id: number, topic: string, prompt: string, options: string[], answer: Letter, explanation: string) =>
  single(`psikotest-verbal-${id}`, 'verbal', topic, prompt, options, answer, explanation);
const penalaran = (id: number, topic: string, prompt: string, options: string[], answer: Letter, explanation: string) =>
  single(`psikotest-penalaran-${id}`, 'penalaran', topic, prompt, options, answer, explanation);

export const PSIKOTEST: Subject = {
  ...subjectInfo('psikotest'),
  lessons: [
    {
      id: 'jenis',
      title: { id: 'Apa yang diukur psikotes?', en: 'What does a psychological test measure?' },
      paragraphs: [
        {
          id: 'Psikotes mengukur cara kamu berpikir dan bekerja, bukan hafalan. Bagian kemampuan kognitif punya jawaban benar, sedangkan bagian kepribadian tidak. Setiap lembaga memakai alat tes dan jumlah soal yang berbeda.',
          en: 'A psychological test measures how you think and work, not what you memorise. The cognitive part has right answers, while the personality part does not. Each institution uses different instruments and question counts.',
        },
      ],
      points: [
        { id: 'Numerik: deret angka dan hitungan cepat.', en: 'Numerical: number series and quick arithmetic.' },
        { id: 'Verbal: sinonim, antonim, dan analogi kata.', en: 'Verbal: synonyms, antonyms, and word analogies.' },
        { id: 'Penalaran: silogisme, urutan, dan pola huruf.', en: 'Reasoning: syllogisms, ordering, and letter patterns.' },
        {
          id: 'Kepribadian dan ketahanan kerja, misalnya tes Kraepelin atau menggambar. Bagian ini tidak dilatih di sini karena tidak punya jawaban benar.',
          en: 'Personality and work endurance, for example the Kraepelin or drawing tests. These are not practised here because they have no right answers.',
        },
      ],
    },
    {
      id: 'pola',
      title: { id: 'Pola deret yang sering muncul', en: 'Common series patterns' },
      paragraphs: [
        {
          id: 'Mulailah dari selisih antarsuku. Jika selisihnya tidak tetap, coba perkalian, selisih tingkat dua, atau pisahkan suku ganjil dan genap. Untuk deret huruf, ubah huruf menjadi nomor urutnya (A = 1, B = 2, dan seterusnya).',
          en: 'Start with the differences between terms. If they are not constant, try multiplication, second-level differences, or split odd and even positions. For letter series, turn letters into their positions (A = 1, B = 2, and so on).',
        },
      ],
      points: [
        { id: 'Selisih tetap: 3, 7, 11, 15 (selalu +4).', en: 'Constant difference: 3, 7, 11, 15 (always +4).' },
        { id: 'Selisih bertingkat: 4, 7, 12, 19 (+3, +5, +7).', en: 'Growing difference: 4, 7, 12, 19 (+3, +5, +7).' },
        { id: 'Perkalian atau pembagian: 81, 27, 9 (selalu ÷3).', en: 'Multiplication or division: 81, 27, 9 (always ÷3).' },
        { id: 'Deret loncat: dua deret berbeda yang bergantian.', en: 'Interleaved series: two different series alternating.' },
      ],
    },
    {
      id: 'strategi',
      title: { id: 'Strategi mengerjakan', en: 'Test-taking strategy' },
      paragraphs: [
        {
          id: 'Latihan ini berisi 40 soal dalam 30 menit, sekitar 45 detik per soal. Lewati soal yang buntu, karena setiap soal bernilai sama.',
          en: 'This practice has 40 questions in 30 minutes, about 45 seconds per question. Skip items you are stuck on, since every item is worth the same.',
        },
        {
          id: 'Pada bagian kepribadian di tes sungguhan, jawab jujur dan konsisten. Pertanyaan serupa sering diulang untuk memeriksa konsistensi.',
          en: 'In the personality part of a real test, answer honestly and consistently. Similar questions are often repeated to check consistency.',
        },
      ],
    },
  ],
  sections: [
    {
      id: 'deret',
      name: 'Deret',
      title: { id: 'Deret angka dan huruf', en: 'Number and letter series' },
      instruction: 'Tentukan suku berikutnya dari deret berikut.',
      scoring: 'single',
      pointsPerCorrect: 1,
    },
    {
      id: 'verbal',
      name: 'Verbal',
      title: { id: 'Sinonim, antonim, dan analogi', en: 'Synonyms, antonyms, and analogies' },
      instruction: 'Pilih kata yang paling tepat.',
      scoring: 'single',
      pointsPerCorrect: 1,
    },
    {
      id: 'penalaran',
      name: 'Penalaran',
      title: { id: 'Penalaran logis dan hitungan cepat', en: 'Logical reasoning and quick arithmetic' },
      instruction: 'Pilih kesimpulan atau hasil yang paling tepat.',
      scoring: 'single',
      pointsPerCorrect: 1,
    },
  ],
  examples: [
    single(
      'psikotest-ex-1', 'deret', { id: 'Deret angka', en: 'Number series' },
      { id: 'Bilangan berikutnya dari deret 4, 7, 12, 19, 28, ... adalah', en: 'The next number in the series 4, 7, 12, 19, 28, ... is' },
      ['35', '37', '39', '41', '43'], 'C',
      {
        id: 'Selisihnya 3, 5, 7, 9 (bilangan ganjil berurutan). Selisih berikutnya 11, jadi 28 + 11 = 39.',
        en: 'The differences are 3, 5, 7, 9 (consecutive odd numbers). The next difference is 11, so 28 + 11 = 39.',
      },
    ),
    single(
      'psikotest-ex-2', 'deret', { id: 'Deret loncat', en: 'Interleaved series' },
      { id: 'Bilangan berikutnya dari deret 2, 10, 4, 20, 6, 30, ... adalah', en: 'The next number in the series 2, 10, 4, 20, 6, 30, ... is' },
      ['8', '10', '12', '36', '40'], 'A',
      {
        id: 'Pisahkan suku ganjil (2, 4, 6) dan suku genap (10, 20, 30). Suku berikutnya ada di posisi ganjil, jadi 6 + 2 = 8.',
        en: 'Split odd positions (2, 4, 6) and even positions (10, 20, 30). The next term is at an odd position, so 6 + 2 = 8.',
      },
    ),
  ],
  questions: [
    deret(1, 'Deret angka', '1, 2, 4, 8, 16, ...', ['24', '30', '32', '34', '36'], 'C', 'Setiap suku dikali 2, jadi 16 × 2 = 32.'),
    deret(2, 'Deret angka', '81, 27, 9, 3, ...', ['0', '1', '2', '3', '1/9'], 'B', 'Setiap suku dibagi 3, jadi 3 ÷ 3 = 1.'),
    deret(3, 'Deret angka', '5, 8, 6, 9, 7, 10, ...', ['7', '8', '9', '11', '12'], 'B', 'Polanya bergantian +3 lalu −2. Setelah 10 giliran −2, jadi 8.'),
    deret(4, 'Deret angka', '2, 5, 11, 23, 47, ...', ['71', '93', '94', '95', '96'], 'D', 'Setiap suku dikali 2 lalu ditambah 1: 47 × 2 + 1 = 95.'),
    deret(5, 'Deret angka', '10, 9, 7, 4, 0, ...', ['−6', '−5', '−4', '0', '5'], 'B', 'Selisihnya −1, −2, −3, −4, lalu −5. Jadi 0 − 5 = −5.'),
    deret(6, 'Deret angka', '1, 1, 2, 6, 24, ...', ['48', '72', '96', '120', '144'], 'D', 'Pengalinya ×1, ×2, ×3, ×4, lalu ×5. Jadi 24 × 5 = 120.'),
    deret(7, 'Deret angka', '3, 6, 4, 8, 6, 12, ...', ['8', '9', '10', '14', '24'], 'C', 'Polanya bergantian ×2 lalu −2. Setelah 12 giliran −2, jadi 10.'),
    deret(8, 'Deret angka', '7, 10, 14, 19, 25, ...', ['30', '31', '32', '33', '35'], 'C', 'Selisihnya +3, +4, +5, +6, lalu +7. Jadi 25 + 7 = 32.'),
    deret(9, 'Deret angka', '1, 8, 27, 64, ...', ['81', '100', '121', '125', '216'], 'D', 'Deret bilangan pangkat tiga: 1³, 2³, 3³, 4³, lalu 5³ = 125.'),
    deret(10, 'Deret angka', '2, 4, 3, 9, 4, 16, 5, ...', ['6', '10', '20', '25', '36'], 'D', 'Setiap bilangan diikuti kuadratnya: 2 dan 4, 3 dan 9, 4 dan 16, lalu 5 dan 25.'),
    deret(11, 'Deret huruf', 'A, C, F, J, O, ...', ['S', 'T', 'U', 'V', 'W'], 'C', 'Posisi huruf 1, 3, 6, 10, 15 dengan selisih +2, +3, +4, +5. Berikutnya +6 menjadi 21, yaitu U.'),
    deret(12, 'Deret huruf', 'B, D, F, H, ...', ['I', 'J', 'K', 'L', 'M'], 'B', 'Setiap huruf melompati satu huruf (+2). Setelah H adalah J.'),
    deret(13, 'Deret huruf', 'Z, X, V, T, ...', ['S', 'R', 'Q', 'P', 'U'], 'B', 'Mundur dua huruf setiap langkah (−2). Setelah T adalah R.'),
    deret(14, 'Deret huruf', 'A, B, D, G, K, ...', ['M', 'N', 'O', 'P', 'Q'], 'D', 'Posisi 1, 2, 4, 7, 11 dengan selisih +1, +2, +3, +4. Berikutnya +5 menjadi 16, yaitu P.'),
    deret(15, 'Deret huruf', 'A, Z, B, Y, C, ...', ['D', 'E', 'V', 'W', 'X'], 'E', 'Dua deret bergantian: A, B, C maju dari depan dan Z, Y, X mundur dari belakang. Berikutnya X.'),

    verbal(1, 'Sinonim', 'Sinonim kata LUGAS adalah', ['Rumit', 'Terus terang', 'Kasar', 'Lemah', 'Licin'], 'B', 'Menurut KBBI, lugas berarti bersifat apa adanya atau terus terang.'),
    verbal(2, 'Sinonim', 'Sinonim kata KENDALA adalah', ['Hambatan', 'Peluang', 'Tujuan', 'Jalan', 'Bantuan'], 'A', 'Kendala berarti halangan atau hambatan.'),
    verbal(3, 'Sinonim', 'Sinonim kata ABSAH adalah', ['Palsu', 'Sah', 'Ragu', 'Kuno', 'Rahasia'], 'B', 'Absah berarti sah atau valid.'),
    verbal(4, 'Sinonim', 'Sinonim kata SINTAS adalah', ['Bertahan hidup', 'Punah', 'Tumbuh', 'Bersaing', 'Berpindah'], 'A', 'Sintas berarti terus bertahan hidup atau mampu mempertahankan keberadaannya.'),
    verbal(5, 'Sinonim', 'Sinonim kata NARASI adalah', ['Gambar', 'Cerita', 'Musik', 'Pendapat', 'Ringkasan'], 'B', 'Narasi berarti cerita atau kisahan.'),
    verbal(6, 'Antonim', 'Antonim kata HEMAT adalah', ['Irit', 'Cermat', 'Boros', 'Kaya', 'Murah'], 'C', 'Lawan hemat adalah boros. Irit justru sinonimnya.'),
    verbal(7, 'Antonim', 'Antonim kata GAGAL adalah', ['Kalah', 'Berhasil', 'Menyerah', 'Lelah', 'Mencoba'], 'B', 'Lawan gagal adalah berhasil.'),
    verbal(8, 'Antonim', 'Antonim kata SEMENTARA adalah', ['Sebentar', 'Singkat', 'Darurat', 'Permanen', 'Baru'], 'D', 'Sementara berarti tidak tetap, lawannya permanen.'),
    verbal(9, 'Antonim', 'Antonim kata RAMAI adalah', ['Riuh', 'Sepi', 'Padat', 'Gaduh', 'Meriah'], 'B', 'Lawan ramai adalah sepi. Pilihan lain bermakna mirip ramai.'),
    verbal(10, 'Antonim', 'Antonim kata MAJU adalah', ['Mundur', 'Diam', 'Naik', 'Cepat', 'Lanjut'], 'A', 'Lawan maju adalah mundur.'),
    verbal(11, 'Analogi', 'PANAS : DINGIN = TERANG : ...', ['Lampu', 'Gelap', 'Siang', 'Cahaya', 'Redup'], 'B', 'Hubungan lawan kata. "Redup" hanya berarti kurang terang, bukan lawannya.'),
    verbal(12, 'Analogi', 'KUDA : KANDANG = BURUNG : ...', ['Sangkar', 'Sayap', 'Telur', 'Langit', 'Paruh'], 'A', 'Hewan dan tempat tinggal buatan manusia untuknya.'),
    verbal(13, 'Analogi', 'MATA : MELIHAT = TELINGA : ...', ['Mendengar', 'Berbicara', 'Mencium', 'Merasa', 'Menyentuh'], 'A', 'Alat indra dan fungsinya.'),
    verbal(14, 'Analogi', 'GURU : MURID = DOKTER : ...', ['Rumah sakit', 'Pasien', 'Obat', 'Perawat', 'Stetoskop'], 'B', 'Profesi dan orang yang dilayaninya.'),
    verbal(15, 'Analogi', 'JARUM : MENJAHIT = PISAU : ...', ['Dapur', 'Tajam', 'Memotong', 'Besi', 'Sendok'], 'C', 'Alat dan kegunaannya.'),

    penalaran(1, 'Silogisme', 'Semua kucing adalah mamalia. Sebagian hewan peliharaan adalah kucing. Maka', ['Semua mamalia adalah kucing', 'Sebagian hewan peliharaan adalah mamalia', 'Semua hewan peliharaan adalah mamalia', 'Tidak ada mamalia yang menjadi hewan peliharaan', 'Sebagian kucing bukan mamalia'], 'B',
      'Hewan peliharaan yang berupa kucing pasti mamalia, jadi sebagian hewan peliharaan adalah mamalia.'),
    penalaran(2, 'Silogisme', 'Jika lampu merah menyala, kendaraan berhenti. Kendaraan tidak berhenti. Maka', ['Lampu merah menyala', 'Lampu merah tidak menyala', 'Lampu hijau menyala', 'Kendaraan melanggar aturan', 'Tidak dapat disimpulkan'], 'B',
      'Modus tollens: jika p maka q, bukan q, maka bukan p.'),
    penalaran(3, 'Silogisme', 'Tidak ada ikan yang bernapas dengan paru-paru. Paus bernapas dengan paru-paru. Maka', ['Paus adalah ikan', 'Sebagian paus adalah ikan', 'Paus bukan ikan', 'Semua ikan adalah paus', 'Tidak dapat disimpulkan'], 'C',
      'Paus memiliki sifat yang tidak dimiliki ikan mana pun, jadi paus bukan ikan.'),
    penalaran(4, 'Urutan', 'Ani lebih tua dari Beni. Citra lebih muda dari Beni. Dodi lebih tua dari Ani. Siapa yang paling muda?', ['Ani', 'Beni', 'Citra', 'Dodi', 'Tidak dapat ditentukan'], 'C',
      'Urutan dari yang tertua: Dodi, Ani, Beni, Citra.'),
    penalaran(5, 'Silogisme', 'Semua siswa kelas A gemar membaca. Sebagian orang yang gemar membaca suka menulis. Maka', ['Semua siswa kelas A suka menulis', 'Sebagian siswa kelas A suka menulis', 'Tidak ada siswa kelas A yang suka menulis', 'Tidak dapat disimpulkan apakah siswa kelas A suka menulis', 'Semua yang suka menulis adalah siswa kelas A'], 'D',
      'Orang yang suka menulis belum tentu termasuk siswa kelas A, jadi tidak ada kesimpulan pasti.'),
    penalaran(6, 'Hitungan cepat', '15 × 12 − 48 ÷ 4 = ...', ['33', '120', '156', '168', '172'], 'D', 'Kerjakan perkalian dan pembagian dulu: 180 − 12 = 168.'),
    penalaran(7, 'Hitungan cepat', '3/4 dari 120 + 15 = ...', ['95', '100', '105', '110', '115'], 'C', '3/4 × 120 = 90, lalu 90 + 15 = 105.'),
    penalaran(8, 'Hitungan cepat', '25 × 16 = ...', ['350', '375', '400', '425', '450'], 'C', '25 × 16 = 25 × 4 × 4 = 100 × 4 = 400.'),
    penalaran(9, 'Hitungan cepat', '1.250 − 487 = ...', ['737', '753', '763', '773', '863'], 'C', '1.250 − 500 = 750, lalu tambahkan kembali 13 sehingga 763.'),
    penalaran(10, 'Hitungan cepat', '20% dari 350 = ...', ['35', '60', '70', '75', '80'], 'C', '10% dari 350 adalah 35, jadi 20% adalah 70.'),
  ],
};
