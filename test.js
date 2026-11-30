'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('./expense-core.js');

function memoryStorage(initial = null, { failWrites = false } = {}) {
  let value = initial;
  let writesFail = failWrites;
  return {
    getItem() { return value; },
    setItem(_key, next) {
      if (writesFail) throw new Error('quota exceeded');
      value = next;
    },
    value() { return value; },
    failWrites(next) { writesFail = next; }
  };
}

function fixedFactory() {
  let id = 0;
  return () => `test-${++id}`;
}

function record(overrides = {}) {
  return {
    id: 'r1', date: '2026-11-05', amountCents: 1250,
    category: 'Makanan', note: 'Makan tengah hari', createdAt: '2026-11-05T08:00:00.000Z',
    ...overrides
  };
}

test('wang ditukar kepada sen bulat dan format RM dua perpuluhan', () => {
  assert.equal(core.parseAmountToCents('0.10'), 10);
  assert.equal(core.parseAmountToCents('12.5'), 1250);
  assert.equal(core.parseAmountToCents('2500'), 250000);
  assert.equal(core.formatCents(1250), 'RM 12.50');
  assert.equal(core.formatCents(10), 'RM 0.10');
  for (const invalid of ['', '0', '0.00', '-1', 'NaN', 'Infinity', '1.234', '1e2', '.50', 'RM 2']) {
    assert.throws(() => core.parseAmountToCents(invalid), undefined, `input ditolak: ${invalid}`);
  }
});

test('tarikh disahkan sebagai tarikh kalendar dan lalai mengikut waktu tempatan', () => {
  assert.equal(core.isValidDate('2024-02-29'), true);
  assert.equal(core.isValidDate('2026-02-29'), false);
  assert.equal(core.isValidDate('2026-13-01'), false);
  assert.equal(core.isValidDate('01/11/2026'), false);
  assert.equal(core.normalizeDate('30/11/2026'), '2026-11-30');
  assert.equal(core.normalizeDate('31/11/2026'), null);
  assert.equal(core.normalizeDate('31-12-2026'), '2026-12-31');
  assert.equal(core.localDateString(new Date(2026, 10, 30, 23, 55)), '2026-11-30');
});

test('simpan rekod baharu, ubah rekod dan padam rekod melalui store app', () => {
  const storage = memoryStorage();
  const store = new core.ExpenseStore(storage, { idFactory: fixedFactory(), now: () => new Date('2026-11-30T12:00:00.000Z') });
  store.load();
  const added = store.add({ date: '2026-11-30', amount: '12.34', category: 'Makanan', note: 'Teh' });
  assert.equal(added.amountCents, 1234);
  assert.equal(store.getAll().length, 1);
  store.update(added.id, { date: '2026-11-29', amountCents: 2000, category: 'Belian', note: 'Buku' });
  assert.deepEqual(store.getAll()[0], { ...added, date: '2026-11-29', amountCents: 2000, category: 'Belian', note: 'Buku' });
  store.delete(added.id);
  assert.deepEqual(store.getAll(), []);
  assert.deepEqual(JSON.parse(storage.value()), { schemaVersion: 2, expenses: [] });
});

test('validation rekod menolak jumlah, tarikh, kategori dan nota tidak sah', () => {
  assert.throws(() => core.validateRecordInput({ date: '2026-02-30', amount: '10', category: 'Makanan' }));
  assert.throws(() => core.validateRecordInput({ date: '2026-02-28', amount: '0', category: 'Makanan' }));
  assert.throws(() => core.validateRecordInput({ date: '2026-02-28', amount: '10', category: ' ' }));
  assert.throws(() => core.validateRecordInput({ date: '2026-02-28', amount: '10', category: 'Makanan', note: 'x'.repeat(101) }));
});

test('jumlah bulan dan pecahan kategori menjumlahkan sen yang sama', () => {
  const expenses = [
    record({ date: '2026-11-01', amountCents: 101, category: 'Makanan' }),
    record({ id: 'r2', date: '2026-11-02', amountCents: 202, category: 'Makanan' }),
    record({ id: 'r3', date: '2026-11-03', amountCents: 300, category: 'Belian' }),
    record({ id: 'r4', date: '2026-10-31', amountCents: 900, category: 'Belian' })
  ];
  assert.equal(core.monthlyTotal(expenses, '2026-11'), 603);
  assert.equal(core.sumCents(expenses), 1503);
  assert.deepEqual(core.categoryBreakdown(expenses, '2026-11'), [
    { category: 'Belian', amountCents: 300 },
    { category: 'Makanan', amountCents: 303 }
  ].sort((a, b) => b.amountCents - a.amountCents || a.category.localeCompare(b.category, 'ms')));
  assert.equal(core.categoryBreakdown(expenses, '2026-11').reduce((sum, item) => sum + item.amountCents, 0), 603);
});

test('carian sepadan dengan nota dan kategori tanpa mempengaruhi data lain', () => {
  const expenses = [
    record({ id: 'a', note: 'Kopi pagi' }),
    record({ id: 'b', category: 'Pengangkutan', note: 'Bas' })
  ];
  assert.deepEqual(core.filterRecords(expenses, { query: 'KOPI' }).map(item => item.id), ['a']);
  assert.deepEqual(core.filterRecords(expenses, { query: 'angkutan' }).map(item => item.id), ['b']);
  assert.deepEqual(core.filterRecords(expenses, { query: 'food', categoryLabels: { Makanan: 'Food' } }).map(item => item.id), ['a']);
  assert.deepEqual(core.filterRecords(expenses, { month: '2026-10' }), []);
});

test('migrasi data lama menukar RM perpuluhan ke sen tanpa menukar jumlah', () => {
  const storage = memoryStorage(JSON.stringify([
    { id: 'old-1', date: '2026-11-05', amount: 12.5, category: 'Makanan', note: 'Lama', createdAt: '2026-11-05T08:00:00Z' }
  ]));
  const store = new core.ExpenseStore(storage, { idFactory: fixedFactory() });
  const loaded = store.load();
  assert.equal(loaded.records[0].amountCents, 1250);
  assert.equal(JSON.parse(storage.value()).schemaVersion, core.SCHEMA_VERSION);
  assert.equal(JSON.parse(storage.value()).expenses[0].amountCents, 1250);
});

test('data simpanan rosak tidak ditulis ganti dan boleh dipulihkan melalui sandaran', () => {
  const broken = '{bukan json';
  const storage = memoryStorage(broken);
  const store = new core.ExpenseStore(storage, { idFactory: fixedFactory() });
  assert.throws(() => store.load(), error => error.code === 'CORRUPT_STORAGE');
  assert.equal(storage.value(), broken);
  assert.throws(() => store.add({ date: '2026-11-01', amount: '1', category: 'Makanan' }), error => error.code === 'RECOVERY_REQUIRED');
  store.replace([record()], { allowRecovery: true });
  assert.equal(JSON.parse(storage.value()).expenses[0].amountCents, 1250);
  assert.equal(store.recoveryRequired, false);
});

test('ruang simpanan penuh membatalkan perubahan tanpa mengubah state', () => {
  const storage = memoryStorage(null, { failWrites: true });
  const store = new core.ExpenseStore(storage, { idFactory: fixedFactory() });
  store.load();
  assert.throws(() => store.add({ date: '2026-11-01', amount: '1.00', category: 'Makanan' }), error => error.code === 'STORAGE_WRITE');
  assert.deepEqual(store.getAll(), []);
  assert.equal(storage.value(), null);
});

test('import gantian gagal secara atomik dan simpanan yang tidak boleh dibaca dikunci', () => {
  const storage = memoryStorage();
  const store = new core.ExpenseStore(storage, { idFactory: fixedFactory() });
  store.load();
  const original = store.add({ date: '2026-11-01', amount: '10.00', category: 'Makanan' });
  storage.failWrites(true);
  assert.throws(() => store.replace([record({ id: 'replacement', amountCents: 9900 })]), error => error.code === 'STORAGE_WRITE');
  assert.deepEqual(store.getAll(), [original]);
  storage.failWrites(false);
  store.replace([record({ id: 'replacement', amountCents: 9900 })]);
  assert.deepEqual(store.getAll().map(item => item.amountCents), [9900]);

  const unreadable = new core.ExpenseStore({ getItem() { throw new Error('blocked'); }, setItem() {} });
  assert.throws(() => unreadable.load(), error => error.code === 'STORAGE_READ');
  assert.throws(() => unreadable.add({ date: '2026-11-01', amount: '1', category: 'Makanan' }), error => error.code === 'RECOVERY_REQUIRED');
});

test('parser CSV menyokong BOM, CRLF, huruf besar, koma, petikan dan baris baharu dalam nota', () => {
  const csv = '\uFEFFtArIkH,Jumlah,KATEGORI,Nota,ID\r\n2026-11-01,12.30,Makanan,"Kopi, \"\"O\'Clock\"\"\r\npagi",old-id\r\n';
  const parsed = core.parseCSV(csv, { idFactory: fixedFactory(), now: () => new Date('2026-11-30T00:00:00Z') });
  assert.equal(parsed.totalRows, 1);
  assert.equal(parsed.records.length, 1);
  assert.equal(parsed.records[0].amountCents, 1230);
  assert.equal(parsed.records[0].note, 'Kopi, "O\'Clock"\r\npagi');
  assert.equal(parsed.records[0].id, 'test-1');
});

test('import CSV mengira baris ditolak dan sebabnya tanpa menggugurkan import sah', () => {
  const parsed = core.parseCSV('Tarikh,Jumlah,Kategori,Nota\n2026-11-01,5,Makanan,ok\n2026-02-30,3,Makanan,tarikh\n2026-11-03,0,Belian,sifar\n');
  assert.equal(parsed.totalRows, 3);
  assert.equal(parsed.records.length, 1);
  assert.equal(parsed.rejected.length, 2);
  assert.match(parsed.rejected[0].reason, /Tarikh tidak sah/);
  assert.match(parsed.rejected[1].reason, /Jumlah mesti/);
  assert.throws(() => core.parseCSV('Tarikh,Jumlah,Kategori\n2026-01-01,2,"tiada tutup'));
});

test('eksport CSV selamat daripada formula dan boleh diimport semula dengan nota bertanda petik', () => {
  const expenses = [
    record({ id: 'safe-1', note: 'Kopi, "O\'Clock"' }),
    record({ id: 'safe-2', category: '=HYPERLINK("https://bad")', note: '+cmd|/c calc' })
  ];
  const csv = core.exportCSV(expenses);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.match(csv, /'\=HYPERLINK/);
  assert.match(csv, /'\+cmd/);
  const imported = core.parseCSV(csv);
  assert.equal(imported.records.length, 2);
  assert.equal(imported.records[0].note, 'Kopi, "O\'Clock"');
  assert.equal(imported.records[1].category, '\'=HYPERLINK("https://bad")');
  assert.equal(imported.records[1].note, '\'+cmd|/c calc');
  assert.equal(imported.records[0].amountCents, expenses[0].amountCents);
});

test('JSON sandaran boleh dipratonton dan dipulihkan, rekod tak sah ditolak', () => {
  const json = core.jsonBackup([record(), record({ id: 'bad', date: '2026-02-31' })], '2026-11-30T00:00:00.000Z');
  const preview = core.parseJSONBackup(json, { idFactory: fixedFactory() });
  assert.equal(preview.totalRows, 2);
  assert.equal(preview.records.length, 1);
  assert.equal(preview.rejected.length, 1);
  assert.throws(() => core.parseJSONBackup('{invalid json'));
  const storage = memoryStorage();
  const store = new core.ExpenseStore(storage, { idFactory: fixedFactory() });
  store.load();
  store.add({ date: '2026-11-30', amount: '3', category: 'Belian' });
  store.replace(preview.records);
  assert.equal(store.getAll().length, 1);
  assert.equal(store.getAll()[0].amountCents, 1250);
});

test('input kategori berbahaya kekal teks dan warnanya dipilih daripada palet tetap', () => {
  const attack = '<img src=x onerror=alert(1)>';
  const color = core.categoryColor(attack);
  assert.ok(core.CATEGORY_PALETTE.includes(color));
  assert.notEqual(color, attack);
  assert.equal(core.isSafeId('abc-123_X'), true);
  assert.equal(core.isSafeId("x');alert(1)//"), false);
});
