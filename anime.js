#!/usr/bin/env node

const { version } = require('./package.json');
const { paint, parseArgs, tampilkanBantuan, tanya } = require('./lib/cli');
const { ambilData } = require('./lib/api');
const { formatDaftar, formatDetail } = require('./lib/format');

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

  if (opts.help) return tampilkanBantuan(version);
  if (opts.version) return console.log(`anifetch v${version}`);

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
  if (opts.json) return console.log(JSON.stringify({ stale, count: daftar.length, data: daftar }, null, 2));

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
