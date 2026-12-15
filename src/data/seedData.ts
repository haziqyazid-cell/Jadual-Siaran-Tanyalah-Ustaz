import type { Client, Episode, EpisodeStatus, TauliahStatus } from '../types';

export const STATUS_DISPLAY_LABELS: Record<EpisodeStatus, string> = {
  'Belum Bersiaran': 'Unbroadcasted',
  'Telah Rakam': 'Recorded',
  'Telah Bersiaran': 'Broadcasted',
};

export const TAULIAH_DISPLAY_LABELS: Record<TauliahStatus, string> = {
  'Tauliah Sah': 'Valid Tauliah',
  'Belum Lengkap': 'Incomplete',
};

export const SEED_EPISODES: Omit<Episode, 'ownerId' | 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'ep-119',
    episodeNo: 'Ep 119',
    title: 'Kehambaan Daud AS',
    dateMasihi: '2026-12-14',
    dateHijrah: '4 Rejab 1448H',
    broadcastType: 'LIVE',
    recordedDate: '',
    status: 'Telah Bersiaran',
    synopsis:
      'Kupasan mendalam mengenai sifat kehambaan Nabi Daud AS sebagai seorang raja dan nabi yang sentiasa merendah diri, memperbanyakkan tasbih, serta menunaikan solat malam dan puasa selang sehari.',
    dalilReferences: [
      'Surah Sad, Ayat 17: Bersabarlah atas segala perkataan mereka dan ingatlah hamba Kami Daud yang mempunyai kekuatan; sesungguhnya dia sangat taat.',
      'Hadis Riwayat Bukhari & Muslim: Puasa yang paling dicintai Allah adalah puasa Nabi Daud AS.',
    ],
    panelName: 'Ust Amirul Amin',
    tauliahStatus: 'Tauliah Sah',
    daiName: 'Hilman',
    producerName: 'Fauzana',
    clientName: 'MUSIL',
    materialId: 'HD3L26000805 / HD6326001631',
    deliverablesNote: 'Opening capsule and closing sponsor segment completed.',
    memoTitle: 'Memo Siaran MUSIL Ep 119.pdf',
    memoUrl: '#memo-musil-119',
    memoComplete: true,
  },
  {
    id: 'ep-120',
    episodeNo: 'Ep 120',
    title: 'Menuju Ramadan 2: Kelebihan & Keistimewaan Puasa',
    dateMasihi: '2026-12-15',
    dateHijrah: '5 Rejab 1448H',
    broadcastType: 'LIVE',
    recordedDate: '',
    status: 'Belum Bersiaran',
    synopsis:
      'Episod ini membincangkan persediaan rohani dan jasmani umat Islam menjelang ketibaan bulan Ramadan al-Mubarak. Fokus utama diberikan kepada pemahaman mendalam mengenai hikmah pensyariatan ibadah puasa bukan sekadar menahan lapar dan dahaga, tetapi sebagai madrasah penyucian jiwa (tazkiyatun nafs) serta benteng daripada hawa nafsu. Panelis turut mengupas keistimewaan khusus yang dikurniakan Allah SWT kepada orang yang berpuasa, termasuk keampunan dosa-dosa terdahulu, gandaan pahala tanpa batasan, serta kemuliaan memasuki syurga melalui pintu khas Ar-Rayyan.',
    dalilReferences: [
      'Surah Al-Baqarah, Ayat 183: Kewajipan berpuasa ke atas orang beriman sebagaimana umat terdahulu agar mencapai darjat takwa.',
      'Hadis Riwayat Bukhari & Muslim: "Puasa itu adalah perisai..." serta ganjaran eksklusif pintu Ar-Rayyan bagi ahli puasa di hari kiamat.',
    ],
    panelName: 'Ust Dr. Nur Mohammad Hadi Zahalan',
    tauliahStatus: 'Tauliah Sah',
    daiName: 'Hadhari, Luqman',
    producerName: 'Shamsimar',
    clientName: 'Al Bayan',
    materialId: 'HD3L26000812 / HD6326001640',
    deliverablesNote: '6 Mins Integration, 10s Bottom Panel',
    memoTitle: 'SM - PAB x TU 2026 (completed).pdf',
    memoUrl: '#memo-al-bayan-120',
    memoComplete: false,
  },
  {
    id: 'ep-121',
    episodeNo: 'Ep 121',
    title: 'Adab Memakmurkan Rumah Allah',
    dateMasihi: '2026-12-16',
    dateHijrah: '6 Rejab 1448H',
    broadcastType: 'RECORDED',
    recordedDate: '12/11',
    status: 'Telah Rakam',
    synopsis:
      'Membincangkan tanggungjawab kolektif masyarakat dalam mengimarahkan masjid dan surau sebagai pusat pembangunan ummah, adab masuk ke masjid serta galakan solat berjemaah.',
    dalilReferences: [
      'Surah At-Taubah, Ayat 18: Hanyasanya yang memakmurkan masjid-masjid Allah ialah orang yang beriman kepada Allah dan hari akhirat.',
    ],
    panelName: 'Ustaz Harryanto Rizal',
    tauliahStatus: 'Tauliah Sah',
    daiName: 'Izzhar',
    producerName: 'Fauzana',
    clientName: 'Musolla Ar Raudhah',
    materialId: 'HD3L26000755 / HD6326001594',
    deliverablesNote: 'Lower third donation QR code overlay during segment two.',
    memoTitle: 'Memo Musolla Ar Raudhah Dis 2026.pdf',
    memoUrl: '#memo-raudhah-121',
    memoComplete: true,
  },
  {
    id: 'ep-122',
    episodeNo: 'Ep 122',
    title: 'Tadabbur Surah Al-Kahfi: Ujian Harta',
    dateMasihi: '2026-12-17',
    dateHijrah: '7 Rejab 1448H',
    broadcastType: 'LIVE',
    recordedDate: '',
    status: 'Belum Bersiaran',
    synopsis:
      'Menghayati kisah pemilik dua kebun dalam Surah Al-Kahfi sebagai pedoman agar kekayaan dan nikmat duniawi tidak melalaikan manusia daripada bersyukur kepada Pencipta.',
    dalilReferences: [
      'Surah Al-Kahfi, Ayat 32-44: Perumpamaan pemilik dua kebun anggur yang diuji dengan kemewahan dan kesombongan.',
    ],
    panelName: 'Ustaz Dr. Ahmad Fadzli',
    tauliahStatus: 'Tauliah Sah',
    daiName: 'Hakim',
    producerName: 'Shamsimar',
    clientName: 'Al Bayan',
    materialId: 'HD3L26000739 / HD6326001578',
    deliverablesNote: '6 Mins Integration, 10s Bottom Panel',
    memoTitle: 'SM - PAB x TU 2026.pdf',
    memoUrl: '#memo-al-bayan-122',
    memoComplete: true,
  },
  {
    id: 'ep-123',
    episodeNo: 'Ep 123',
    title: 'Persiapan Rohani Menyambut Lailatulqadar',
    dateMasihi: '2026-12-18',
    dateHijrah: '8 Rejab 1448H',
    broadcastType: 'LIVE',
    recordedDate: '',
    status: 'Belum Bersiaran',
    synopsis:
      'Panduan amalan qiamullail, iktikaf, dan doa yang diajarkan oleh Rasulullah SAW dalam memburu malam yang lebih baik daripada seribu bulan.',
    dalilReferences: [
      'Surah Al-Qadr, Ayat 1-5: Kemuliaan malam Lailatulqadar lebih baik daripada seribu bulan.',
    ],
    panelName: 'Ustaz Don Daniyal',
    tauliahStatus: 'Tauliah Sah',
    daiName: 'Fahmi',
    producerName: 'Fauzana',
    clientName: 'TV3',
    materialId: 'HD3L26000764 / HD6326001602',
    deliverablesNote: 'TV3 & TV9 internal slot — repeat broadcast promo capsule.',
    memoTitle: 'Rundown Siaran Langsung TV3 Ep 123.pdf',
    memoUrl: '#memo-tv3-123',
    memoComplete: true,
  },
  {
    id: 'ep-124',
    episodeNo: 'Ep 124',
    title: 'Meraih Redha Ibu Bapa Di Usia Senja',
    dateMasihi: '2026-12-19',
    dateHijrah: '9 Rejab 1448H',
    broadcastType: 'STANDBY',
    recordedDate: '',
    status: 'Belum Bersiaran',
    synopsis:
      'Menyentuh kewajipan berbakti kepada kedua ibu bapa, menjaga tutur kata yang lemah lembut, dan keberkatan doa ibu bapa dalam kehidupan anak-anak.',
    dalilReferences: [
      'Surah Al-Isra, Ayat 23: Perintah berbuat baik kepada ibu bapa dan larangan mengucapkan perkataan "ah".',
    ],
    panelName: "Ustazah Asma' Harun",
    tauliahStatus: 'Tauliah Sah',
    daiName: 'Syed',
    producerName: 'Shamsimar',
    clientName: 'Olive Jardin',
    materialId: 'HD3L26000711 / HD6326001530',
    deliverablesNote: 'Olive Jardin sponsor bumper at opening and closing.',
    memoTitle: 'BO Olive Jardin.pdf',
    memoUrl: '#memo-olive-124',
    memoComplete: true,
  },
  {
    id: 'ep-128',
    episodeNo: 'Ep 128',
    title: 'Kiamat Kubra: Terbongkar Rahsia',
    dateMasihi: '2026-12-25',
    dateHijrah: '15 Rejab 1448H',
    broadcastType: 'RECORDED',
    recordedDate: '16/11',
    status: 'Telah Rakam',
    synopsis:
      'Perbincangan ilmiah berpandukan nas sahih mengenai tanda-tanda besar hari kiamat dan kepentingan memperkukuh akidah serta amalan soleh sebelum tiba saatnya.',
    dalilReferences: [
      'Hadis Riwayat Muslim: Sepuluh tanda besar sebelum berlakunya hari kiamat.',
    ],
    panelName: 'Ust Mohd Azli Abdullah',
    tauliahStatus: 'Tauliah Sah',
    daiName: 'Annas',
    producerName: 'Shamsimar',
    clientName: 'Mardhah',
    materialId: 'HD3L26000828 / HD6326001655',
    deliverablesNote: 'Audio post-production and subtitle review completed.',
    memoTitle: 'Memo Penyiaran Mardhah Ep 128.pdf',
    memoUrl: '#memo-mardhah-128',
    memoComplete: true,
  },
];

export const SEED_CLIENTS: Omit<Client, 'ownerId' | 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'client-al-bayan',
    name: 'Al Bayan',
    broadcastDays: 'Tuesday & Weekend',
    totalSlots: 59,
    usedSlots: 52,
    status: 'active',
    deliverables: ['6 Mins Integration', '10s Bottom Panel'],
    notes: '',
    documents: [{ title: 'SM - PAB x TU 2026.pdf', type: 'pdf', url: '#memo-al-bayan' }],
  },
  {
    id: 'client-musolla-raudhah',
    name: 'Musolla Ar Raudhah',
    broadcastDays: 'Wednesday & Friday',
    totalSlots: 90,
    usedSlots: 76,
    status: 'active',
    deliverables: [],
    notes: 'Balance valid until March 2027',
    documents: [],
  },
  {
    id: 'client-olive-jardin',
    name: 'Olive Jardin',
    broadcastDays: 'Wednesday',
    totalSlots: 5,
    usedSlots: 5,
    status: 'done',
    deliverables: [],
    notes: '',
    documents: [
      { title: 'Tauliah Dr. Azmi', type: 'tauliah', url: '#tauliah-dr-azmi' },
      { title: 'BO Olive Jardin.pdf', type: 'pdf', url: '#memo-olive-jardin' },
    ],
  },
];

const EN_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const EN_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

export function formatMalayDayDate(isoDate: string): string {
  const date = parseLocalDate(isoDate);
  const dayName = EN_DAYS[date.getDay()];
  const dayNum = date.getDate();
  const monthName = EN_MONTHS_SHORT[date.getMonth()];
  return `${dayName}, ${dayNum} ${monthName}`;
}

export function formatMalayFullDate(isoDate: string): string {
  const date = parseLocalDate(isoDate);
  const dayName = EN_DAYS[date.getDay()];
  const dayNum = date.getDate();
  const monthName = EN_MONTHS_SHORT[date.getMonth()];
  const year = date.getFullYear();
  return `${dayName}, ${dayNum} ${monthName} ${year}`;
}

export function formatArchiveDate(isoDate: string): string {
  const date = parseLocalDate(isoDate);
  const dayNum = String(date.getDate()).padStart(2, '0');
  const monthName = EN_MONTHS_SHORT[date.getMonth()];
  const year = date.getFullYear();
  return `${dayNum} ${monthName} ${year}`;
}

export function getMonthYearLabel(isoDate: string): string {
  const date = parseLocalDate(isoDate);
  return `${EN_MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatWeekRange(startIso: string): { start: string; end: string; label: string } {
  const startDate = parseLocalDate(startIso);
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 6);

  const toIso = (d: Date) => {
    const yy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
  };

  const sDay = startDate.getDate();
  const sMonth = EN_MONTHS_SHORT[startDate.getMonth()];
  const eDay = endDate.getDate();
  const eMonth = EN_MONTHS_SHORT[endDate.getMonth()];
  const eYear = endDate.getFullYear();

  const label =
    startDate.getMonth() === endDate.getMonth()
      ? `${sDay} – ${eDay} ${eMonth} ${eYear}`
      : `${sDay} ${sMonth} – ${eDay} ${eMonth} ${eYear}`;

  return { start: toIso(startDate), end: toIso(endDate), label };
}

export function shiftDateByDays(isoDate: string, days: number): string {
  const d = parseLocalDate(isoDate);
  d.setDate(d.getDate() + days);
  const yy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function shiftMonth(yearMonth: string, delta: number): string {
  const [y, m] = yearMonth.split('-').map(Number);
  const d = new Date(y || 2026, (m || 12) - 1 + delta, 1);
  const yy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${yy}-${mm}`;
}

export function formatYearMonthLabel(yearMonth: string): string {
  const [y, m] = yearMonth.split('-').map(Number);
  return `${EN_MONTHS_SHORT[(m || 1) - 1]} ${y}`;
}
