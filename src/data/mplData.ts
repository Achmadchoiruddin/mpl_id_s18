export interface Player {
  nickname: string;
  realName: string;
  role: 'EXP Laner' | 'Jungler' | 'Mid Laner' | 'Gold Laner' | 'Roamer';
  signatureHeroes: string[];
  kda: string;
  mvpCount: number;
  photoUrl?: string;
}

export interface Team {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  color: string;
  accentColor: string;
  secondaryColor: string;
  logo: string; // SVG or data representation
  coach: string;
  analyst: string;
  standing: {
    rank: number;
    matchPoints: number;
    matchW: number;
    matchL: number;
    netGameWin: number;
    gameW: number;
    gameL: number;
    gameRate: string;
    form: ('W' | 'L')[];
  };
  roster: Player[];
  description: string;
}

export interface GameDetail {
  gameNumber: number;
  winner: string;
  duration: string;
  scoreA: number;
  scoreB: number;
  mvp: {
    nickname: string;
    team: string;
    hero: string;
    kda: string;
    damageShare: string;
  };
  picksA: string[];
  bansA: string[];
  picksB: string[];
  bansB: string[];
}

export interface Match {
  id: string;
  week: number;
  day: number;
  date: string;
  time: string;
  teamAId: string;
  teamBId: string;
  scoreA: number;
  scoreB: number;
  status: 'FINISHED' | 'LIVE' | 'UPCOMING';
  isMarquee?: boolean;
  matchTitle?: string;
  ticketStatus: 'AVAILABLE' | 'SOLD_OUT' | 'UNAVAILABLE';
  games?: GameDetail[];
}

export interface HeroStat {
  hero: string;
  role: string;
  pickCount: number;
  banCount: number;
  winRate: string;
  totalGames: number;
}

export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  content: string[];
  date: string;
  category: 'MATCH RECAP' | 'TRANSFER' | 'TOURNAMENT' | 'COMMUNITY';
  readTime: string;
  author: string;
  featured?: boolean;
}

export const MPL_TEAMS: Team[] = [
  {
    id: 'tlid',
    name: 'Team Liquid ID',
    shortName: 'TLID',
    tagline: 'The Blue Cavalry',
    color: '#0284c7',
    accentColor: '#0369a1',
    secondaryColor: '#082f49',
    logo: '🐎',
    coach: 'SaintDeLucaz',
    analyst: 'Facehugger',
    standing: {
      rank: 1,
      matchPoints: 12,
      matchW: 12,
      matchL: 4,
      netGameWin: 15,
      gameW: 26,
      gameL: 11,
      gameRate: '70%',
      form: ['W', 'W', 'W', 'W', 'W']
    },
    description: 'Pemuncak klasemen Regular Season dengan koordinasi makro kelas dunia dan daya gempur konsisten.',
    roster: [
      { nickname: 'Faviannn', realName: 'Favian Putra', role: 'Jungler', signatureHeroes: ['Suyou', 'Fanny', 'Nolan'], kda: '6.7', mvpCount: 8 },
      { nickname: 'Aeronnshikii', realName: 'Sultan Muhammad', role: 'Gold Laner', signatureHeroes: ['Harith', 'Bruno', 'Moskov'], kda: '5.4', mvpCount: 5 },
      { nickname: 'Yehezkiel', realName: 'Yehezkiel Wiseman', role: 'Mid Laner', signatureHeroes: ['Zhuxin', 'Novaria', 'Vexana'], kda: '5.1', mvpCount: 4 },
      { nickname: 'Widy', realName: 'Christian Widy', role: 'Roamer', signatureHeroes: ['Mathilda', 'Minotaur', 'Khaleed'], kda: '4.5', mvpCount: 4 },
      { nickname: 'Aran', realName: 'Aldi Ardiansyah', role: 'EXP Laner', signatureHeroes: ['Benedetta', 'Edith', 'Paquito'], kda: '4.2', mvpCount: 2 }
    ]
  },
  {
    id: 'navi',
    name: 'NAVI',
    shortName: 'NAVI',
    tagline: 'Born to Win',
    color: '#eab308',
    accentColor: '#facc15',
    secondaryColor: '#18181b',
    logo: '⚡',
    coach: 'Defender',
    analyst: 'Sunset',
    standing: {
      rank: 2,
      matchPoints: 12,
      matchW: 12,
      matchL: 4,
      netGameWin: 12,
      gameW: 25,
      gameL: 13,
      gameRate: '66%',
      form: ['W', 'W', 'L', 'W', 'W']
    },
    description: 'Raksasa global Born to Win yang sukses menduduki slot Upper Bracket dengan permainan disiplin tinggi.',
    roster: [
      { nickname: 'SunsetLover', realName: 'Maxim Koshkin', role: 'Mid Laner', signatureHeroes: ['Pharsa', 'Valentina', 'Yve'], kda: '5.2', mvpCount: 6 },
      { nickname: 'Defender', realName: 'Ruslan Shevchenko', role: 'Jungler', signatureHeroes: ['Ling', 'Suyou', 'Hayabusa'], kda: '5.8', mvpCount: 5 },
      { nickname: 'Nagib', realName: 'Danil Nagib', role: 'Gold Laner', signatureHeroes: ['Claude', 'Harith', 'Bruno'], kda: '5.0', mvpCount: 4 },
      { nickname: 'Lil', realName: 'Ilya Ilyuk', role: 'Roamer', signatureHeroes: ['Tigreal', 'Mathilda', 'Minotaur'], kda: '4.4', mvpCount: 3 },
      { nickname: 'Ghost', realName: 'Anton Smirnov', role: 'EXP Laner', signatureHeroes: ['Terizla', 'Arlott', 'Uranus'], kda: '4.1', mvpCount: 2 }
    ]
  },
  {
    id: 'ae',
    name: 'Alter Ego Esports',
    shortName: 'AE',
    tagline: 'El Familia',
    color: '#b91c1c',
    accentColor: '#991b1b',
    secondaryColor: '#172554',
    logo: '🛡️',
    coach: 'Aldo',
    analyst: 'TaxStump',
    standing: {
      rank: 3,
      matchPoints: 10,
      matchW: 10,
      matchL: 6,
      netGameWin: 10,
      gameW: 23,
      gameL: 13,
      gameRate: '64%',
      form: ['W', 'W', 'L', 'W', 'W']
    },
    description: 'Keluarga tangguh dengan daya juang tanpa henti yang kokoh berada di peringkat 3 klasemen MPL ID.',
    roster: [
      { nickname: 'Nnael', realName: 'Manuel Simbolon', role: 'Jungler', signatureHeroes: ['Ling', 'Nolan', 'Suyou'], kda: '5.2', mvpCount: 5 },
      { nickname: 'Nino', realName: 'Syauki Fauzan', role: 'EXP Laner', signatureHeroes: ['Arlott', 'Paquito', 'Lapu-Lapu'], kda: '4.5', mvpCount: 4 },
      { nickname: 'Haizz', realName: 'Dhoni Saputra', role: 'Gold Laner', signatureHeroes: ['Harith', 'Beatrix', 'Roger'], kda: '4.8', mvpCount: 3 },
      { nickname: 'RoundeL', realName: 'Daud Bagus', role: 'Mid Laner', signatureHeroes: ['Zhuxin', 'Pharsa', 'Valentina'], kda: '4.3', mvpCount: 2 },
      { nickname: 'Rasy', realName: 'Rasya Arga', role: 'Roamer', signatureHeroes: ['Tigreal', 'Atlas', 'Kaja'], kda: '3.7', mvpCount: 2 }
    ]
  },
  {
    id: 'btr',
    name: 'Bigetron by VIT',
    shortName: 'BTR',
    tagline: 'Robot Merah',
    color: '#ef4444',
    accentColor: '#dc2626',
    secondaryColor: '#450a0a',
    logo: '🤖',
    coach: 'Theonaat',
    analyst: 'Fiel',
    standing: {
      rank: 4,
      matchPoints: 10,
      matchW: 10,
      matchL: 6,
      netGameWin: 3,
      gameW: 21,
      gameL: 18,
      gameRate: '54%',
      form: ['W', 'L', 'W', 'W', 'L']
    },
    description: 'Robot Merah Bigetron by VIT yang tampil bertenaga dan mengamankan posisi tiket babak Playoffs.',
    roster: [
      { nickname: 'Emann', realName: 'Eman Sangco', role: 'Gold Laner', signatureHeroes: ['Beatrix', 'Harith', 'Bruno'], kda: '5.7', mvpCount: 6 },
      { nickname: 'Super Kenn', realName: 'Kenneth Marcello', role: 'Jungler', signatureHeroes: ['Fanny', 'Suyou', 'Fredrinn'], kda: '5.3', mvpCount: 5 },
      { nickname: 'Moreno', realName: 'Moreno Wahyu', role: 'Mid Laner', signatureHeroes: ['Novaria', 'Gord', 'Valentina'], kda: '4.8', mvpCount: 3 },
      { nickname: 'Kyy', realName: 'Hengky Gunawan', role: 'Roamer', signatureHeroes: ['Grock', 'Angela', 'Jawhead'], kda: '4.2', mvpCount: 2 },
      { nickname: 'Luke', realName: 'Luke Febrian', role: 'EXP Laner', signatureHeroes: ['Ruby', 'Edith', 'Khaleed'], kda: '3.9', mvpCount: 2 }
    ]
  },
  {
    id: 'evos',
    name: 'EVOS',
    shortName: 'EVOS',
    tagline: 'Macan Putih',
    color: '#2563eb',
    accentColor: '#1d4ed8',
    secondaryColor: '#1e293b',
    logo: '🐯',
    coach: 'Strate',
    analyst: 'Brigade',
    standing: {
      rank: 5,
      matchPoints: 8,
      matchW: 8,
      matchL: 8,
      netGameWin: -2,
      gameW: 19,
      gameL: 21,
      gameRate: '48%',
      form: ['L', 'W', 'L', 'W', 'L']
    },
    description: 'Macan Putih EVOS yang berjuang merebut tiket Playoffs di posisi 5 klasemen Regular Season.',
    roster: [
      { nickname: 'Anavel', realName: 'Junisen Wijaya', role: 'Jungler', signatureHeroes: ['Hayabusa', 'Ling', 'Suyou'], kda: '5.1', mvpCount: 4 },
      { nickname: 'Branz', realName: 'Jabran Bagus', role: 'Gold Laner', signatureHeroes: ['Claude', 'Karrie', 'Moskov'], kda: '4.7', mvpCount: 3 },
      { nickname: 'Claw Kun', realName: 'Adriansyah', role: 'Mid Laner', signatureHeroes: ['Novaria', 'Faramis', 'Luo Yi'], kda: '4.2', mvpCount: 2 },
      { nickname: 'Fluffy', realName: 'Regi Marviola', role: 'EXP Laner', signatureHeroes: ['Terizla', 'Gatotkaca', 'Edith'], kda: '3.9', mvpCount: 1 },
      { nickname: 'Dreams', realName: 'Rachmad Wahyudi', role: 'Roamer', signatureHeroes: ['Khaleed', 'Minotaur', 'Arlott'], kda: '3.6', mvpCount: 1 }
    ]
  },
  {
    id: 'onic',
    name: 'ONIC',
    shortName: 'ONIC',
    tagline: 'Raja Langit',
    color: '#eab308',
    accentColor: '#ca8a04',
    secondaryColor: '#1c1917',
    logo: '⚡',
    coach: 'Yeb',
    analyst: 'Adi',
    standing: {
      rank: 6,
      matchPoints: 7,
      matchW: 7,
      matchL: 9,
      netGameWin: -2,
      gameW: 19,
      gameL: 21,
      gameRate: '48%',
      form: ['W', 'L', 'L', 'W', 'L']
    },
    description: 'Raja Langit ONIC berada di peringkat 6 dan berhasil mengamankan tiket batas akhir babak Playoffs.',
    roster: [
      { nickname: 'Kairi', realName: 'Kairi Rayosdelsol', role: 'Jungler', signatureHeroes: ['Ling', 'Hayabusa', 'Lancelot'], kda: '6.5', mvpCount: 7 },
      { nickname: 'Sanz', realName: 'Gilang', role: 'Mid Laner', signatureHeroes: ['Kadita', 'Faramis', 'Valentina'], kda: '5.9', mvpCount: 6 },
      { nickname: 'CW', realName: 'Calvin Winata', role: 'Gold Laner', signatureHeroes: ['Moskov', 'Claude', 'Ixia'], kda: '5.2', mvpCount: 4 },
      { nickname: 'Kiboy', realName: 'Nicky Fernando', role: 'Roamer', signatureHeroes: ['Tigreal', 'Chou', 'Arlott'], kda: '4.3', mvpCount: 3 },
      { nickname: 'Lutpiii', realName: 'Lutfi Ardiansyah', role: 'EXP Laner', signatureHeroes: ['Hylos', 'Terizla', 'Uranus'], kda: '4.0', mvpCount: 2 }
    ]
  },
  {
    id: 'dewa',
    name: 'Dewa United',
    shortName: 'DEWA',
    tagline: 'Anak Dewa',
    color: '#d97706',
    accentColor: '#b45309',
    secondaryColor: '#18181b',
    logo: '🔱',
    coach: 'Raizan',
    analyst: 'JackLee',
    standing: {
      rank: 7,
      matchPoints: 5,
      matchW: 5,
      matchL: 11,
      netGameWin: -11,
      gameW: 14,
      gameL: 25,
      gameRate: '36%',
      form: ['L', 'L', 'W', 'L', 'L']
    },
    description: 'Anak Dewa berada di peringkat 7 dan harus berjuang keras di zona tidak lolos playoffs.',
    roster: [
      { nickname: 'Reyy', realName: 'Reynaldo Ferdiand', role: 'Jungler', signatureHeroes: ['Suyou', 'Nolan', 'Baxia'], kda: '4.3', mvpCount: 3 },
      { nickname: 'Watt', realName: 'Supriadi Dwi', role: 'Gold Laner', signatureHeroes: ['Claude', 'Brody', 'Harith'], kda: '4.5', mvpCount: 3 },
      { nickname: 'Kimura', realName: 'Garry Kimura', role: 'EXP Laner', signatureHeroes: ['Terizla', 'Arlott', 'Paquito'], kda: '3.8', mvpCount: 2 },
      { nickname: 'Muezza', realName: 'Muezza Fauzan', role: 'Roamer', signatureHeroes: ['Tigreal', 'Grock', 'Chou'], kda: '3.5', mvpCount: 1 },
      { nickname: 'Drian', realName: 'Adriand Larsen', role: 'Mid Laner', signatureHeroes: ['Luo Yi', 'Valentina', 'Pharsa'], kda: '4.0', mvpCount: 1 }
    ]
  },
  {
    id: 'rrq',
    name: 'RRQ Hoshi',
    shortName: 'RRQ',
    tagline: 'King of Kings',
    color: '#f59e0b',
    accentColor: '#d97706',
    secondaryColor: '#1c1917',
    logo: '👑',
    coach: 'Khezcute',
    analyst: 'NMM',
    standing: {
      rank: 8,
      matchPoints: 4,
      matchW: 4,
      matchL: 12,
      netGameWin: -13,
      gameW: 14,
      gameL: 27,
      gameRate: '34%',
      form: ['L', 'L', 'L', 'W', 'L']
    },
    description: 'Sang Raja dari Segala Raja berada di peringkat 8 dan harus merelakan tiket babak Playoffs musim ini.',
    roster: [
      { nickname: 'Skylar', realName: 'Schevenko Tendean', role: 'Gold Laner', signatureHeroes: ['Claude', 'Beatrix', 'Brody'], kda: '5.8', mvpCount: 7 },
      { nickname: 'Sutsujin', realName: 'Arthur Sunarkho', role: 'Jungler', signatureHeroes: ['Ling', 'Suyou', 'Hayabusa'], kda: '6.2', mvpCount: 6 },
      { nickname: 'Rinz', realName: 'Hajime Tan', role: 'Mid Laner', signatureHeroes: ['Pharsa', 'Valentina', 'Yve'], kda: '4.9', mvpCount: 4 },
      { nickname: 'Idok', realName: 'Said Ridho', role: 'Roamer', signatureHeroes: ['Tigreal', 'Grock', 'Chou'], kda: '4.1', mvpCount: 3 },
      { nickname: 'Dyrennn', realName: 'Rendy Syahputra', role: 'EXP Laner', signatureHeroes: ['Terizla', 'Arlott', 'Yu Zhong'], kda: '4.4', mvpCount: 3 }
    ]
  },
  {
    id: 'geek',
    name: 'Geek Fam',
    shortName: 'GEEK',
    tagline: 'The Black & White Rebels',
    color: '#64748b',
    accentColor: '#475569',
    secondaryColor: '#0f172a',
    logo: '⚔️',
    coach: 'Bluffzy',
    analyst: 'Wurah',
    standing: {
      rank: 9,
      matchPoints: 4,
      matchW: 4,
      matchL: 12,
      netGameWin: -13,
      gameW: 13,
      gameL: 26,
      gameRate: '33%',
      form: ['L', 'L', 'L', 'L', 'W']
    },
    description: 'The Black & White Rebels menempati peringkat 9 klasemen Regular Season MPL Indonesia.',
    roster: [
      { nickname: 'Baloyskie', realName: 'Allen Baloy', role: 'Roamer', signatureHeroes: ['Helcurt', 'Natalia', 'Diggie'], kda: '4.6', mvpCount: 5 },
      { nickname: 'Vincentt', realName: 'Vincent Frandica', role: 'Jungler', signatureHeroes: ['Baxia', 'Barats', 'Ling'], kda: '4.9', mvpCount: 4 },
      { nickname: 'Caderaa', realName: 'Mohammad Pambudi', role: 'Gold Laner', signatureHeroes: ['Natan', 'Claude', 'Irithel'], kda: '4.7', mvpCount: 3 },
      { nickname: 'Aboy', realName: 'Ahmad Kurniawan', role: 'Mid Laner', signatureHeroes: ['Aurora', 'Faramis', 'Lylia'], kda: '4.4', mvpCount: 2 },
      { nickname: 'Gobs', realName: 'Kenley Nathaniel', role: 'EXP Laner', signatureHeroes: ['Terizla', 'Benedetta', 'Cici'], kda: '3.8', mvpCount: 2 }
    ]
  }
];

export const MPL_ADMIN_STANDINGS: Team[] = MPL_TEAMS.map((team) => {
  const standings: Record<string, Partial<Team['standing']>> = {
    tlid: { rank: 1, matchPoints: 12, matchW: 12, matchL: 4, netGameWin: 15, gameW: 26, gameL: 11 },
    navi: { rank: 2, matchPoints: 12, matchW: 12, matchL: 4, netGameWin: 13, gameW: 25, gameL: 12 },
    ae: { rank: 3, matchPoints: 10, matchW: 10, matchL: 6, netGameWin: 10, gameW: 23, gameL: 13 },
    btr: { rank: 4, matchPoints: 10, matchW: 10, matchL: 6, netGameWin: 3, gameW: 21, gameL: 18 },
    evos: { rank: 5, matchPoints: 8, matchW: 8, matchL: 8, netGameWin: 2, gameW: 19, gameL: 21 },
    onic: { rank: 6, matchPoints: 7, matchW: 7, matchL: 9, netGameWin: -2, gameW: 19, gameL: 21 },
    dewa: { rank: 7, matchPoints: 5, matchW: 5, matchL: 11, netGameWin: -11, gameW: 14, gameL: 25 },
    rrq: { rank: 8, matchPoints: 4, matchW: 4, matchL: 12, netGameWin: -13, gameW: 14, gameL: 27 },
    geek: { rank: 9, matchPoints: 4, matchW: 4, matchL: 12, netGameWin: -13, gameW: 13, gameL: 26 }
  };
  const standing = { ...team.standing, ...standings[team.id] };
  const totalGames = standing.gameW + standing.gameL;

  return {
    ...team,
    standing: {
      ...standing,
      gameRate: totalGames > 0 ? `${Math.round((standing.gameW / totalGames) * 100)}%` : '0%'
    }
  };
});

export const MPL_MATCHES: Match[] = [
  // Live / Marquee match
  {
    id: 'm-live-1',
    week: 8,
    day: 3,
    date: 'Hari Ini',
    time: '18:30 WIB',
    teamAId: 'rrq',
    teamBId: 'onic',
    scoreA: 1,
    scoreB: 1,
    status: 'LIVE',
    isMarquee: true,
    matchTitle: 'The Royal Derby — Deciding Game 3',
    ticketStatus: 'SOLD_OUT',
    games: [
      {
        gameNumber: 1,
        winner: 'rrq',
        duration: '17:42',
        scoreA: 19,
        scoreB: 11,
        mvp: {
          nickname: 'Skylar',
          team: 'RRQ Hoshi',
          hero: 'Claude',
          kda: '9/1/7',
          damageShare: '36.8%'
        },
        picksA: ['Claude', 'Suyou', 'Pharsa', 'Tigreal', 'Terizla'],
        bansA: ['Fanny', 'Ling', 'Zhuxin', 'Mathilda', 'Harith'],
        picksB: ['Moskov', 'Hayabusa', 'Faramis', 'Chou', 'Hylos'],
        bansB: ['Beatrix', 'Valentina', 'Arlott', 'Novaria', 'Grock']
      },
      {
        gameNumber: 2,
        winner: 'onic',
        duration: '21:15',
        scoreA: 14,
        scoreB: 22,
        mvp: {
          nickname: 'Kairi',
          team: 'Fnatic ONIC',
          hero: 'Ling',
          kda: '11/2/8',
          damageShare: '41.2%'
        },
        picksA: ['Harith', 'Nolan', 'Valentina', 'Minotaur', 'Arlott'],
        bansA: ['Hayabusa', 'Fanny', 'Kadita', 'Zhuxin', 'Beatrix'],
        picksB: ['Ling', 'Ixia', 'Kadita', 'Tigreal', 'Benedetta'],
        bansB: ['Claude', 'Suyou', 'Pharsa', 'Mathilda', 'Terizla']
      }
    ]
  },
  // Upcoming matches
  {
    id: 'm-up-1',
    week: 8,
    day: 3,
    date: 'Hari Ini',
    time: '21:00 WIB',
    teamAId: 'tlid',
    teamBId: 'evos',
    scoreA: 0,
    scoreB: 0,
    status: 'UPCOMING',
    isMarquee: true,
    matchTitle: 'Clash of Champions',
    ticketStatus: 'AVAILABLE'
  },
  {
    id: 'm-up-2',
    week: 9,
    day: 1,
    date: 'Jumat, 15:15 WIB',
    time: '15:15 WIB',
    teamAId: 'btr',
    teamBId: 'ae',
    scoreA: 0,
    scoreB: 0,
    status: 'UPCOMING',
    ticketStatus: 'AVAILABLE'
  },
  {
    id: 'm-up-3',
    week: 9,
    day: 1,
    date: 'Jumat, 18:00 WIB',
    time: '18:00 WIB',
    teamAId: 'geek',
    teamBId: 'dewa',
    scoreA: 0,
    scoreB: 0,
    status: 'UPCOMING',
    ticketStatus: 'AVAILABLE'
  },
  {
    id: 'm-up-4',
    week: 9,
    day: 2,
    date: 'Sabtu, 15:15 WIB',
    time: '15:15 WIB',
    teamAId: 'evos',
    teamBId: 'rrq',
    scoreA: 0,
    scoreB: 0,
    status: 'UPCOMING',
    isMarquee: true,
    matchTitle: 'El Clasico MPL ID',
    ticketStatus: 'SOLD_OUT'
  },
  {
    id: 'm-up-5',
    week: 9,
    day: 2,
    date: 'Sabtu, 18:00 WIB',
    time: '18:00 WIB',
    teamAId: 'tlid',
    teamBId: 'onic',
    scoreA: 0,
    scoreB: 0,
    status: 'UPCOMING',
    isMarquee: true,
    matchTitle: 'Battle of the Giants',
    ticketStatus: 'AVAILABLE'
  },
  // Finished matches (Recent results)
  {
    id: 'm-fin-1',
    week: 8,
    day: 2,
    date: 'Kemarin',
    time: '18:00 WIB',
    teamAId: 'tlid',
    teamBId: 'btr',
    scoreA: 2,
    scoreB: 1,
    status: 'FINISHED',
    ticketStatus: 'UNAVAILABLE',
    games: [
      {
        gameNumber: 1,
        winner: 'tlid',
        duration: '15:20',
        scoreA: 18,
        scoreB: 9,
        mvp: {
          nickname: 'Faviannn',
          team: 'Team Liquid ID',
          hero: 'Suyou',
          kda: '8/0/9',
          damageShare: '39.5%'
        },
        picksA: ['Suyou', 'Harith', 'Zhuxin', 'Mathilda', 'Aran'],
        bansA: ['Fanny', 'Ling', 'Beatrix', 'Claude', 'Terizla'],
        picksB: ['Fredrinn', 'Bruno', 'Novaria', 'Grock', 'Luke'],
        bansB: ['Nolan', 'Kadita', 'Valentina', 'Edith', 'Khaleed']
      },
      {
        gameNumber: 2,
        winner: 'btr',
        duration: '18:40',
        scoreA: 10,
        scoreB: 19,
        mvp: {
          nickname: 'Emann',
          team: 'Bigetron Alpha',
          hero: 'Beatrix',
          kda: '7/1/8',
          damageShare: '43.1%'
        },
        picksA: ['Nolan', 'Moskov', 'Vexana', 'Khaleed', 'Edith'],
        bansA: ['Fanny', 'Harith', 'Bruno', 'Mathilda', 'Suyou'],
        picksB: ['Beatrix', 'Suyou', 'Moreno', 'Kyy', 'Luke'],
        bansB: ['Ling', 'Zhuxin', 'Claude', 'Tigreal', 'Arlott']
      },
      {
        gameNumber: 3,
        winner: 'tlid',
        duration: '19:12',
        scoreA: 21,
        scoreB: 12,
        mvp: {
          nickname: 'Widy',
          team: 'Team Liquid ID',
          hero: 'Minotaur',
          kda: '2/1/18',
          damageShare: '18.4%'
        },
        picksA: ['Fanny', 'Claude', 'Novaria', 'Minotaur', 'Paquito'],
        bansA: ['Suyou', 'Harith', 'Beatrix', 'Bruno', 'Grock'],
        picksB: ['Barats', 'Natan', 'Gord', 'Angela', 'Ruby'],
        bansB: ['Ling', 'Mathilda', 'Zhuxin', 'Terizla', 'Aran']
      }
    ]
  },
  {
    id: 'm-fin-2',
    week: 8,
    day: 1,
    date: '2 Hari Lalu',
    time: '15:15 WIB',
    teamAId: 'geek',
    teamBId: 'rbl',
    scoreA: 2,
    scoreB: 0,
    status: 'FINISHED',
    ticketStatus: 'UNAVAILABLE',
    games: [
      {
        gameNumber: 1,
        winner: 'geek',
        duration: '13:50',
        scoreA: 16,
        scoreB: 5,
        mvp: {
          nickname: 'Baloyskie',
          team: 'Geek Fam ID',
          hero: 'Helcurt',
          kda: '5/1/10',
          damageShare: '24.2%'
        },
        picksA: ['Helcurt', 'Caderaa', 'Aboy', 'Vincentt', 'Gobs'],
        bansA: ['Ling', 'Suyou', 'Harith', 'Mathilda', 'Fanny'],
        picksB: ['Aether', 'Matt', 'Swaylow', 'Audycs', 'Karss'],
        bansB: ['Claude', 'Beatrix', 'Tigreal', 'Terizla', 'Zhuxin']
      }
    ]
  },
  {
    id: 'm-fin-3',
    week: 7,
    day: 3,
    date: 'Minggu Lalu',
    time: '20:30 WIB',
    teamAId: 'rrq',
    teamBId: 'ae',
    scoreA: 2,
    scoreB: 0,
    status: 'FINISHED',
    ticketStatus: 'UNAVAILABLE'
  }
];

export const HERO_META_STATS: HeroStat[] = [
  { hero: 'Suyou', role: 'Assassin/Fighter', pickCount: 48, banCount: 82, winRate: '68.8%', totalGames: 48 },
  { hero: 'Zhuxin', role: 'Mage', pickCount: 52, banCount: 76, winRate: '61.5%', totalGames: 52 },
  { hero: 'Mathilda', role: 'Support/Assassin', pickCount: 44, banCount: 79, winRate: '63.6%', totalGames: 44 },
  { hero: 'Ling', role: 'Assassin', pickCount: 39, banCount: 85, winRate: '59.0%', totalGames: 39 },
  { hero: 'Harith', role: 'Mage/Gold Lane', pickCount: 58, banCount: 64, winRate: '58.6%', totalGames: 58 },
  { hero: 'Fanny', role: 'Assassin', pickCount: 22, banCount: 94, winRate: '72.7%', totalGames: 22 },
  { hero: 'Claude', role: 'Marksman', pickCount: 65, banCount: 42, winRate: '55.4%', totalGames: 65 },
  { hero: 'Terizla', role: 'Fighter', pickCount: 71, banCount: 38, winRate: '53.5%', totalGames: 71 }
];

export const NEWS_ARTICLES: NewsItem[] = [
  {
    id: 'news-1',
    title: 'Rekap Week 8: RRQ Hoshi Kokoh di Puncak Klasemen, Perebutan Slot Terakhir Playoffs Memanas!',
    excerpt: 'Kemenangan dramatis RRQ Hoshi atas Fnatic ONIC memastikan tiket Upper Bracket pertama, sementara EVOS Glory dan Alter Ego saling sikut di zona merah.',
    content: [
      'Pekan kedelapan Regular Season MPL Indonesia menyuguhkan atmosfer laga berintensitas tinggi. RRQ Hoshi tampil gemilang dengan koordinasi makro sempurna yang digawangi Skylar dan Sutsujin.',
      'Di sisi lain, Team Liquid ID terus menempel ketat di peringkat kedua setelah menundukkan perlawanan sengit Bigetron Alpha lewat rubber game berdurasi 19 menit yang sangat mendebarkan.',
      'Pertarungan paling menegangkan terjadi di batas zona playoff peringkat 6-7, di mana Alter Ego dan EVOS Glory harus memenangkan sisa pertandingan mereka di pekan penutup.'
    ],
    date: '1 November 2026',
    category: 'MATCH RECAP',
    readTime: '3 mnt baca',
    author: 'Tim Editorial MPL ID',
    featured: true
  },
  {
    id: 'news-2',
    title: 'Panduan Beli Tiket MPL Arena XO Hall: Jadwal Pembukaan Gate & Aturan Venue',
    excerpt: 'Simak tata cara penukaran e-tiket, rute transportasi umum menuju MPL Arena di Tanjung Duren, dan merchandise eksklusif yang bisa didapatkan penonton langsung.',
    content: [
      'Bagi para pencinta Mobile Legends yang ingin merasakan gemuruh sorak penonton di MPL Arena XO Hall Tanjung Duren Jakarta Barat, pastikan untuk memesan tiket lebih awal karena tiket Big Match kerap habis dalam hitungan menit.',
      'Gate dibuka 1 jam sebelum match pertama dimulai. Tiket tribun regular dibanderol Rp 85.000 dan Mythic VIP dengan merchandise pouch resmi dibanderol Rp 150.000.'
    ],
    date: '31 Oktober 2026',
    category: 'TOURNAMENT',
    readTime: '4 mnt baca',
    author: 'Event Ops MPL'
  },
  {
    id: 'news-3',
    title: 'Analisis Meta MLBB Terbaru: Dominasi Hero Fleksibel Assassin dan Mage Kontrol di MPL',
    excerpt: 'Mengapa Suyou dan Zhuxin menjadi prioritas ban tertinggi musim ini? Simak bedah strategi draft bersama Coach Yeb dan SaintDeLucaz.',
    content: [
      'Perubahan patch teranyar memberikan ruang gerak luas bagi hero dengan mobilitas tinggi dan damage burst bertahap. Suyou terbukti menjadi momok di tangan jungler papan atas seperti Faviannn dan Kairi.',
      'Sementara itu kehadiran Zhuxin di lini tengah mampu memecah formasi teamfight lawan dengan skill crowd control yang terus menerus menyedot hero tank garis depan.'
    ],
    date: '30 Oktober 2026',
    category: 'COMMUNITY',
    readTime: '5 mnt baca',
    author: 'Analis Esports MLBB'
  }
];

export const TICKET_TIERS = [
  {
    id: 'regular',
    name: 'Tribun Regular',
    price: 85000,
    benefits: ['Akses kursi tribun festival', 'Sticker pack resmi MPL ID', 'Kesempatan Meet & Greet tim pemenang'],
    quotaNotice: 'Tersedia terbatas'
  },
  {
    id: 'vip',
    name: 'Mythic VIP Pass',
    price: 150000,
    benefits: ['Kursi baris depan (Row A/B)', 'Fast track entry gate', 'Official MPL Lanyard & Lighter pouch', 'Snack & minuman gratis', 'Sesi foto panggung eksklusif'],
    quotaNotice: 'Sisa 14 kursi'
  }
];
