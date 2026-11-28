// SPDX-License-Identifier: MIT
// KasRumah seed data and category definitions.
// All figures are realistic Indonesian household amounts in Rupiah (IDR)
// for November 2026. This file holds data only; storage and maths live
// in main.js, rendering lives in views.js.

export const CATEGORIES = [
  { id: 'gaji', label: 'Gaji & Upah', kind: 'income', icon: '💼', limit: 0 },
  { id: 'usaha', label: 'Usaha Sampingan', kind: 'income', icon: '🧺', limit: 0 },
  { id: 'lain-masuk', label: 'Pemasukan Lain', kind: 'income', icon: '✉️', limit: 0 },
  { id: 'makanan', label: 'Makanan & Dapur', kind: 'expense', icon: '🍚', limit: 2500000 },
  { id: 'transport', label: 'Transportasi', kind: 'expense', icon: '🛵', limit: 800000 },
  { id: 'tempat', label: 'Tempat Tinggal & Tagihan', kind: 'expense', icon: '🏠', limit: 1800000 },
  { id: 'sekolah', label: 'Sekolah Anak', kind: 'expense', icon: '🎒', limit: 900000 },
  { id: 'kesehatan', label: 'Kesehatan', kind: 'expense', icon: '🩺', limit: 600000 },
  { id: 'hiburan', label: 'Hiburan & Jajan', kind: 'expense', icon: '🎬', limit: 500000 },
  { id: 'belanja', label: 'Belanja Rumah', kind: 'expense', icon: '🧴', limit: 700000 },
  { id: 'lain-keluar', label: 'Pengeluaran Lain', kind: 'expense', icon: '📦', limit: 400000 },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

// Seed transactions for November 2026: two incomes and a spread of
// everyday spending. Hiburan deliberately sits over its limit so the
// over-budget warning is visible on first load, exactly as a real
// family would see it mid-month.
export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', kind: 'income', category: 'gaji', note: 'Gaji bulanan — kantor', amount: 6500000 },
  { id: 't02', date: '2026-11-03', kind: 'income', category: 'usaha', note: 'Jualan kue titip warung', amount: 850000 },
  { id: 't03', date: '2026-11-14', kind: 'income', category: 'usaha', note: 'Order katering rumahan', amount: 600000 },
  { id: 't04', date: '2026-11-01', kind: 'expense', category: 'tempat', note: 'Kontrakan bulan November', amount: 1200000 },
  { id: 't05', date: '2026-11-02', kind: 'expense', category: 'tempat', note: 'Listrik token 200 ribu + air', amount: 285000 },
  { id: 't06', date: '2026-11-02', kind: 'expense', category: 'makanan', note: 'Belanja pasar minggu pertama', amount: 620000 },
  { id: 't07', date: '2026-11-05', kind: 'expense', category: 'sekolah', note: 'SPP + uang buku anak', amount: 750000 },
  { id: 't08', date: '2026-11-06', kind: 'expense', category: 'transport', note: 'Bensin motor sebulan (parsial)', amount: 300000 },
  { id: 't09', date: '2026-11-08', kind: 'expense', category: 'makanan', note: 'Beras 10 kg + minyak + telur', amount: 485000 },
  { id: 't10', date: '2026-11-09', kind: 'expense', category: 'belanja', note: 'Sabun, deterjen, gas LPG 3 kg', amount: 214000 },
  { id: 't11', date: '2026-11-11', kind: 'expense', category: 'hiburan', note: 'Nonton + jajan keluarga', amount: 320000 },
  { id: 't12', date: '2026-11-12', kind: 'expense', category: 'transport', note: 'Servis motor + ganti oli', amount: 275000 },
  { id: 't13', date: '2026-11-15', kind: 'expense', category: 'makanan', note: 'Belanja pasar minggu ketiga', amount: 595000 },
  { id: 't14', date: '2026-11-16', kind: 'expense', category: 'kesehatan', note: 'Obat + vitamin anak', amount: 168000 },
  { id: 't15', date: '2026-11-18', kind: 'expense', category: 'hiburan', note: 'Langganan streaming + kopi jajan', amount: 289000 },
  { id: 't16', date: '2026-11-20', kind: 'expense', category: 'makanan', note: 'Sayur, ayam, bumbu dapur', amount: 410000 },
  { id: 't17', date: '2026-11-21', kind: 'expense', category: 'belanja', note: 'Peralatan dapur rusak, ganti', amount: 156000 },
  { id: 't18', date: '2026-11-22', kind: 'expense', category: 'lain-keluar', note: 'Iuran RT + arisan', amount: 150000 },
];

export const SEED_GOALS = [
  { id: 'g1', name: 'Dana darurat keluarga', target: 10000000, saved: 3750000 },
  { id: 'g2', name: 'Liburan ke Yogyakarta', target: 4000000, saved: 1600000 },
  { id: 'g3', name: 'Laptop untuk anak sekolah', target: 5500000, saved: 900000 },
];

export const MONTH_LABEL = 'November 2026';
export const STORAGE_KEY = 'kasrumah-v1';
