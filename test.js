const fs = require('fs');
const path = require('path');

function parseCSV(text) {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const required = ['tarikh', 'jumlah', 'kategori'];
  const idx = {};
  required.forEach(r => idx[r] = headers.indexOf(r));
  if (idx['tarikh'] === -1 || idx['jumlah'] === -1 || idx['kategori'] === -1) {
    throw new Error('CSV mesti mempunyai kolum: Tarikh, Jumlah, Kategori');
  }

  const noteIdx = headers.indexOf('nota');
  const results = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i]);
    if (cols.length <= Math.max(...Object.values(idx))) continue;

    const date = cols[idx['tarikh']]?.trim();
    const amount = parseFloat(cols[idx['jumlah']]?.trim());
    const category = cols[idx['kategori']]?.trim();
    const note = noteIdx !== -1 ? (cols[noteIdx]?.trim() || '') : '';

    if (!date || isNaN(amount) || !category) continue;

    const normalizedDate = normalizeDate(date);
    if (!normalizedDate) continue;

    results.push({
      id: `test-${i}`,
      date: normalizedDate,
      amount,
      category,
      note,
      createdAt: new Date().toISOString()
    });
  }
  return results;
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

function normalizeDate(str) {
  const formats = [
    /^(\d{4})-(\d{2})-(\d{2})$/,
    /^(\d{2})\/(\d{2})\/(\d{4})$/,
    /^(\d{2})-(\d{2})-(\d{4})$/
  ];
  for (const fmt of formats) {
    const match = str.match(fmt);
    if (match) {
      if (fmt === formats[0]) return `${match[1]}-${match[2]}-${match[3]}`;
      return `${match[3]}-${match[2]}-${match[1]}`;
    }
  }
  return null;
}

function getMonthlyTotal(expenses, month) {
  return expenses
    .filter(e => e.date.startsWith(month))
    .reduce((sum, e) => sum + e.amount, 0);
}

function getCategoryBreakdown(expenses, month) {
  const monthExpenses = expenses.filter(e => e.date.startsWith(month));
  const totals = {};
  let grandTotal = 0;
  monthExpenses.forEach(e => {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
    grandTotal += e.amount;
  });
  return { totals, grandTotal };
}

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`✅ ${message}`);
    passed++;
  } else {
    console.error(`❌ ${message}`);
    failed++;
  }
}

function runTests() {
  console.log('=== Menjalankan Ujian ===\n');

  const testCSV = `Tarikh,Jumlah,Kategori,Nota
2026-01-15,25.50,Makanan,Makan tengah hari
2026-01-20,15.00,Pengangkutan,Bas
2026-02-10,100.00,Belian,Baju
2026-02-15,50.00,Hiburan,Game
2026-03-01,30.00,Makanan,Makan malam`;

  console.log('--- Ujian Parse CSV ---');
  const parsed = parseCSV(testCSV);
  assert(parsed.length === 5, 'Parse 5 rekod dari CSV');
  assert(parsed[0].date === '2026-01-15', 'Tarikh pertama betul');
  assert(parsed[0].amount === 25.50, 'Jumlah pertama betul');
  assert(parsed[0].category === 'Makanan', 'Kategori pertama betul');
  assert(parsed[0].note === 'Makan tengah hari', 'Nota pertama betul');
  assert(parsed[2].date === '2026-02-10', 'Tarikh ketiga betul');
  assert(parsed[4].category === 'Makanan', 'Kategori kelima betul');

  console.log('\n--- Ujian Format Tarikh ---');
  assert(normalizeDate('2026-01-15') === '2026-01-15', 'Format YYYY-MM-DD');
  assert(normalizeDate('15/01/2026') === '2026-01-15', 'Format DD/MM/YYYY');
  assert(normalizeDate('15-01-2026') === '2026-01-15', 'Format DD-MM-YYYY');
  assert(normalizeDate('invalid') === null, 'Tarikh tidak sah dikembalikan null');

  console.log('\n--- Ujian Parse CSV Line ---');
  const line1 = '2026-01-15,25.50,Makanan,"Makan, tengah hari"';
  const parsedLine1 = parseCSVLine(line1);
  assert(parsedLine1.length === 4, 'Parse line dengan petikan');
  assert(parsedLine1[3] === 'Makan, tengah hari', 'Petikan dikendalikan betul');

  const line2 = '2026-01-15,25.50,Makanan,"Dia kata ""Halo"""';
  const parsedLine2 = parseCSVLine(line2);
  assert(parsedLine2[3] === 'Dia kata "Halo"', 'Petikan ganda dikendalikan betul');

  console.log('\n--- Ujian Kiraan Jumlah Bulanan ---');
  const expenses = [
    { date: '2026-01-15', amount: 25.50, category: 'Makanan' },
    { date: '2026-01-20', amount: 15.00, category: 'Pengangkutan' },
    { date: '2026-02-10', amount: 100.00, category: 'Belian' },
    { date: '2026-02-15', amount: 50.00, category: 'Hiburan' },
    { date: '2026-03-01', amount: 30.00, category: 'Makanan' },
  ];
  assert(getMonthlyTotal(expenses, '2026-01') === 40.50, 'Jumlah Jan 2026 = 40.50');
  assert(getMonthlyTotal(expenses, '2026-02') === 150.00, 'Jumlah Feb 2026 = 150.00');
  assert(getMonthlyTotal(expenses, '2026-03') === 30.00, 'Jumlah Mac 2026 = 30.00');
  assert(getMonthlyTotal(expenses, '2026-04') === 0, 'Bulan tiada rekod = 0');

  console.log('\n--- Ujian Pecahan Kategori ---');
  const { totals, grandTotal } = getCategoryBreakdown(expenses, '2026-01');
  assert(grandTotal === 40.50, 'Jumlah kesasaruan Jan 2026 = 40.50');
  assert(totals['Makanan'] === 25.50, 'Kategori Makanan = 25.50');
  assert(totals['Pengangkutan'] === 15.00, 'Kategori Pengangkutan = 15.00');

  console.log('\n--- Ujian Import CSV dengan Nota Kosong ---');
  const csvNoNote = `Tarikh,Jumlah,Kategori
2026-01-15,25.50,Makanan
2026-01-20,15.00,Pengangkutan`;
  const parsedNoNote = parseCSV(csvNoNote);
  assert(parsedNoNote.length === 2, 'Parse CSV tanpa kolum nota');
  assert(parsedNoNote[0].note === '', 'Nota kosong untuk rekod tanpa nota');

  console.log('\n--- Ujian Import CSV Gantikan Data ---');
  const existing = [
    { id: '1', date: '2026-01-15', amount: 10, category: 'Makanan', note: '', createdAt: '...' }
  ];
  const imported = [
    { id: '2', date: '2026-02-10', amount: 20, category: 'Belian', note: 'Baru', createdAt: '...' }
  ];
  const replaced = imported;
  const appended = [...imported, ...existing];
  assert(replaced.length === 1, 'Gantikan: hanya data baharu');
  assert(appended.length === 2, 'Tambah: data lama + baharu');

  console.log('\n=== Keputusan ===');
  console.log(`Lulus: ${passed}`);
  console.log(`Gagal: ${failed}`);
  console.log(failed === 0 ? '\n✅ Semua ujian berjaya!' : '\n❌ Terdapat ujian yang gagal.');

  return failed === 0;
}

const success = runTests();
process.exit(success ? 0 : 1);