import { subjectInfo } from './catalog';
import { Localized, single, Subject } from './subject-types';

type Letter = 'A' | 'B' | 'C' | 'D';

const structure = (id: number, topic: string, prompt: string, options: string[], answer: Letter, explanation: Localized) =>
  single(`toefl-s-${id}`, 'structure', topic, prompt, options, answer, explanation);

/** The four underlined parts are read from the `{A:...}` markers so options always match the sentence. */
const written = (id: number, topic: string, prompt: string, answer: Letter, explanation: Localized) =>
  single(`toefl-we-${id}`, 'written', topic, prompt, [...prompt.matchAll(/\{[A-D]:([^}]+)\}/g)].map((m) => m[1]), answer, explanation);

export const TOEFL: Subject = {
  ...subjectInfo('toefl'),
  lessons: [
    {
      id: 'bagian',
      title: { id: 'Yang diuji di bagian ini', en: 'What this section tests' },
      paragraphs: [
        {
          id: 'TOEFL ITP terdiri dari Listening Comprehension, Structure and Written Expression, serta Reading Comprehension. Modul ini fokus pada Structure and Written Expression: 40 soal dalam 25 menit, sekitar 37 detik per soal.',
          en: 'TOEFL ITP consists of Listening Comprehension, Structure and Written Expression, and Reading Comprehension. This module focuses on Structure and Written Expression: 40 questions in 25 minutes, about 37 seconds per question.',
        },
      ],
      points: [
        {
          id: 'Structure (soal 1 sampai 15): pilih kata atau frasa yang melengkapi kalimat dengan benar.',
          en: 'Structure (questions 1 to 15): choose the word or phrase that correctly completes the sentence.',
        },
        {
          id: 'Written Expression (soal 16 sampai 40): temukan satu bagian bergaris bawah yang salah secara tata bahasa.',
          en: 'Written Expression (questions 16 to 40): find the one underlined part that is grammatically wrong.',
        },
      ],
    },
    {
      id: 'pola',
      title: { id: 'Pola tata bahasa yang sering keluar', en: 'Grammar patterns that appear often' },
      paragraphs: [
        {
          id: 'Sebagian besar soal bisa dipecahkan dengan memeriksa struktur inti kalimat sebelum melihat pilihan jawaban.',
          en: 'Most items can be solved by checking the core sentence structure before looking at the options.',
        },
      ],
      points: [
        { id: 'Setiap klausa butuh subjek dan kata kerja. Jika salah satunya hilang, itulah yang dicari.', en: 'Every clause needs a subject and a verb. If one is missing, that is what the blank needs.' },
        { id: 'Kesesuaian subjek dan kata kerja: "the number of visitors has", bukan "have".', en: 'Subject-verb agreement: "the number of visitors has", not "have".' },
        { id: 'Struktur paralel: unsur dalam daftar harus berbentuk sama.', en: 'Parallel structure: items in a list must share the same form.' },
        { id: 'Bentuk kata: adverb menerangkan kata kerja (carefully), adjective menerangkan kata benda (careful).', en: 'Word form: adverbs describe verbs (carefully), adjectives describe nouns (careful).' },
        { id: 'Inversi setelah kata negatif di awal kalimat: "Rarely do we see ...".', en: 'Inversion after a negative word at the start: "Rarely do we see ...".' },
      ],
    },
    {
      id: 'strategi',
      title: { id: 'Strategi mengerjakan', en: 'Test-taking strategy' },
      paragraphs: [
        {
          id: 'Tandai subjek dan kata kerja utama dulu. Setelah itu periksa apakah bagian rumpang adalah klausa, frasa, atau satu kata.',
          en: 'Mark the main subject and verb first. Then decide whether the blank is a clause, a phrase, or a single word.',
        },
        {
          id: 'Pada Written Expression, periksa setiap bagian bergaris bawah: bentuk kata, jamak atau tunggal, tense, dan kata hubung. Tidak ada pengurangan nilai, jadi jawab semua soal.',
          en: 'In Written Expression, check each underlined part: word form, singular or plural, tense, and connectors. There is no penalty, so answer every question.',
        },
      ],
    },
  ],
  sections: [
    {
      id: 'structure',
      name: 'Structure',
      title: 'Structure',
      instruction: 'Choose the word or phrase that best completes the sentence.',
      scoring: 'single',
      pointsPerCorrect: 1,
    },
    {
      id: 'written',
      name: 'Written Expression',
      title: 'Written Expression',
      instruction: 'Choose the one underlined word or phrase that must be changed for the sentence to be correct.',
      scoring: 'single',
      pointsPerCorrect: 1,
    },
  ],
  examples: [
    structure(0, 'Reduced clause', 'The museum, ___ in 1902, attracts many visitors every year.', ['was built', 'built', 'which built', 'it was built'], 'B', {
      id: 'Kalimat sudah punya kata kerja utama "attracts". Bagian rumpang adalah klausa relatif yang dipersingkat: "which was built" menjadi "built".',
      en: 'The sentence already has the main verb "attracts". The blank is a reduced relative clause: "which was built" becomes "built".',
    }),
    written(0, 'Subject-verb agreement', '{A:Each} {B:of the students} {C:have} submitted {D:their assignment}.', 'C', {
      id: 'Subjeknya "each", yang selalu tunggal. Kata kerja harus "has submitted", bukan "have submitted".',
      en: 'The subject is "each", which is always singular. The verb should be "has submitted", not "have submitted".',
    }),
  ],
  questions: [
    structure(1, 'Connectors', '___ the heavy rain, the match continued as planned.', ['Although', 'Despite', 'Because', 'Even'], 'B', {
      id: '"The heavy rain" adalah frasa benda. "Despite" diikuti frasa benda, sedangkan "although" butuh klausa lengkap.',
      en: '"The heavy rain" is a noun phrase. "Despite" takes a noun phrase, while "although" needs a full clause.',
    }),
    structure(2, 'Subject-verb agreement', 'Neither the manager nor the employees ___ aware of the change.', ['was', 'is', 'were', 'has been'], 'C', {
      id: 'Pada "neither ... nor", kata kerja mengikuti subjek terdekat, yaitu "the employees" (jamak).',
      en: 'With "neither ... nor", the verb agrees with the nearer subject, "the employees" (plural).',
    }),
    structure(3, 'Verb patterns', 'The professor asked the students ___ their essays by Friday.', ['submit', 'to submit', 'submitting', 'submitted'], 'B', {
      id: 'Pola "ask someone to do something" memakai to-infinitive.',
      en: 'The pattern "ask someone to do something" uses the to-infinitive.',
    }),
    structure(4, 'Parallel structure', 'Coffee is grown in Brazil, Colombia, and ___.', ['in Vietnam too', 'Vietnam', 'also Vietnam is', 'it is grown in Vietnam'], 'B', {
      id: 'Daftar berisi nama negara, jadi unsur terakhir juga nama negara saja.',
      en: 'The list holds country names, so the last item is a country name too.',
    }),
    structure(5, 'Comparatives', '___ is known about the deep ocean floor than about the surface of the Moon.', ['Less', 'Fewer', 'Little', 'The less'], 'A', {
      id: 'Ada "than", jadi butuh bentuk perbandingan. Pengetahuan tidak dapat dihitung, sehingga "less", bukan "fewer".',
      en: '"Than" calls for a comparative. Knowledge is uncountable, so "less", not "fewer".',
    }),
    structure(6, 'Inversion', 'Rarely ___ such a clear night sky in the city.', ['we see', 'do we see', 'we do see', 'seeing'], 'B', {
      id: 'Kata negatif "rarely" di awal kalimat memicu inversi: "do we see".',
      en: 'The negative adverb "rarely" at the start triggers inversion: "do we see".',
    }),
    structure(7, 'Participial phrases', '___ in the early 1900s, the bridge is still used by thousands of cars daily.', ['Built', 'It was built', 'Building', 'Was built'], 'A', {
      id: 'Kalimat utama sudah lengkap. Frasa pembuka butuh participle pasif "Built" karena jembatan dibangun.',
      en: 'The main clause is complete. The opening phrase needs the passive participle "Built" because the bridge was built.',
    }),
    structure(8, 'Connectors', 'The committee will announce the results ___ the review is complete.', ['during', 'as soon as', 'despite', 'because of'], 'B', {
      id: 'Setelah rumpang ada klausa lengkap, jadi butuh konjungsi waktu "as soon as". Pilihan lain diikuti frasa benda.',
      en: 'A full clause follows the blank, so it needs the time conjunction "as soon as". The others take noun phrases.',
    }),
    structure(9, 'Inversion', 'Not only ___ the exam, but she also received a scholarship.', ['she passed', 'did she pass', 'she did pass', 'passed she'], 'B', {
      id: '"Not only" di awal kalimat memicu inversi dengan auxiliary: "did she pass".',
      en: '"Not only" at the start triggers inversion with an auxiliary: "did she pass".',
    }),
    structure(10, 'Conditionals', 'If I ___ more time, I would learn another language.', ['have', 'had', 'would have', 'will have'], 'B', {
      id: 'Conditional tipe 2: if + past simple, would + verb dasar.',
      en: 'Second conditional: if + past simple, would + base verb.',
    }),
    structure(11, 'Reduced clause', 'The book ___ on the table belongs to my sister.', ['lies', 'lying', 'is lying', 'lain'], 'B', {
      id: 'Kata kerja utama sudah ada ("belongs"). "Lying" adalah klausa relatif yang dipersingkat dari "which is lying".',
      en: 'The main verb is already there ("belongs"). "Lying" is a reduced form of "which is lying".',
    }),
    structure(12, 'Connectors', '___ the population grows, the demand for clean water increases.', ['As', 'Due to', 'Because of', 'Despite'], 'A', {
      id: 'Setelah rumpang ada klausa (subjek + kata kerja), jadi butuh konjungsi "as". Pilihan lain adalah preposisi.',
      en: 'A clause (subject + verb) follows, so it needs the conjunction "as". The others are prepositions.',
    }),
    structure(13, 'Relative clauses', 'Dolphins are mammals ___ breathe air through a blowhole.', ['that', 'what', 'who they', 'they'], 'A', {
      id: 'Butuh kata ganti relatif yang menjadi subjek klausa: "that breathe air".',
      en: 'It needs a relative pronoun acting as the clause subject: "that breathe air".',
    }),
    structure(14, 'Subjunctive', 'The new policy requires that every employee ___ the safety training.', ['completes', 'complete', 'completed', 'will complete'], 'B', {
      id: 'Setelah "require that" dipakai subjunctive, yaitu bentuk dasar "complete" untuk semua subjek.',
      en: 'After "require that" we use the subjunctive, the base form "complete" for every subject.',
    }),
    structure(15, 'Cleft sentences', 'It was in 1945 ___ Indonesia proclaimed its independence.', ['which', 'that', 'what', 'whom'], 'B', {
      id: 'Kalimat cleft memakai pola "It was ... that ..." untuk menegaskan keterangan waktu.',
      en: 'Cleft sentences use "It was ... that ..." to emphasise the time phrase.',
    }),

    written(1, 'Prepositions of time', 'She {A:has lived} {B:in Jakarta} {C:since} {D:five years}.', 'C', {
      id: '"Since" untuk titik waktu. Untuk durasi "five years" gunakan "for".',
      en: '"Since" marks a point in time. For the duration "five years", use "for".',
    }),
    written(2, 'Word form', 'The researchers {A:analyzed} {B:the samples} {C:careful} before {D:publishing} the results.', 'C', {
      id: 'Kata yang menerangkan kata kerja "analyzed" harus adverb: "carefully".',
      en: 'A word describing the verb "analyzed" must be an adverb: "carefully".',
    }),
    written(3, 'Subject-verb agreement', 'The number of {A:visitors} to the park {B:have} increased {C:significantly} {D:since} last year.', 'B', {
      id: 'Subjeknya "the number", yang tunggal. Gunakan "has increased".',
      en: 'The subject is "the number", which is singular. Use "has increased".',
    }),
    written(4, 'Plural nouns', 'Mount Bromo is {A:one of the most} famous {B:volcano} {C:in} East Java, {D:attracting} tourists all year.', 'B', {
      id: 'Setelah "one of the most" dipakai kata benda jamak: "volcanoes".',
      en: '"One of the most" is followed by a plural noun: "volcanoes".',
    }),
    written(5, 'Subject-verb agreement', 'The children {A:was} excited {B:when} they {C:saw} the {D:fireworks}.', 'A', {
      id: '"The children" jamak, jadi kata kerjanya "were".',
      en: '"The children" is plural, so the verb is "were".',
    }),
    written(6, 'Modals', 'He {A:suggested} that we {B:should to} take the {C:earlier} train {D:to avoid} the traffic.', 'B', {
      id: 'Modal diikuti kata kerja dasar tanpa "to": "should take".',
      en: 'A modal is followed by the base verb without "to": "should take".',
    }),
    written(7, 'Subject-verb agreement', 'The scientist {A:who} discovered the vaccine {B:were} awarded a prize {C:for} {D:her} work.', 'B', {
      id: 'Subjeknya "the scientist" (tunggal), jadi "was awarded".',
      en: 'The subject "the scientist" is singular, so "was awarded".',
    }),
    written(8, 'Prepositions', '{A:Despite of} the cost, many families {B:choose} to send {C:their} children {D:abroad}.', 'A', {
      id: '"Despite" tidak diikuti "of". Gunakan "despite" atau "in spite of".',
      en: '"Despite" is not followed by "of". Use "despite" or "in spite of".',
    }),
    written(9, 'Relative clauses', 'Batik is a traditional {A:fabric} {B:who} patterns are created {C:using} wax {D:and} dye.', 'B', {
      id: 'Untuk kepemilikan dipakai "whose": kain yang polanya dibuat dengan lilin.',
      en: 'Possession needs "whose": a fabric whose patterns are made with wax.',
    }),
    written(10, 'Subject-verb agreement', 'The information {A:in} this report {B:are} {C:not} {D:accurate}.', 'B', {
      id: '"Information" tidak dapat dihitung dan dianggap tunggal, jadi "is".',
      en: '"Information" is uncountable and singular, so "is".',
    }),
    written(11, 'Comparatives', 'My brother is {A:more taller} {B:than} {C:anyone} else {D:in} our family.', 'A', {
      id: '"Taller" sudah bentuk perbandingan, jadi "more" harus dihapus.',
      en: '"Taller" is already comparative, so "more" must be removed.',
    }),
    written(12, 'Parallel structure', 'Swimming, cycling, and {A:to run} {B:are} {C:popular} ways to {D:stay} fit.', 'A', {
      id: 'Unsur daftar berbentuk gerund, jadi "running".',
      en: 'The list items are gerunds, so "running".',
    }),
    written(13, 'Word form', 'The train {A:arrived} {B:lately}, so we {C:missed} the {D:opening} ceremony.', 'B', {
      id: '"Lately" berarti "akhir-akhir ini". Untuk "terlambat" gunakan "late".',
      en: '"Lately" means "recently". For "not on time", use "late".',
    }),
    written(14, 'Subject-verb agreement', 'There {A:is} many {B:reasons} why people {C:prefer} {D:living} in small towns.', 'A', {
      id: 'Kata kerja mengikuti "many reasons" yang jamak: "there are".',
      en: 'The verb agrees with the plural "many reasons": "there are".',
    }),
    written(15, 'Subject-verb agreement', 'Komodo dragons, {A:which} live {B:on} a few Indonesian islands, {C:is} the {D:largest} lizards in the world.', 'C', {
      id: 'Subjeknya "Komodo dragons" (jamak), jadi "are".',
      en: 'The subject "Komodo dragons" is plural, so "are".',
    }),
    written(16, 'Embedded questions', 'The manager {A:asked} me {B:what} {C:did I want} {D:for} lunch.', 'C', {
      id: 'Pertanyaan tidak langsung memakai susunan kalimat berita: "what I wanted".',
      en: 'Embedded questions use statement word order: "what I wanted".',
    }),
    written(17, 'Connectors', '{A:Although} she studied hard, {B:but} she {C:did not} pass the {D:exam}.', 'B', {
      id: '"Although" dan "but" tidak dipakai bersamaan dalam satu kalimat. Hapus "but".',
      en: '"Although" and "but" are not used together in one sentence. Remove "but".',
    }),
    written(18, 'Quantifiers', 'Rice {A:is} the main food {B:for} {C:much} people {D:in} Asia.', 'C', {
      id: '"People" dapat dihitung, jadi "many", bukan "much".',
      en: '"People" is countable, so "many", not "much".',
    }),
    written(19, 'Verb forms', 'She {A:has} {B:went} to the library {C:to borrow} some {D:books}.', 'B', {
      id: 'Present perfect memakai past participle: "has gone".',
      en: 'The present perfect uses the past participle: "has gone".',
    }),
    written(20, 'Word form', 'The plants {A:grow} {B:quick} when they {C:receive} enough {D:sunlight}.', 'B', {
      id: 'Kata yang menerangkan kata kerja "grow" harus adverb: "quickly".',
      en: 'A word describing the verb "grow" must be an adverb: "quickly".',
    }),
    written(21, 'Superlatives', '{A:The} Pacific Ocean is {B:the} {C:larger} of all the oceans {D:on} Earth.', 'C', {
      id: 'Membandingkan lebih dari dua hal memakai superlatif: "the largest".',
      en: 'Comparing more than two things needs the superlative: "the largest".',
    }),
    written(22, 'Gerunds', 'He {A:enjoys} {B:to play} badminton {C:with} his friends {D:every} weekend.', 'B', {
      id: '"Enjoy" diikuti gerund: "enjoys playing".',
      en: '"Enjoy" is followed by a gerund: "enjoys playing".',
    }),
    written(23, 'Passive voice', 'The bridge {A:was built} {B:in} 1990 and {C:has been} {D:repair} twice since then.', 'D', {
      id: 'Kalimat pasif butuh past participle: "has been repaired".',
      en: 'The passive needs the past participle: "has been repaired".',
    }),
    written(24, 'Gerunds', 'Many people {A:believe} that {B:learn} a second language {C:improves} {D:memory}.', 'B', {
      id: 'Subjek klausa harus berupa kata benda atau gerund: "learning a second language".',
      en: 'The clause subject must be a noun or gerund: "learning a second language".',
    }),
    written(25, 'Subject-verb agreement', 'Neither of the two answers {A:are} {B:correct}, so we {C:need to} check {D:again}.', 'A', {
      id: '"Neither of" diikuti kata kerja tunggal dalam bahasa Inggris baku: "is".',
      en: '"Neither of" takes a singular verb in standard written English: "is".',
    }),
  ],
};
