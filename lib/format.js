const { paint } = require('./cli');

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
  const members = typeof anime.members === 'number' ? anime.members.toLocaleString('id-ID') : '?';
  const info = [
    `${paint('yellow', anime.type || '?')}  •  ${anime.episodes ?? '?'} episode  •  ${tahun}  •  ${paint('dim', `rating ${anime.rating || '?'}`)}`,
    `${paint('green', 'Skor')}    : ${anime.score ? `${anime.score} ${paint('dim', `• ${members} member`)}` : paint('dim', 'belum ada')}`,
    bungkusTeks(sinopsis, `${paint('green', 'Sinopsis')}: `),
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

module.exports = { formatDaftar, formatDetail };
