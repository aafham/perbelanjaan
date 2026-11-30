(function exposeExpenseCore(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ExpenseCore = api;
})(typeof globalThis === 'undefined' ? this : globalThis, function createExpenseCore() {
  'use strict';

  const STORAGE_KEY = 'expenses';
  const SCHEMA_VERSION = 2;
  const CATEGORY_PALETTE = Object.freeze([
    '#4cc9f0', '#f4a261', '#73c991', '#b69cff', '#f28ab2', '#f6c85f', '#6da9ff', '#f28f6b'
  ]);
  const KNOWN_CATEGORY_COLORS = Object.freeze({
    Makanan: '#f28f6b',
    Pengangkutan: '#f4a261',
    Kebajikan: '#73c991',
    Hiburan: '#b69cff',
    Belian: '#f28ab2',
    'Lain-lain': '#6da9ff'
  });

  class ExpenseError extends Error {
    constructor(message, code = 'INVALID_DATA') {
      super(message);
      this.name = 'ExpenseError';
      this.code = code;
    }
  }

  function makeId() {
    if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
    return `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`;
  }

  function isSafeId(value) {
    return typeof value === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(value);
  }

  function parseAmountToCents(value) {
    const input = String(value ?? '').trim();
    if (!input) throw new ExpenseError('Masukkan jumlah perbelanjaan.');
    if (!/^\d+(?:\.\d{1,2})?$/.test(input)) {
      throw new ExpenseError('Jumlah mesti nombor positif dengan maksimum dua tempat perpuluhan.');
    }
    const [ringgit, fraction = ''] = input.split('.');
    const cents = Number(ringgit) * 100 + Number(fraction.padEnd(2, '0'));
    if (!Number.isSafeInteger(cents) || cents <= 0) {
      throw new ExpenseError('Jumlah mesti lebih besar daripada RM 0.00 dan berada dalam julat yang disokong.');
    }
    return cents;
  }

  function legacyAmountToCents(value) {
    const amount = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(amount) || amount <= 0) throw new ExpenseError('Jumlah dalam data simpanan tidak sah.');
    const cents = Math.round(amount * 100);
    if (!Number.isSafeInteger(cents) || cents <= 0) throw new ExpenseError('Jumlah dalam data simpanan di luar julat.');
    return cents;
  }

  function isValidDate(value) {
    if (typeof value !== 'string') return false;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return false;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(0);
    date.setUTCFullYear(year, month - 1, day);
    date.setUTCHours(0, 0, 0, 0);
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  }

  function normalizeDate(value) {
    const input = String(value ?? '').trim();
    let date = input;
    let match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(input);
    if (match) date = `${match[3]}-${match[2]}-${match[1]}`;
    else {
      match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(input);
      if (match) date = `${match[3]}-${match[2]}-${match[1]}`;
    }
    return isValidDate(date) ? date : null;
  }

  function localDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function formatCents(cents) {
    if (!Number.isSafeInteger(cents)) throw new ExpenseError('Nilai wang tidak sah untuk dipaparkan.');
    return `RM ${(cents / 100).toLocaleString('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function formatDate(dateString) {
    if (!isValidDate(dateString)) return 'Tarikh tidak sah';
    const [year, month, day] = dateString.split('-');
    return `${Number(day)} ${['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'][Number(month) - 1]} ${year}`;
  }

  function validateCategory(value) {
    const category = String(value ?? '').trim();
    if (!category) throw new ExpenseError('Pilih kategori perbelanjaan.');
    if (category.length > 50 || /[\u0000-\u001f\u007f]/.test(category)) {
      throw new ExpenseError('Kategori mesti 1 hingga 50 aksara dan tidak mengandungi aksara kawalan.');
    }
    return category;
  }

  function validateNote(value) {
    const note = String(value ?? '').trim();
    if (note.length > 100) throw new ExpenseError('Nota tidak boleh melebihi 100 aksara.');
    return note;
  }

  function validateRecordInput(input) {
    const date = normalizeDate(input?.date);
    if (!date) throw new ExpenseError('Masukkan tarikh yang sah.');
    let amountCents;
    if (Number.isSafeInteger(input?.amountCents)) {
      amountCents = input.amountCents;
      if (amountCents <= 0) throw new ExpenseError('Jumlah mesti lebih besar daripada RM 0.00.');
    } else {
      amountCents = parseAmountToCents(input?.amount);
    }
    return {
      date,
      amountCents,
      category: validateCategory(input?.category),
      note: validateNote(input?.note)
    };
  }

  function normalizeStoredRecord(raw, { idFactory = makeId, now = () => new Date() } = {}) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new ExpenseError('Bentuk rekod dalam data simpanan tidak sah.');
    const date = normalizeDate(raw.date);
    if (!date) throw new ExpenseError('Tarikh dalam data simpanan tidak sah.');
    const amountCents = Number.isSafeInteger(raw.amountCents)
      ? raw.amountCents
      : legacyAmountToCents(raw.amount);
    if (!Number.isSafeInteger(amountCents) || amountCents <= 0) throw new ExpenseError('Jumlah dalam data simpanan tidak sah.');
    const category = validateCategory(raw.category);
    const note = validateNote(raw.note);
    const id = isSafeId(raw.id) ? raw.id : idFactory();
    const createdAt = typeof raw.createdAt === 'string' && !Number.isNaN(Date.parse(raw.createdAt))
      ? raw.createdAt
      : now().toISOString();
    return { id, date, amountCents, category, note, createdAt };
  }

  function safeUniqueRecords(records, options = {}) {
    const seen = new Set();
    return records.map(record => {
      const normalized = normalizeStoredRecord(record, options);
      if (seen.has(normalized.id)) normalized.id = (options.idFactory || makeId)();
      seen.add(normalized.id);
      return normalized;
    });
  }

  function categoryColor(category) {
    if (Object.hasOwn(KNOWN_CATEGORY_COLORS, category)) return KNOWN_CATEGORY_COLORS[category];
    let hash = 0;
    for (let i = 0; i < String(category).length; i++) hash = (hash * 31 + String(category).charCodeAt(i)) >>> 0;
    return CATEGORY_PALETTE[hash % CATEGORY_PALETTE.length];
  }

  function sumCents(records) {
    return records.reduce((sum, record) => {
      const next = sum + record.amountCents;
      if (!Number.isSafeInteger(next)) throw new ExpenseError('Jumlah keseluruhan melebihi julat yang disokong.');
      return next;
    }, 0);
  }

  function monthlyTotal(records, month) {
    return sumCents(records.filter(record => record.date.startsWith(month)));
  }

  function categoryBreakdown(records, month) {
    const result = new Map();
    for (const record of records) {
      if (!record.date.startsWith(month)) continue;
      result.set(record.category, (result.get(record.category) || 0) + record.amountCents);
    }
    return Array.from(result, ([category, amountCents]) => ({ category, amountCents }))
      .sort((a, b) => b.amountCents - a.amountCents || a.category.localeCompare(b.category, 'ms'));
  }

  function filterRecords(records, { month = '', category = '', query = '', categoryLabels = {} } = {}) {
    const normalizedQuery = String(query).trim().toLocaleLowerCase('ms');
    return records.filter(record => {
      if (month && !record.date.startsWith(month)) return false;
      if (category && record.category !== category) return false;
      const categoryLabel = Object.hasOwn(categoryLabels, record.category) ? categoryLabels[record.category] : record.category;
      if (normalizedQuery && !`${record.note}\n${record.category}\n${categoryLabel}`.toLocaleLowerCase('ms').includes(normalizedQuery)) return false;
      return true;
    }).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }

  function csvRows(text) {
    const source = String(text ?? '').replace(/^\uFEFF/, '');
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;
    let afterQuote = false;
    let fieldStarted = false;

    const finishField = () => {
      row.push(field);
      field = '';
      afterQuote = false;
      fieldStarted = false;
    };
    const finishRow = () => {
      finishField();
      rows.push(row);
      row = [];
    };

    for (let i = 0; i < source.length; i++) {
      const character = source[i];
      if (inQuotes) {
        if (character === '"') {
          if (source[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
            afterQuote = true;
          }
        } else {
          field += character;
        }
        continue;
      }

      if (afterQuote && character !== ',' && character !== '\r' && character !== '\n') {
        throw new ExpenseError('CSV tidak sah: terdapat aksara selepas tanda petik penutup.');
      }
      if (character === '"') {
        if (fieldStarted || field.length) throw new ExpenseError('CSV tidak sah: tanda petik berada di tempat yang salah.');
        inQuotes = true;
        fieldStarted = true;
      } else if (character === ',') {
        finishField();
      } else if (character === '\r' || character === '\n') {
        finishRow();
        if (character === '\r' && source[i + 1] === '\n') i++;
      } else {
        field += character;
        fieldStarted = true;
      }
    }
    if (inQuotes) throw new ExpenseError('CSV tidak sah: tanda petik tidak ditutup.');
    if (row.length || field.length || fieldStarted || afterQuote) finishRow();
    return rows;
  }

  function parseCSV(text, { idFactory = makeId, now = () => new Date() } = {}) {
    const rows = csvRows(text);
    const headerIndex = rows.findIndex(row => row.some(value => value.trim() !== ''));
    if (headerIndex < 0) throw new ExpenseError('Fail CSV kosong.');
    const headers = rows[headerIndex].map(value => value.trim().toLocaleLowerCase('ms'));
    const required = ['tarikh', 'jumlah', 'kategori'];
    const columns = {};
    for (const name of required) {
      const matches = headers.reduce((indices, value, index) => value === name ? [...indices, index] : indices, []);
      if (matches.length !== 1) throw new ExpenseError('CSV mesti mempunyai satu lajur Tarikh, Jumlah dan Kategori.');
      columns[name] = matches[0];
    }
    const noteIndex = headers.indexOf('nota');
    const dataRows = rows.slice(headerIndex + 1);
    const records = [];
    const rejected = [];
    let totalRows = 0;

    dataRows.forEach((row, index) => {
      if (!row.some(value => value.trim() !== '')) return;
      totalRows++;
      const rowNumber = headerIndex + index + 2;
      try {
        const rawDate = row[columns.tarikh];
        const date = normalizeDate(rawDate);
        if (!date) throw new ExpenseError('Tarikh tidak sah; gunakan YYYY-MM-DD atau DD/MM/YYYY.');
        const amountCents = parseAmountToCents(row[columns.jumlah]);
        const category = validateCategory(row[columns.kategori]);
        const note = validateNote(noteIndex >= 0 ? row[noteIndex] : '');
        records.push({ id: idFactory(), date, amountCents, category, note, createdAt: now().toISOString() });
      } catch (error) {
        rejected.push({ row: rowNumber, reason: error.message });
      }
    });
    return { records, rejected, totalRows };
  }

  function formulaSafe(value) {
    const text = String(value ?? '');
    return /^[\t\r\n ]*[=+\-@]/.test(text) ? `'${text}` : text;
  }

  function csvCell(value) {
    return `"${formulaSafe(value).replace(/"/g, '""')}"`;
  }

  function exportCSV(records) {
    const header = ['ID', 'Tarikh', 'Jumlah', 'Kategori', 'Nota', 'Dicipta'];
    const lines = [header.map(csvCell).join(',')];
    for (const record of records) {
      lines.push([
        record.id,
        record.date,
        `${Math.floor(record.amountCents / 100)}.${String(record.amountCents % 100).padStart(2, '0')}`,
        record.category,
        record.note,
        record.createdAt
      ].map(csvCell).join(','));
    }
    return `\uFEFF${lines.join('\r\n')}`;
  }

  function jsonBackup(records, createdAt = new Date().toISOString()) {
    return JSON.stringify({
      schemaVersion: SCHEMA_VERSION,
      exportedAt: createdAt,
      currency: 'MYR',
      expenses: records.map(record => ({ ...record }))
    }, null, 2);
  }

  function parseJSONBackup(text, { idFactory = makeId, now = () => new Date() } = {}) {
    let parsed;
    try {
      parsed = JSON.parse(String(text ?? '').replace(/^\uFEFF/, ''));
    } catch {
      throw new ExpenseError('Fail JSON tidak dapat dibaca. Pilih fail sandaran Perbelanjaan yang sah.');
    }
    const version = Array.isArray(parsed) ? 1 : parsed?.schemaVersion;
    if (!Array.isArray(parsed) && (!parsed || !Array.isArray(parsed.expenses))) {
      throw new ExpenseError('Sandaran JSON tidak mengandungi senarai rekod.');
    }
    if (Number.isInteger(version) && version > SCHEMA_VERSION) {
      throw new ExpenseError(`Versi sandaran (${version}) lebih baharu daripada versi app ini.`);
    }
    const rows = Array.isArray(parsed) ? parsed : parsed.expenses;
    const records = [];
    const rejected = [];
    rows.forEach((raw, index) => {
      try {
        const record = normalizeStoredRecord(raw, { idFactory, now });
        record.id = idFactory();
        records.push(record);
      } catch (error) {
        rejected.push({ row: index + 1, reason: error.message });
      }
    });
    return { records, rejected, totalRows: rows.length };
  }

  class ExpenseStore {
    constructor(storage, { key = STORAGE_KEY, idFactory = makeId, now = () => new Date() } = {}) {
      this.storage = storage;
      this.key = key;
      this.idFactory = idFactory;
      this.now = now;
      this.records = [];
      this.recoveryRequired = false;
      this.loaded = false;
    }

    getAll() {
      return this.records.map(record => ({ ...record }));
    }

    _write(records, allowRecovery = false) {
      if (this.recoveryRequired && !allowRecovery) {
        throw new ExpenseError('Data simpanan rosak dan dikunci untuk melindungi rekod. Pulihkan daripada sandaran JSON dahulu.', 'RECOVERY_REQUIRED');
      }
      sumCents(records);
      const payload = JSON.stringify({ schemaVersion: SCHEMA_VERSION, expenses: records });
      try {
        this.storage.setItem(this.key, payload);
      } catch (error) {
        throw new ExpenseError('Browser tidak dapat menyimpan perubahan. Ruang simpanan mungkin penuh; perubahan ini tidak disimpan.', 'STORAGE_WRITE');
      }
      this.records = records;
      this.recoveryRequired = false;
    }

    load() {
      let raw;
      try {
        raw = this.storage.getItem(this.key);
      } catch {
        this.recoveryRequired = true;
        throw new ExpenseError('Browser tidak dapat membaca simpanan setempat. Semak tetapan privasi atau storan browser.', 'STORAGE_READ');
      }
      if (raw === null) {
        this.records = [];
        this.loaded = true;
        return { records: this.getAll(), warning: '' };
      }

      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        this.recoveryRequired = true;
        throw new ExpenseError('Data simpanan tidak dapat dibaca. Data asal dikekalkan; pulihkan daripada fail sandaran JSON untuk meneruskan perubahan.', 'CORRUPT_STORAGE');
      }
      const version = Array.isArray(parsed) ? 1 : parsed?.schemaVersion;
      const source = Array.isArray(parsed) ? parsed : parsed?.expenses;
      if (!Array.isArray(source)) {
        this.recoveryRequired = true;
        throw new ExpenseError('Struktur data simpanan tidak dikenali. Data asal dikekalkan; pulihkan daripada fail sandaran JSON.', 'CORRUPT_STORAGE');
      }
      if (Number.isInteger(version) && version > SCHEMA_VERSION) {
        this.recoveryRequired = true;
        throw new ExpenseError(`Data ini menggunakan skema lebih baharu (v${version}). App ini tidak akan menulis ganti rekod tersebut.`, 'FUTURE_SCHEMA');
      }

      let normalized;
      try {
        normalized = safeUniqueRecords(source, { idFactory: this.idFactory, now: this.now });
        sumCents(normalized);
      } catch (error) {
        this.recoveryRequired = true;
        throw new ExpenseError(`Satu atau lebih rekod dalam simpanan rosak: ${error.message} Data asal dikekalkan.`, 'CORRUPT_STORAGE');
      }
      this.records = normalized;
      this.loaded = true;
      const alreadyCurrent = version === SCHEMA_VERSION && JSON.stringify(parsed.expenses) === JSON.stringify(normalized);
      if (alreadyCurrent) return { records: this.getAll(), warning: '' };
      try {
        this.storage.setItem(this.key, JSON.stringify({ schemaVersion: SCHEMA_VERSION, expenses: normalized }));
        return { records: this.getAll(), warning: '' };
      } catch {
        return {
          records: this.getAll(),
          warning: 'Rekod lama berjaya dibaca, tetapi migrasi skema belum dapat disimpan. Pastikan ruang browser mencukupi sebelum membuat perubahan.'
        };
      }
    }

    add(input) {
      const clean = validateRecordInput(input);
      const record = { id: this.idFactory(), ...clean, createdAt: this.now().toISOString() };
      this._write([record, ...this.records]);
      return { ...record };
    }

    update(id, input) {
      if (!isSafeId(id)) throw new ExpenseError('ID rekod tidak sah.');
      const index = this.records.findIndex(record => record.id === id);
      if (index < 0) throw new ExpenseError('Rekod yang hendak diubah tidak ditemui.');
      const clean = validateRecordInput(input);
      const updated = { ...this.records[index], ...clean };
      const next = [...this.records];
      next[index] = updated;
      this._write(next);
      return { ...updated };
    }

    delete(id) {
      if (!isSafeId(id)) throw new ExpenseError('ID rekod tidak sah.');
      if (!this.records.some(record => record.id === id)) throw new ExpenseError('Rekod yang hendak dipadam tidak ditemui.');
      this._write(this.records.filter(record => record.id !== id));
    }

    replace(records, { allowRecovery = false } = {}) {
      const next = safeUniqueRecords(records, { idFactory: this.idFactory, now: this.now });
      this._write(next, allowRecovery);
      return this.getAll();
    }

    append(records) {
      const existingIds = new Set(this.records.map(record => record.id));
      const imported = safeUniqueRecords(records, { idFactory: this.idFactory, now: this.now });
      for (const record of imported) {
        while (existingIds.has(record.id)) record.id = this.idFactory();
        existingIds.add(record.id);
      }
      this._write([...imported, ...this.records]);
      return imported.map(record => ({ ...record }));
    }
  }

  return Object.freeze({
    STORAGE_KEY,
    SCHEMA_VERSION,
    CATEGORY_PALETTE,
    ExpenseError,
    ExpenseStore,
    categoryColor,
    categoryBreakdown,
    exportCSV,
    filterRecords,
    formatCents,
    formatDate,
    isSafeId,
    isValidDate,
    jsonBackup,
    localDateString,
    monthlyTotal,
    normalizeDate,
    parseAmountToCents,
    parseCSV,
    parseJSONBackup,
    sumCents,
    validateRecordInput
  });
});
