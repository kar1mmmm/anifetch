const readline = require('readline');

let useColor = process.stdout.isTTY !== false && !process.env.NO_COLOR;

const C = {
  reset: '\x1b[0m', bold: '\x1b[1m', dim: '\x1b[2m',
  red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m',
  blue: '\x1b[34m', magenta: '\x1b[35m', cyan: '\x1b[36m',
};
const paint = (color, text) => (useColor ? `${C[color]}${text}${C.reset}` : String(text));

const VALID_TYPES = new Set(['tv', 'movie', 'ova', 'ona', 'special', 'music']);

function tampilkanBantuan(version) {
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
  const opts = { query: [], limit: 5, type: null, mode: 'search', json: false, help: false, version: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') opts.help = true;
    else if (arg === '-v' || arg === '--version') opts.version = true;
    else if (arg === '--top') opts.mode = 'top';
    else if (arg === '--season') opts.mode = 'season';
    else if (arg === '--json') opts.json = true;
    else if (arg === '--no-color') useColor = false;
    else if (arg === '-l' || arg === '--limit') {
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

function tanya(pertanyaan) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(pertanyaan, (jawaban) => {
      rl.close();
      resolve(jawaban);
    });
  });
}

module.exports = { paint, parseArgs, tampilkanBantuan, tanya };
