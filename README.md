# AniFetch v2.0.0

CLI sederhana untuk mencari dan menjelajahi anime langsung dari terminal.
Tanpa dependensi, tanpa API key — cukup Node.js dan koneksi internet.

![Demo AniFetch](screenshot.png)

## Fitur

- Cari anime berdasarkan judul, lihat **Top Anime** (`--top`), atau **anime musim ini** (`--season`).
- Filter berdasarkan tipe (`--type tv|movie|ova|ona|special|music`) dan atur jumlah hasil (`--limit 1–20`).
- **Mode detail interaktif**: pilih nomor anime dari daftar hasil untuk melihat detail lengkap (judul Jepang, status, durasi, rank, popularitas, genre, studio, sinopsis, dan link).
- Dukungan output `--json` untuk kebutuhan skrip/piping dan `--no-color` (serta variabel lingkungan `NO_COLOR`).
- Sinopsis ditampilkan utuh dengan *word-wrap* mengikuti lebar terminal.
- Output berwarna (ANSI) tanpa library tambahan.
- Penanganan input kosong, opsi tidak valid, judul tidak ditemukan, rate limit, dan gangguan koneksi.

## Kebutuhan

- Node.js 18 atau lebih baru (memakai `fetch` bawaan).

## Instalasi Opsional (Perintah Global)

```bash
npm link
```

Setelah di-link, kamu bisa langsung menjalankan `anifetch` dari direktori mana saja.

## Cara Pakai

```bash
# Cari anime berdasarkan judul
node anime.js "Frieren"

# Cari dengan filter tipe dan batas jumlah hasil
node anime.js "One Piece" --type tv --limit 3

# Lihat Top Anime atau anime musim ini
node anime.js --top --limit 10
node anime.js --season

# Output format JSON
node anime.js "Frieren" --limit 1 --json

# Lihat versi atau bantuan lengkap
node anime.js --version
node anime.js --help

# Jalankan tanpa argumen untuk mode interaktif
node anime.js
```

## Sumber Data

Data berasal dari [jikan-edge](https://github.com/LucasHenriqueDiniz/jikan-edge)
(`https://jikan.lucashdo.com/v1`), API publik pengganti [Jikan](https://jikan.moe)
yang dihentikan per 1 Oktober 2026. Gratis dan tidak memerlukan API key.
Jika sumber (MyAnimeList) sedang gangguan, data cache tetap ditampilkan
dengan penanda khusus.
