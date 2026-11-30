#!/usr/bin/env node

const readline = require('readline');
const { version } = require('./package.json');

let useColor = process.stdout.isTTY !== false && !process.env.NO_COLOR;

const C = {
  reset: '\x1b[0m', bold: '\x1b[1m', dim: '\x1b[2m',
  red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m',
  blue: '\x1b[34m', magenta: '\x1b[35m', cyan: '\x1b[36m',
};
const paint = (color, text) => (useColor ? `${C[color]}${text}${C.reset}` : String(text));

const API = 'https://jikan.lucashdo.com/v1';
const VALID_TYPES = new Set(['tv', 'movie', 'ova', 'ona', 'special', 'music']);

function tampilkanBantuan() {
  console.log(`
${paint('bold', `AniFetch v${version}`)} — Cari & jelajahi anime langsung dari terminal.

${paint('cyan', 'Penggunaan:')}
  anifetch <judul> [opsi]
  node anime.js <judul> [opsi]

${paint('cyan', 'Opsi:')}
  -l, --limit <n>     Jumlah hasil yang ditampilkan (1–20, default: 5)
  -t, --type <tipe>   Filter tipe: tv, movie, ova, ona, special, music
      --top           Tampilkan daftar anime teratas (Top Anime)
      --season        Tampilkan daftar anime musim ini
      --json          Output mentah dalam format JSON
      --no-color      Matikan warna ANSI
  -v, --version       Tampilkan versi AniFetch
  -h, --help          Tampilkan bantuan ini

${paint('cyan', 'Contoh:')}
  node anime.js "Frieren"
  node anime.js "One Piece" --limit 3 --type tv
  node anime.js --top --limit 10
  node anime.js --season
`);
}

function parseArgs(argv) {
  const opts = {
    query: [],
    limit: 5,
    type: null,
    mode: 'search',
    json: false,
    help: false,
    version: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      opts.help = true;
    } else if (arg === '-v' || arg === '--version') {
      opts.version = true;
    } else if (arg === '--top') {
      opts.mode = 'top';
    } else if (arg === '--season') {
      opts.mode = 'season';
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--no-color') {
      useColor = false;
    } else if (arg === '-l' || arg === '--limit') {
      const val = Number(argv[++i]);
      if (!Number.isInteger(val) || val < 1 || val > 20) {
        throw new Error('Nilai --limit harus berupa angka bulat antara 1 sampai 20.');
      }
      opts.limit = val;
    } else if (arg === '-t' || arg === '--type') {
      const val = (argv[++i] || '').toLowerCase();
      if (!VALID_TYPES.has(val)) {
        throw new Error(`Tipe tidak valid. Pilihan: ${[...VALID_TYPES].join(', ')}.`);
      }
      opts.type = val;
    } else if (arg.startsWith('-')) {
      throw new Error(`Opsi tidak dikenal: ${arg}. Jalankan --help untuk melihat daftar opsi.`);
    } else {
      opts.query.push(arg);
    }
  }

  return { ...opts, query: opts.query.join(' ').trim() };
}

async function fetchAPI(endpoint) {
  let res;
  try {
    res = await fetch(`${API}${endpoint}`);
  } catch {
    throw new Error('Tidak bisa terhubung ke server. Periksa koneksi internet kamu.');
  }
  const json = await res.json().catch(() => null);
  if (res.status === 429) {
    throw new Error('Terlalu banyak request (rate limit). Coba lagi beberapa detik.');
  }
  if (!res.ok) {
    throw new Error((json && json.error && json.error.message) || `API bermasalah (HTTP ${res.status}).`);
  }
  return { hasil: (json && json.data) || [], stale: !!(json && json.meta && json.meta.stale) };
}

async function ambilData(opts) {
  const params = new URLSearchParams();
  params.set('limit', String(opts.limit));
  if (opts.type) params.set('type', opts.type);

  if (opts.mode === 'top') {
    return fetchAPI(`/top/anime?${params.toString()}`);
  }
  if (opts.mode === 'season') {
    return fetchAPI(`/seasons/now?${params.toString()}`);
  }
  params.set('q', opts.query);
  return fetchAPI(`/anime?${params.toString()}`);
}

function bungkusTeks(teks, label, indentLen = 10) {
  const lebar = (process.stdout.columns || 80) - 2;
  const indent = ' '.repeat(indentLen);
  const maks = Math.max(lebar - indent.length, 30);
  const baris = [];
  let sisa = teks;
  while (sisa.length > maks) {
    let potong = sisa.lastIndexOf(' ', maks);
    if (potong < maks / 2) potong = maks;
    baris.push(sisa.slice(0, potong));
    sisa = sisa.slice(potong).trimStart();
  }
  baris.push(sisa);
  return label + baris.join(`\n${indent}`);
}

function ambilTahun(anime) {
  const raw = anime.startDate || (anime.aired && anime.aired.from) || '';
  return String(raw).slice(0, 4) || '?';
}

function formatDaftar(anime, index) {
  const tahun = ambilTahun(anime);
  const sinopsis = (anime.synopsis || '-').replace(/\s+/g, ' ');
  const labelSinopsis = `${paint('green', 'Sinopsis')}: `;
  const members = typeof anime.members === 'number' ? anime.members.toLocaleString('id-ID') : '?';
  const info = [
    `${paint('yellow', anime.type || '?')}  •  ${anime.episodes ?? '?'} episode  •  ${tahun}  •  ${paint('dim', `rating ${anime.rating || '?'}`)}`,
    `${paint('green', 'Skor')}    : ${anime.score ? `${anime.score} ${paint('dim', `• ${members} member`)}` : paint('dim', 'belum ada')}`,
    bungkusTeks(sinopsis, labelSinopsis),
    `${paint('green', 'Link')}    : ${paint('blue', anime.url || '-')}`,
  ];
  console.log(`\n${paint('cyan', '─'.repeat(52))}`);
  console.log(paint('bold', `${index + 1}. ${anime.title}`));
  console.log(info.join('\n'));
}

function formatDetail(anime) {
  const tahun = ambilTahun(anime);
  const sinopsis = (anime.synopsis || '-').replace(/\s+/g, ' ');
  const genres = Array.isArray(anime.genres) && anime.genres.length
    ? anime.genres.map((g) => (typeof g === 'string' ? g : g.name)).join(', ')
    : '-';
  const studios = Array.isArray(anime.studios) && anime.studios.length
    ? anime.studios.map((s) => (typeof s === 'string' ? s : s.name)).join(', ')
    : '-';
  const members = typeof anime.members === 'number' ? anime.members.toLocaleString('id-ID') : '?';

  console.log(`\n${paint('cyan', '═'.repeat(56))}`);
  console.log(paint('bold', anime.title));
  if (anime.titleJapanese || anime.title_japanese) {
    console.log(paint('dim', anime.titleJapanese || anime.title_japanese));
  }
  console.log(paint('cyan', '─'.repeat(56)));
  console.log(`${paint('green', 'Tipe')}      : ${paint('yellow', anime.type || '?')} (${anime.episodes ?? '?'} episode)`);
  console.log(`${paint('green', 'Status')}    : ${anime.status || '?'}`);
  console.log(`${paint('green', 'Tahun')}     : ${tahun}`);
  console.log(`${paint('green', 'Durasi')}    : ${anime.duration || '?'}`);
  console.log(`${paint('green', 'Rating')}    : ${anime.rating || '?'}`);
  console.log(`${paint('green', 'Skor')}      : ${anime.score ? `${anime.score} (Rank #${anime.rank ?? '?'} • Pop #${anime.popularity ?? '?'})` : paint('dim', 'belum ada')}`);
  console.log(`${paint('green', 'Member')}    : ${members}`);
  console.log(`${paint('green', 'Genre')}     : ${genres}`);
  console.log(`${paint('green', 'Studio')}    : ${studios}`);
  console.log(bungkusTeks(sinopsis, `${paint('green', 'Sinopsis')}  : `, 12));
  console.log(`${paint('green', 'Link')}      : ${paint('blue', anime.url || '-')}`);
  console.log(`${paint('cyan', '═'.repeat(56))}\n`);
}

function tanya(pertanyaan) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(pertanyaan, (jawaban) => {
      rl.close();
      resolve(jawaban);
    });
  });
}

async function modeInteraktifDetail(daftar) {
  if (!process.stdin.isTTY || daftar.length === 0) return;
  while (true) {
    const jawab = (await tanya(paint('magenta', `Pilih nomor (1-${daftar.length}) untuk detail, atau Enter untuk keluar: `))).trim();
    if (!jawab) break;
    const idx = Number(jawab) - 1;
    if (!Number.isInteger(idx) || idx < 0 || idx >= daftar.length) {
      console.log(paint('yellow', `Masukkan angka antara 1 sampai ${daftar.length}.`));
      continue;
    }
    formatDetail(daftar[idx]);
  }
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(paint('red', `Error: ${err.message}`));
    process.exitCode = 1;
    return;
  }

  if (opts.help) {
    tampilkanBantuan();
    return;
  }
  if (opts.version) {
    console.log(`anifetch v${version}`);
    return;
  }

  if (opts.mode === 'search' && !opts.query) {
    opts.query = (await tanya(paint('magenta', 'Judul anime yang dicari: '))).trim();
    if (!opts.query) {
      console.error(paint('red', 'Judul tidak boleh kosong.'));
      console.error(paint('dim', 'Contoh: node anime.js "Frieren" atau jalankan --help'));
      process.exitCode = 1;
      return;
    }
  }

  if (!opts.json) {
    const label = opts.mode === 'top'
      ? 'Mengambil daftar Top Anime…'
      : opts.mode === 'season'
        ? 'Mengambil daftar anime musim ini…'
        : `Mencari "${opts.query}"…`;
    console.log(paint('dim', label));
  }

  let hasil, stale;
  try {
    ({ hasil, stale } = await ambilData(opts));
  } catch (err) {
    console.error(paint('red', `Gagal: ${err.message}`));
    process.exitCode = 1;
    return;
  }

  const daftar = hasil.slice(0, opts.limit);

  if (opts.json) {
    console.log(JSON.stringify({ stale, count: daftar.length, data: daftar }, null, 2));
    return;
  }

  if (daftar.length === 0) {
    console.log(paint('yellow', 'Tidak ada anime yang ditemukan.'));
    return;
  }

  console.log(paint('bold', `Menampilkan ${daftar.length} hasil:`));
  if (stale) console.log(paint('dim', '(data dari cache — server sumber sedang gangguan)'));
  daftar.forEach(formatDaftar);
  console.log('');

  await modeInteraktifDetail(daftar);
}

main();
