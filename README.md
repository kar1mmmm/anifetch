# AniFetch

CLI sederhana untuk mencari dan menjelajahi anime langsung dari terminal.
Tanpa dependensi, tanpa API key — cukup Node.js dan koneksi internet.

![Demo AniFetch](screenshot.png)

## Fitur

- Cari anime berdasarkan judul (maksimal 5 hasil teratas).
- Tampilkan tipe, jumlah episode, tahun, rating usia, skor, jumlah member, sinopsis, dan link MyAnimeList.
- Sinopsis ditampilkan utuh dengan word-wrap mengikuti lebar terminal.
- Output berwarna (ANSI) tanpa library tambahan.
- Penanganan input kosong, judul tidak ditemukan, rate limit, dan gangguan koneksi.

## Kebutuhan

- Node.js 18 atau lebih baru (memakai `fetch` bawaan).

## Cara Pakai

```bash
# Cari dengan argumen
node anime.js "Frieren"

# Atau jalankan tanpa argumen, lalu ketik judul saat diminta
node anime.js
```

## Sumber Data

Data berasal dari [jikan-edge](https://github.com/LucasHenriqueDiniz/jikan-edge)
(`https://jikan.lucashdo.com/v1`), API publik pengganti [Jikan](https://jikan.moe)
yang dihentikan per 1 Oktober 2026. Gratis dan tidak memerlukan API key.
Jika sumber (MyAnimeList) sedang gangguan, data cache tetap ditampilkan
dengan penanda khusus.

## Roadmap

- [x] **Tahap 1** — Pencarian anime berdasarkan judul.
- [ ] **Tahap 2** — `top`, `season`, `info <id>`, `random`, pagination.
- [ ] **Tahap 3** — Watchlist pribadi (watching / completed / plan-to-watch) dengan rating sendiri.
- [ ] **Tahap 4** — Rekomendasi, perbandingan dua anime, cache, mode interaktif, filter.
