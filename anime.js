#!/usr/bin/env node
// AniFetch — CLI untuk mencari dan menjelajahi anime.
// Tahap 1: pencarian anime berdasarkan judul.
// Data: jikan-edge (https://jikan.lucashdo.com) — pengganti Jikan API yang
// dihentikan 1 Oktober 2026. Gratis, tanpa API key.

const readline = require('readline');

const C = {
  reset: '\x1b[0m', bold: '\x1b[1m', dim: '\x1b[2m',
  red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m',
  blue: '\x1b[34m', magenta: '\x1b[35m', cyan: '\x1b[36m',
};
const paint = (color, text) => `${C[color]}${text}${C.reset}`;

const API = 'https://jikan.lucashdo.com/v1';

async function cariAnime(query) {
  const url = `${API}/anime?q=${encodeURIComponent(query)}`;
  let res;
  try {
    res = await fetch(url);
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
  return { hasil: json.data || [], stale: !!(json.meta && json.meta.stale) };
}

// Membungkus teks panjang ke bawah; baris lanjutan menjorok sejajar label.
function bungkusTeks(teks, label) {
  const lebar = (process.stdout.columns || 80) - 2;
  const indent = ' '.repeat(10); // selebar "Sinopsis : "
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

function formatAnime(anime, index) {
  const tahun = (anime.startDate || '').slice(0, 4) || '?';
  const sinopsis = (anime.synopsis || '-').replace(/\s+/g, ' ');
  const labelSinopsis = `${paint('green', 'Sinopsis')}: `;
  const info = [
    `${paint('yellow', anime.type || '?')}  •  ${anime.episodes ?? '?'} episode  •  ${tahun}  •  ${paint('dim', `rating ${anime.rating || '?'}`)}`,
    `${paint('green', 'Skor')}    : ${anime.score ? `${anime.score} ${paint('dim', `• ${anime.members.toLocaleString('id-ID')} member`)}` : paint('dim', 'belum ada')}`,
    bungkusTeks(sinopsis, labelSinopsis),
    `${paint('green', 'Link')}    : ${paint('blue', anime.url)}`,
  ];
  console.log(`\n${paint('cyan', '─'.repeat(52))}`);
  console.log(paint('bold', `${index + 1}. ${anime.title}`));
  console.log(info.join('\n'));
}

function tanyaJudul() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(paint('magenta', 'Judul anime yang dicari: '), (jawaban) => {
      rl.close();
      resolve(jawaban);
    });
  });
}

async function main() {
  let query = process.argv.slice(2).join(' ').trim();
  if (!query) query = (await tanyaJudul()).trim();
  if (!query) {
    console.error(paint('red', 'Judul tidak boleh kosong.'));
    console.error(paint('dim', 'Contoh: node anime.js "Frieren"'));
    process.exitCode = 1;
    return;
  }

  console.log(paint('dim', `Mencari "${query}"…`));
  let hasil, stale;
  try {
    ({ hasil, stale } = await cariAnime(query));
  } catch (err) {
    console.error(paint('red', `Gagal: ${err.message}`));
    process.exitCode = 1;
    return;
  }

  if (hasil.length === 0) {
    console.log(paint('yellow', `Tidak ada anime yang cocok dengan "${query}".`));
    return;
  }
  const limaTeratas = hasil.slice(0, 5);
  console.log(paint('bold', `Ditemukan ${limaTeratas.length} hasil teratas:`));
  if (stale) console.log(paint('dim', '(data dari cache — server sumber sedang gangguan)'));
  limaTeratas.forEach(formatAnime);
  console.log('');
}

main();
