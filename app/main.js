// SPDX-License-Identifier: MIT
// KasRumah application logic: state in localStorage, hash routing,
// add / edit / delete transactions, category limits with warnings,
// savings goals, and a monthly report. Everything runs offline from
// the files in this folder; nothing is fetched from the network.

import { CATEGORIES, SEED_GOALS, SEED_TRANSACTIONS, STORAGE_KEY, MONTH_LABEL } from './data.js';
import { barChart, budgetRows, byCategory, categoryOptions, donutChart, esc, goalCard, rupiah, totals, txRow } from './views.js';

const root = document.getElementById('app');

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.transactions) && Array.isArray(parsed.goals)) return parsed;
    }
  } catch { /* corrupted storage falls back to the seed below */ }
  const limits = {};
  for (const c of CATEGORIES) if (c.kind === 'expense') limits[c.id] = c.limit;
  return {
    transactions: [...SEED_TRANSACTIONS],
    goals: SEED_GOALS.map((g) => ({ ...g })),
    limits,
  };
}

let state = loadState();
let editingId = null;
let txFilter = 'all';

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function uid() {
  return 't' + Date.now().toString(36) + Math.floor(Math.random() * 999).toString();
}

function nav(active) {
  const links = [
    ['#/', 'Ringkasan'], ['#/transaksi', 'Transaksi'],
    ['#/anggaran', 'Anggaran'], ['#/tabungan', 'Tabungan'], ['#/laporan', 'Laporan'],
  ];
  return `<nav class="tabs" aria-label="Bagian situs">${links.map(([href, label]) =>
    `<a href="${href}" class="${href === active ? 'active' : ''}">${label}</a>`).join('')}</nav>`;
}

function warnings() {
  return budgetRows(state.transactions, state.limits).filter((r) => r.over);
}

function warningBanner() {
  const over = warnings();
  if (!over.length) return '';
  const items = over.map((r) => `${esc(r.cat.label)} lewat ${rupiah(r.spent - r.limit)} dari batas ${rupiah(r.limit)}`).join('; ');
  return `<div class="alert" role="alert">⚠️ Peringatan anggaran: ${items}. Kurangi belanja kategori itu atau naikkan batasnya di halaman Anggaran.</div>`;
}

function viewHome() {
  const t = totals(state.transactions);
  const pctSpent = t.income > 0 ? Math.round((t.expense / t.income) * 100) : 0;
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  return `${nav('#/')}
  <section class="hero">
    <p class="hero-kicker">Anggaran keluarga · ${MONTH_LABEL}</p>
    <h2>Sisa uang bulan ini: ${rupiah(t.balance)}</h2>
    <p>Dari pemasukan ${rupiah(t.income)}, sudah keluar ${rupiah(t.expense)} (${pctSpent}%). Semua angka di halaman ini dihitung langsung dari transaksi kamu.</p>
  </section>
  ${warningBanner()}
  <section class="cards">
    <article class="stat"><span>Pemasukan</span><strong class="in">${rupiah(t.income)}</strong></article>
    <article class="stat"><span>Pengeluaran</span><strong class="out">${rupiah(t.expense)}</strong></article>
    <article class="stat"><span>Sisa / Saldo</span><strong>${rupiah(t.balance)}</strong></article>
    <article class="stat"><span>Jumlah transaksi</span><strong>${state.transactions.length}</strong></article>
  </section>
  <section class="panel"><h3>Pengeluaran per kategori</h3>${barChart(byCategory(state.transactions, 'expense'), '#0b5d4a')}</section>
  <section class="panel"><h3>Transaksi terbaru</h3>
    <table class="tx"><thead><tr><th>Tanggal</th><th>Kategori</th><th>Catatan</th><th class="num">Jumlah</th><th></th></tr></thead>
    <tbody>${recent.map(txRow).join('')}</tbody></table>
    <p><a class="btnlink" href="#/transaksi">Lihat semua & tambah transaksi</a></p>
  </section>`;
}

function viewTransactions() {
  const all = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date));
  const sorted = txFilter === 'all' ? all : all.filter((t) => t.kind === txFilter || t.category === txFilter);
  const filteredNet = sorted.reduce((s, t) => s + (t.kind === 'income' ? t.amount : -t.amount), 0);
  const editing = editingId ? state.transactions.find((t) => t.id === editingId) : null;
  return `${nav('#/transaksi')}
  <h2>Transaksi ${MONTH_LABEL}</h2>
  ${warningBanner()}
  <section class="panel">
    <h3>${editing ? 'Ubah transaksi' : 'Tambah transaksi baru'}</h3>
    <form id="tx-form" class="tx-form">
      <label>Jenis
        <select name="kind" id="f-kind">
          <option value="expense" ${editing?.kind === 'expense' ? 'selected' : ''}>Pengeluaran</option>
          <option value="income" ${editing?.kind === 'income' ? 'selected' : ''}>Pemasukan</option>
        </select></label>
      <label>Kategori <select name="category" id="f-category">${categoryOptions(editing?.kind || 'expense', editing?.category)}</select></label>
      <label>Tanggal <input name="date" type="date" required value="${editing?.date || '2026-11-23'}"></label>
      <label>Jumlah (Rp) <input name="amount" type="number" min="1" step="any" required value="${editing?.amount || ''}" placeholder="50000"></label>
      <label class="wide">Catatan <input name="note" type="text" required maxlength="80" value="${editing ? esc(editing.note) : ''}" placeholder="cth. Belanja pasar"></label>
      <button type="submit">${editing ? 'Simpan perubahan' : 'Tambah transaksi'}</button>
      ${editing ? '<button type="button" id="cancel-edit">Batal ubah</button>' : ''}
    </form>
    <p class="muted" id="form-msg" aria-live="polite"></p>
  </section>
  <section class="panel">
    <form class="filter-row" id="filter-form">
      <label>Tampilkan
        <select name="filter" id="f-filter">
          <option value="all" ${txFilter === 'all' ? 'selected' : ''}>Semua transaksi</option>
          <option value="income" ${txFilter === 'income' ? 'selected' : ''}>Pemasukan saja</option>
          <option value="expense" ${txFilter === 'expense' ? 'selected' : ''}>Pengeluaran saja</option>
          ${CATEGORIES.map((c) => `<option value="${c.id}" ${txFilter === c.id ? 'selected' : ''}>${c.icon} ${esc(c.label)}</option>`).join('')}
        </select></label>
      <p class="muted" id="filter-summary">Menampilkan ${sorted.length} dari ${all.length} transaksi · bersih ${rupiah(filteredNet)}</p>
    </form>
    <table class="tx"><thead><tr><th>Tanggal</th><th>Kategori</th><th>Catatan</th><th class="num">Jumlah</th><th>Aksi</th></tr></thead>
    <tbody>${sorted.length ? sorted.map(txRow).join('') : '<tr><td colspan="5" class="muted">Tidak ada transaksi yang cocok dengan saringan ini.</td></tr>'}</tbody></table>
  </section>`;
}

function viewBudget() {
  const rows = budgetRows(state.transactions, state.limits);
  return `${nav('#/anggaran')}
  <h2>Anggaran per kategori</h2>
  <p class="muted">Batas bulanan tiap kategori. Bar berubah merah dan peringatan muncul bila pengeluaran melewati batas. Ubah batas lalu tekan Simpan — angka ringkasan langsung ikut berubah.</p>
  ${warningBanner()}
  <section class="budget-list">
  ${rows.map((r) => `<article class="budget-row ${r.over ? 'over' : ''}">
      <header><strong>${r.cat.icon} ${esc(r.cat.label)}</strong><span>${rupiah(r.spent)} / ${rupiah(r.limit)} · ${r.pct}%</span></header>
      <div class="bar-track"><div class="bar-fill ${r.over ? 'over-fill' : ''}" style="width:${Math.min(100, r.pct)}%"></div></div>
      ${r.over ? `<p class="over-text">⚠️ Lewat batas ${rupiah(r.spent - r.limit)}.</p>` : `<p class="muted">Sisa ruang ${rupiah(r.limit - r.spent)}.</p>`}
      <form class="limit-form" data-limit-form="${r.cat.id}">
        <label>Batas baru (Rp) <input name="limit" type="number" min="0" step="10000" value="${r.limit}"></label>
        <button type="submit">Simpan batas</button>
      </form>
    </article>`).join('')}
  </section>`;
}

function viewGoals() {
  return `${nav('#/tabungan')}
  <h2>Target tabungan</h2>
  <p class="muted">Tiga tujuan keluarga saat ini. Tambahkan setoran kapan saja — kemajuannya tersimpan di perangkat ini.</p>
  <section class="goals">${state.goals.map(goalCard).join('')}</section>
  <section class="panel"><h3>Buat target baru</h3>
    <form id="goal-form" class="tx-form">
      <label class="wide">Nama target <input name="name" required maxlength="60" placeholder="cth. Servis besar motor"></label>
      <label>Target (Rp) <input name="target" type="number" min="10000" step="10000" required placeholder="2000000"></label>
      <button type="submit">Buat target</button>
    </form>
  </section>`;
}

function viewReport() {
  const t = totals(state.transactions);
  const exp = byCategory(state.transactions, 'expense');
  const inc = byCategory(state.transactions, 'income');
  const biggest = exp[0];
  const savingRate = t.income > 0 ? Math.round((t.balance / t.income) * 100) : 0;
  const lastDay = state.transactions.reduce((m, x) => Math.max(m, Number(x.date.slice(8, 10)) || 1), 1);
  const dailyAvg = Math.round(t.expense / lastDay);
  return `${nav('#/laporan')}
  <h2>Laporan bulanan — ${MONTH_LABEL}</h2>
  <section class="cards">
    <article class="stat"><span>Rasio tabungan</span><strong>${savingRate}%</strong><small>dari pemasukan masih tersisa</small></article>
    <article class="stat"><span>Rata-rata keluar / hari</span><strong>${rupiah(dailyAvg)}</strong><small>dihitung 1–${lastDay} November, dari tanggal transaksi terakhir</small></article>
    <article class="stat"><span>Kategori terbesar</span><strong>${biggest ? esc(biggest.cat.label) : '-'}</strong><small>${biggest ? rupiah(biggest.amount) : ''}</small></article>
  </section>
  <section class="panel"><h3>Ke mana uang pergi</h3>${donutChart(exp)}</section>
  <section class="panel"><h3>Pemasukan per sumber</h3>${barChart(inc, '#2e7fb8')}</section>
  <section class="panel"><h3>Kesimpulan bulan ini</h3>
    <p>Keluarga menerima ${rupiah(t.income)} dan membelanjakan ${rupiah(t.expense)}, menyisakan ${rupiah(t.balance)}.
    ${warnings().length ? `Ada ${warnings().length} kategori yang melewati batasnya — lihat halaman Anggaran untuk rincian dan perbaikannya.` : 'Semua kategori masih di dalam batasnya bulan ini.'}
    Pengeluaran terbesar adalah ${biggest ? esc(biggest.cat.label) : '-'} sebesar ${biggest ? rupiah(biggest.amount) : '-'}.
    Bila sisa bulan ini dipindahkan ke dana darurat, target itu naik menjadi ${rupiah((state.goals[0]?.saved || 0) + Math.max(0, t.balance))}.</p>
  </section>`;
}

function render() {
  const hash = location.hash || '#/';
  if (hash.startsWith('#/transaksi')) root.innerHTML = viewTransactions();
  else if (hash.startsWith('#/anggaran')) root.innerHTML = viewBudget();
  else if (hash.startsWith('#/tabungan')) root.innerHTML = viewGoals();
  else if (hash.startsWith('#/laporan')) root.innerHTML = viewReport();
  else root.innerHTML = viewHome();
  wire();
}

function wire() {
  const filterSel = document.getElementById('f-filter');
  if (filterSel) filterSel.addEventListener('change', () => { txFilter = filterSel.value; render(); });
  const form = document.getElementById('tx-form');
  if (form) {
    const kindSel = document.getElementById('f-kind');
    const catSel = document.getElementById('f-category');
    kindSel.addEventListener('change', () => { catSel.innerHTML = categoryOptions(kindSel.value); });
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fd = new FormData(form);
      const amount = Number(fd.get('amount'));
      const note = String(fd.get('note') || '').trim();
      if (!amount || amount <= 0 || !note) {
        document.getElementById('form-msg').textContent = 'Isi jumlah di atas nol dan catatan dulu ya.';
        return;
      }
      const entry = {
        id: editingId || uid(),
        date: String(fd.get('date')),
        kind: String(fd.get('kind')),
        category: String(fd.get('category')),
        note, amount,
      };
      if (editingId) state.transactions = state.transactions.map((t) => (t.id === editingId ? entry : t));
      else state.transactions.push(entry);
      editingId = null;
      saveState();
      render();
    });
    const cancel = document.getElementById('cancel-edit');
    if (cancel) cancel.addEventListener('click', () => { editingId = null; render(); });
  }
  root.querySelectorAll('[data-delete]').forEach((btn) => btn.addEventListener('click', () => {
    state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.delete);
    if (editingId === btn.dataset.delete) editingId = null;
    saveState(); render();
  }));
  root.querySelectorAll('[data-edit]').forEach((btn) => btn.addEventListener('click', () => {
    editingId = btn.dataset.edit;
    if (!(location.hash || '').startsWith('#/transaksi')) location.hash = '#/transaksi'; else render();
  }));
  root.querySelectorAll('[data-limit-form]').forEach((f) => f.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const val = Number(new FormData(f).get('limit'));
    if (Number.isFinite(val) && val >= 0) { state.limits[f.dataset.limitForm] = val; saveState(); render(); }
  }));
  root.querySelectorAll('[data-goal-form]').forEach((f) => f.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const val = Number(new FormData(f).get('amount'));
    const goal = state.goals.find((g) => g.id === f.dataset.goalForm);
    if (goal && val > 0) { goal.saved = Math.min(goal.target, goal.saved + val); saveState(); render(); }
  }));
  const goalForm = document.getElementById('goal-form');
  if (goalForm) goalForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(goalForm);
    const name = String(fd.get('name') || '').trim();
    const target = Number(fd.get('target'));
    if (name && target > 0) {
      state.goals.push({ id: uid(), name, target, saved: 0 });
      saveState(); render();
    }
  });
  const reset = document.getElementById('reset-data');
  if (reset) reset.addEventListener('click', () => { localStorage.removeItem(STORAGE_KEY); state = loadState(); editingId = null; render(); });
}

window.addEventListener('hashchange', render);
render();
