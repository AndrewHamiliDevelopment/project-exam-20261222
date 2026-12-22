import { listAccounts, createAccount, deposit, transfer } from './api.js';

const state = { accounts: [], loading: true, error: '' };
const $ = (id) => document.getElementById(id);
const peso = (c) => '₱' + (c / 100).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const toCents = (x) => Math.round(Number(x) * 100);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function setMsg(id, text, ok) {
  const el = $(id);
  el.textContent = text;
  el.className = `msg ${ok ? 'ok' : 'err'}`;
}

async function refresh() {
  try { state.accounts = await listAccounts(); state.error = ''; }
  catch (e) { state.error = e.message; }
  state.loading = false;
  renderAll();
}

// ---- AccountsPanel
function renderAccounts() {
  const el = $('accounts-list');
  if (state.loading) { el.textContent = 'Loading…'; return; }
  if (state.error) { el.innerHTML = `<span class="err">${esc(state.error)}</span>`; return; }
  el.innerHTML = state.accounts.length
    ? '<ul>' + state.accounts.map((a) => `<li>#${a.id} ${esc(a.name)}: <b>${peso(a.balance_cents)}</b></li>`).join('') + '</ul>'
    : 'No accounts yet.';
}
function wireAccounts() {
  $('create-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('create-name').value.trim();
    if (!name) return setMsg('create-msg', 'Name is required', false);
    const btn = e.submitter; btn.disabled = true; setMsg('create-msg', 'Sending…', true);
    try {
      const a = await createAccount(name);
      $('create-name').value = '';
      setMsg('create-msg', `Created account #${a.id} (${a.name})`, true);
      await refresh();
    } catch (err) { setMsg('create-msg', err.message, false); }
    btn.disabled = false;
  });
}

// ---- Shared: idempotent form helper. One key per distinct set of values.
function idemForm(formId, msgId, fieldIds, run) {
  let key = null, sig = null;
  $(formId).addEventListener('submit', async (e) => {
    e.preventDefault();
    const vals = fieldIds.map((f) => $(f).value);
    const cents = toCents(vals[vals.length - 1]);
    if (!vals[vals.length - 1] || !(cents > 0)) return setMsg(msgId, 'Enter an amount greater than 0', false);
    if (vals.some((v) => !v)) return setMsg(msgId, 'Fill in all fields', false);
    const s = JSON.stringify(vals);
    if (s !== sig) { sig = s; key = crypto.randomUUID(); }
    const btn = e.submitter; btn.disabled = true; setMsg(msgId, 'Sending…', true);
    try {
      const msg = await run(vals, cents, key);
      key = null; sig = null; $(fieldIds[fieldIds.length - 1]).value = '';
      setMsg(msgId, msg, true);
      await refresh();
    } catch (err) { setMsg(msgId, err.message, false); } // key kept for retry
    btn.disabled = false;
  });
}

// ---- DepositForm / TransferForm
function renderSelects() {
  const opts = state.accounts.map((a) => `<option value="${a.id}">#${a.id} ${esc(a.name)} (${peso(a.balance_cents)})</option>`).join('');
  for (const id of ['dep-account', 'tr-from', 'tr-to']) {
    const sel = $(id), cur = sel.value;
    sel.innerHTML = opts;
    if (cur) sel.value = cur;
  }
}
function wireDeposit() {
  idemForm('deposit-form', 'deposit-msg', ['dep-account', 'dep-amount'], async ([id], cents, key) => {
    await deposit(id, cents, key);
    return `Deposited ${peso(cents)}`;
  });
}
function wireTransfer() {
  idemForm('transfer-form', 'transfer-msg', ['tr-from', 'tr-to', 'tr-amount'], async ([from, to], cents, key) => {
    if (from === to) throw new Error('Choose two different accounts');
    await transfer(from, to, cents, key);
    return `Transferred ${peso(cents)}`;
  });
}

function renderAll() { renderAccounts(); renderSelects(); }

wireAccounts(); wireDeposit(); wireTransfer();
renderAll();
refresh();
