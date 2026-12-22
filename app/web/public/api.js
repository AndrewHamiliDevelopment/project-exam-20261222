// Pure fetch helpers (no DOM). Becomes lib/api.ts in Next.js.
async function request(path, { method = 'GET', body, key } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (key) headers['Idempotency-Key'] = key;
  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch (_) { /* no body */ }
  if (!res.ok) {
    const err = new Error((data && (data.message || data.error)) || res.statusText || `HTTP ${res.status}`);
    err.code = data && data.error;
    err.status = res.status;
    throw err;
  }
  return data;
}

export const listAccounts = () => request('/accounts');
export const createAccount = (name) => request('/accounts', { method: 'POST', body: { name } });
export const getAccount = (id) => request(`/accounts/${encodeURIComponent(id)}`);
export const deposit = (id, amountCents, idempotencyKey) =>
  request(`/accounts/${encodeURIComponent(id)}/deposits`, {
    method: 'POST', body: { amount_cents: amountCents }, key: idempotencyKey,
  });
export const transfer = (fromId, toId, amountCents, idempotencyKey) =>
  request('/transfers', {
    method: 'POST',
    body: { from_account_id: Number(fromId), to_account_id: Number(toId), amount_cents: amountCents },
    key: idempotencyKey,
  });
