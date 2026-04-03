const BASE = '/api/parts';

export async function fetchParts({ q = '', supplier = '', page = 1, limit = 100, sortBy = 'createdAt', sortDir = 'desc' } = {}) {
  const params = new URLSearchParams({ page, limit, sortBy, sortDir });
  if (q) params.set('q', q);
  if (supplier) params.set('supplier', supplier);
  const res = await fetch(`${BASE}?${params}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function createPart(data) {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function updatePart(id, data) {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function deletePart(id) {
  const res = await fetch(`${BASE}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(await res.text());
}

export async function importFile(file) {
  const body = new FormData();
  body.append('file', file);
  const res = await fetch('/api/import', { method: 'POST', body });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
