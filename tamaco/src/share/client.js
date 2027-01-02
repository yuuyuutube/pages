// Client of the short-link service (replay-api/ in the repository root).
const API = globalThis.__BEATTUBE_API || 'https://beattube.yuuyuutube.workers.dev';

async function call(path, init) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
  try {
    const r = await fetch(API + path, { ...init, signal: stop.signal });
    if (!r.ok) throw Object.assign(new Error(`replay ${r.status}`), { status: r.status });
    return await r.json();
  } finally { clearTimeout(timer); }
}

export const linkOf = id => `${API}/${id}`;
// Resolves to the short link. The same take always gets the same link.
export const uploadReplay = data => call('/api/replays', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }).then(r => linkOf(r.id));
// Rejects with status 404 when there is no such replay.
export const fetchReplay = id => call(`/api/replays/${id}`);
