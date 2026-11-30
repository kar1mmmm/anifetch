const API = 'https://jikan.lucashdo.com/v1';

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

  if (opts.mode === 'top') return fetchAPI(`/top/anime?${params.toString()}`);
  if (opts.mode === 'season') return fetchAPI(`/seasons/now?${params.toString()}`);
  params.set('q', opts.query);
  return fetchAPI(`/anime?${params.toString()}`);
}

module.exports = { ambilData };
