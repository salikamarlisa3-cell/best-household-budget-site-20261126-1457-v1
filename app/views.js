// SPDX-License-Identifier: MIT
// KasRumah views: pure rendering helpers plus hand-drawn SVG charts.
// No chart library is used; every bar, slice and line below is built
// from the household numbers themselves.

import { CATEGORIES, categoryById } from './data.js';

export function rupiah(n) {
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(Math.round(n));
  return sign + 'Rp' + abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

export function totals(tx) {
  let income = 0;
  let expense = 0;
  for (const t of tx) {
    if (t.kind === 'income') income += t.amount; else expense += t.amount;
  }
  return { income, expense, balance: income - expense };
}

export function byCategory(tx, kind) {
  const map = new Map();
  for (const t of tx) {
    if (t.kind !== kind) continue;
    map.set(t.category, (map.get(t.category) || 0) + t.amount);
  }
  return [...map.entries()]
    .map(([id, amount]) => ({ cat: categoryById(id), amount }))
    .sort((a, b) => b.amount - a.amount);
}

// Horizontal bar chart as inline SVG, scaled to the largest value.
export function barChart(rows, colour) {
  if (!rows.length) return '<p class="empty">Belum ada data untuk digambar.</p>';
  const max = Math.max(...rows.map((r) => r.amount), 1);
  const rowH = 34;
  const height = rows.length * rowH + 8;
  const parts = [`<svg class="chart" viewBox="0 0 640 ${height}" role="img" aria-label="Grafik batang per kategori">`];
  rows.forEach((r, i) => {
    const y = i * rowH + 6;
    const w = Math.max(4, Math.round((r.amount / max) * 360));
    parts.push(`<text x="0" y="${y + 15}" class="chart-label">${esc(r.cat.label)}</text>`);
    parts.push(`<rect x="190" y="${y}" width="${w}" height="20" rx="5" fill="${colour}"></rect>`);
    parts.push(`<text x="${198 + w}" y="${y + 15}" class="chart-value">${rupiah(r.amount)}</text>`);
  });
  parts.push('</svg>');
  return parts.join('');
}

// Donut chart as SVG arcs: one slice per expense category.
const SLICE_COLOURS = ['#0b5d4a', '#e9a426', '#2e7fb8', '#d64541', '#7a5aa6', '#3d9970', '#c96a1e', '#5b6b62'];

export function donutChart(rows) {
  const total = rows.reduce((s, r) => s + r.amount, 0);
  if (!total) return '<p class="empty">Belum ada pengeluaran bulan ini.</p>';
  const cx = 110; const cy = 110; const r = 88; const inner = 54;
  let angle = -90;
  const parts = [`<svg class="donut" viewBox="0 0 220 220" role="img" aria-label="Grafik donat pengeluaran">`];
  rows.forEach((row, i) => {
    const sweep = (row.amount / total) * 360;
    const a0 = (angle * Math.PI) / 180;
    const a1 = ((angle + sweep) * Math.PI) / 180;
    const large = sweep > 180 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0); const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1); const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1); const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0); const yi0 = cy + inner * Math.sin(a0);
    if (sweep >= 359.9) {
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${(r + inner) / 2}" fill="none" stroke="${SLICE_COLOURS[i % 8]}" stroke-width="${r - inner}"></circle>`);
    } else {
      parts.push(`<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${SLICE_COLOURS[i % 8]}"></path>`);
    }
    angle += sweep;
  });
  parts.push(`<text x="${cx}" y="${cy - 4}" class="donut-total">${rupiah(total)}</text>`);
  parts.push(`<text x="${cx}" y="${cy + 16}" class="donut-sub">total keluar</text>`);
  parts.push('</svg>');
  const legend = rows.map((row, i) =>
    `<li><span class="dot" style="background:${SLICE_COLOURS[i % 8]}"></span>${esc(row.cat.label)} — ${rupiah(row.amount)} (${Math.round((row.amount / total) * 100)}%)</li>`).join('');
  return `<div class="donut-wrap">${parts.join('')}<ul class="legend">${legend}</ul></div>`;
}

export function budgetRows(tx, limits) {
  return CATEGORIES.filter((c) => c.kind === 'expense').map((cat) => {
    const spent = tx.filter((t) => t.kind === 'expense' && t.category === cat.id)
      .reduce((s, t) => s + t.amount, 0);
    const limit = limits[cat.id] ?? cat.limit;
    const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    return { cat, spent, limit, pct, over: limit > 0 && spent > limit };
  });
}

export function goalCard(goal) {
  const pct = goal.target > 0 ? Math.min(100, Math.round((goal.saved / goal.target) * 100)) : 0;
  const left = Math.max(0, goal.target - goal.saved);
  return `<article class="goal-card">
    <h3>${esc(goal.name)}</h3>
    <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
    <p class="goal-nums">${rupiah(goal.saved)} dari ${rupiah(goal.target)} · <strong>${pct}%</strong></p>
    <p class="muted">Sisa ${rupiah(left)} lagi. Nabung Rp250.000/bulan sampai dalam ${left > 0 ? Math.ceil(left / 250000) : 0} bulan.</p>
    <form class="goal-add" data-goal-form="${goal.id}">
      <label>Tambah tabungan <input name="amount" type="number" min="1000" step="1000" placeholder="100000" required></label>
      <button type="submit">Tambah</button>
    </form>
  </article>`;
}

export function txRow(t) {
  const cat = categoryById(t.category);
  const sign = t.kind === 'income' ? '+' : '-';
  const cls = t.kind === 'income' ? 'in' : 'out';
  return `<tr>
    <td>${esc(t.date)}</td>
    <td>${cat.icon} ${esc(cat.label)}</td>
    <td>${esc(t.note)}</td>
    <td class="num ${cls}">${sign} ${rupiah(t.amount)}</td>
    <td class="actions">
      <button type="button" data-edit="${t.id}">Ubah</button>
      <button type="button" data-delete="${t.id}" class="danger">Hapus</button>
    </td>
  </tr>`;
}

export function categoryOptions(kind, selected) {
  return CATEGORIES.filter((c) => c.kind === kind)
    .map((c) => `<option value="${c.id}" ${c.id === selected ? 'selected' : ''}>${c.icon} ${esc(c.label)}</option>`)
    .join('');
}
