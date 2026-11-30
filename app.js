(function startPerbelanjaan(root) {
  'use strict';

  const core = root.ExpenseCore;
  const byId = id => document.getElementById(id);
  const storage = {
    getItem(key) { return root.localStorage.getItem(key); },
    setItem(key, value) { root.localStorage.setItem(key, value); }
  };

  const translations = {
    ms: {
      'app.eyebrow': 'PENGURUSAN KEWANGAN PERIBADI', 'app.title': 'Perbelanjaan',
      'app.privacy': 'Rekod disimpan dalam browser ini sahaja dan tidak disegerakkan ke peranti lain.',
      'app.footer': 'Perbelanjaan peribadi, disimpan secara setempat dalam browser anda.',
      'nav.actions': 'Tindakan aplikasi', 'language.label': 'Bahasa', 'language.select': 'Bahasa paparan', 'theme.light': 'Mod cerah', 'theme.dark': 'Mod gelap',
      'action.importCsv': 'Import CSV', 'action.exportCsv': 'Eksport CSV', 'action.backup': 'Sandaran JSON', 'action.restore': 'Pulih JSON', 'action.cancel': 'Batal',
      'stats.month': 'Jumlah bulan ini', 'stats.total': 'Jumlah keseluruhan', 'stats.categories': 'Kategori', 'stats.records': 'Rekod', 'stats.summary': 'Ringkasan perbelanjaan',
      'breakdown.eyebrow': 'ANALISIS', 'breakdown.title': 'Pecahan kategori', 'breakdown.month': 'Bulan pecahan kategori', 'breakdown.list': 'Pecahan mengikut kategori', 'breakdown.empty': 'Tiada perbelanjaan untuk bulan ini.',
      'filter.eyebrow': 'CARI & TAPIS', 'filter.title': 'Cari rekod', 'filter.clear': 'Kosongkan', 'filter.query': 'Nota atau kategori', 'filter.queryPlaceholder': 'Contoh: makan tengah hari', 'filter.month': 'Bulan', 'filter.category': 'Kategori', 'filter.allMonths': 'Semua bulan', 'filter.allCategories': 'Semua kategori',
      'filter.showing': 'Menunjukkan {count} rekod daripada {total}. Jumlah dipaparkan: {amount}.', 'filter.showingMany': 'Menunjukkan {count} rekod daripada {total}. Jumlah dipaparkan: {amount}.',
      'form.eyebrow': 'REKOD BARU', 'form.title': 'Tambah rekod', 'form.cancelEdit': 'Batal ubah', 'form.date': 'Tarikh', 'form.amount': 'Jumlah (RM)', 'form.amountShort': 'Jumlah', 'form.category': 'Kategori', 'form.note': 'Nota', 'form.optional': 'Pilihan', 'form.notePlaceholder': 'Catatan ringkas', 'form.noteHint': 'Maksimum 100 aksara', 'form.submit': 'Simpan rekod', 'form.submitEdit': 'Simpan perubahan', 'form.chooseCategory': 'Pilih kategori', 'form.addRecord': 'Tambah rekod', 'form.dateError': 'Pilih tarikh yang sah.', 'form.categoryError': 'Pilih kategori perbelanjaan.',
      'category.Makanan': 'Makanan', 'category.Pengangkutan': 'Pengangkutan', 'category.Kebajikan': 'Kesihatan & kebajikan', 'category.Hiburan': 'Hiburan', 'category.Belian': 'Belian', 'category.Lain-lain': 'Lain-lain',
      'table.eyebrow': 'SEJARAH', 'table.title': 'Senarai perbelanjaan', 'table.actions': 'Tindakan', 'table.all': 'Semua rekod anda', 'table.emptyTitle': 'Belum ada rekod', 'table.emptyMessage': 'Tambah perbelanjaan pertama anda menggunakan borang di atas.', 'table.noMatchTitle': 'Tiada rekod ditemui', 'table.noMatchMessage': 'Cuba ubah carian atau penapis untuk melihat rekod lain.', 'table.date': 'Tarikh', 'table.amount': 'Jumlah', 'table.category': 'Kategori', 'table.note': 'Nota', 'table.actionEdit': 'Ubah rekod', 'table.actionDelete': 'Padam rekod', 'table.search': 'Carian: “{query}”',
      'import.eyebrow': 'IMPORT DATA', 'import.description': 'Pilih fail CSV. Lajur Tarikh, Jumlah dan Kategori diperlukan; Nota dan ID adalah pilihan.', 'import.file': 'Fail CSV', 'import.replace': 'Gantikan semua rekod semasa', 'import.confirm': 'Import rekod', 'import.previewAdd': '{valid} rekod sah akan ditambah; {rejected} ditolak daripada {total} baris.', 'import.previewReplace': '{valid} rekod sah akan menggantikan semua rekod semasa; {rejected} ditolak daripada {total} baris.', 'import.rowIssue': 'Baris {row}: {reason}', 'import.moreIssues': 'dan {count} sebab lain.', 'import.confirmReplace': 'Gantikan semua rekod yang disimpan dalam browser ini dengan {count} rekod sah daripada CSV?', 'import.success': '{accepted} rekod berjaya diimport; {rejected} baris ditolak.', 'import.successAll': '{count} rekod berjaya diimport.',
      'restore.eyebrow': 'PULIHKAN DATA', 'restore.title': 'Pulih daripada JSON', 'restore.description': 'Pilih fail sandaran JSON daripada app Perbelanjaan. Semak pratonton sebelum menggantikan rekod browser ini.', 'restore.file': 'Fail sandaran JSON', 'restore.confirm': 'Pulih dan gantikan', 'restore.preview': '{accepted} rekod boleh dipulihkan; {rejected} ditolak daripada {total}. Pemulihan akan menggantikan semua rekod semasa.', 'restore.confirmReplace': 'Pulihkan {count} rekod daripada sandaran JSON dan gantikan semua rekod yang disimpan dalam browser ini?',
      'delete.eyebrow': 'PADAM REKOD', 'delete.title': 'Sahkan padaman', 'delete.description': 'Rekod ini akan dipadam daripada browser ini.', 'delete.confirm': 'Padam rekod', 'modal.close': 'Tutup dialog',
      'empty.export': 'Belum ada rekod untuk dieksport.', 'export.success': '{count} rekod dieksport sebagai CSV.', 'backup.success': 'Sandaran JSON berjaya dimuat turun ({count} rekod).', 'restore.success': '{count} rekod berjaya dipulihkan.', 'save.success': 'Rekod berjaya disimpan.', 'update.success': 'Rekod berjaya dikemas kini.', 'delete.success': 'Rekod berjaya dipadam.', 'empty.breakdown': 'Tiada perbelanjaan untuk bulan ini.', 'table.empty': 'Belum ada rekod', 'table.noMatch': 'Tiada rekod ditemui',
      'date.months': 'Jan,Feb,Mac,Apr,Mei,Jun,Jul,Ogo,Sep,Okt,Nov,Dis'
    },
    en: {
      'app.eyebrow': 'PERSONAL FINANCE TRACKER', 'app.title': 'Expenses',
      'app.privacy': 'Your records stay in this browser and are not synced to other devices.',
      'app.footer': 'Personal expenses, stored locally in your browser.',
      'nav.actions': 'App actions', 'language.label': 'Language', 'language.select': 'Display language', 'theme.light': 'Light mode', 'theme.dark': 'Dark mode',
      'action.importCsv': 'Import CSV', 'action.exportCsv': 'Export CSV', 'action.backup': 'Back up JSON', 'action.restore': 'Restore JSON', 'action.cancel': 'Cancel',
      'stats.month': 'This month', 'stats.total': 'Total spending', 'stats.categories': 'Categories', 'stats.records': 'Records', 'stats.summary': 'Expense summary',
      'breakdown.eyebrow': 'ANALYSIS', 'breakdown.title': 'Spending by category', 'breakdown.month': 'Category breakdown month', 'breakdown.list': 'Spending by category', 'breakdown.empty': 'No spending this month.',
      'filter.eyebrow': 'SEARCH & FILTER', 'filter.title': 'Find records', 'filter.clear': 'Clear', 'filter.query': 'Note or category', 'filter.queryPlaceholder': 'For example: lunch', 'filter.month': 'Month', 'filter.category': 'Category', 'filter.allMonths': 'All months', 'filter.allCategories': 'All categories',
      'filter.showing': 'Showing {count} record of {total}. Displayed total: {amount}.', 'filter.showingMany': 'Showing {count} records of {total}. Displayed total: {amount}.',
      'form.eyebrow': 'NEW RECORD', 'form.title': 'Add an expense', 'form.cancelEdit': 'Cancel edit', 'form.date': 'Date', 'form.amount': 'Amount (RM)', 'form.amountShort': 'Amount', 'form.category': 'Category', 'form.note': 'Note', 'form.optional': 'Optional', 'form.notePlaceholder': 'A short note', 'form.noteHint': 'Up to 100 characters', 'form.submit': 'Save expense', 'form.submitEdit': 'Save changes', 'form.chooseCategory': 'Choose a category', 'form.addRecord': 'Add an expense', 'form.dateError': 'Choose a valid date.', 'form.categoryError': 'Choose a category.',
      'category.Makanan': 'Food', 'category.Pengangkutan': 'Transport', 'category.Kebajikan': 'Health & welfare', 'category.Hiburan': 'Entertainment', 'category.Belian': 'Shopping', 'category.Lain-lain': 'Other',
      'table.eyebrow': 'HISTORY', 'table.title': 'Expense records', 'table.actions': 'Actions', 'table.all': 'All your records', 'table.emptyTitle': 'No records yet', 'table.emptyMessage': 'Add your first expense using the form above.', 'table.noMatchTitle': 'No records found', 'table.noMatchMessage': 'Try changing your search or filters to see other records.', 'table.date': 'Date', 'table.amount': 'Amount', 'table.category': 'Category', 'table.note': 'Note', 'table.actionEdit': 'Edit record', 'table.actionDelete': 'Delete record', 'table.search': 'Search: “{query}”',
      'import.eyebrow': 'IMPORT DATA', 'import.description': 'Choose a CSV file. Date, Amount and Category columns are required; Note and ID are optional.', 'import.file': 'CSV file', 'import.replace': 'Replace all current records', 'import.confirm': 'Import records', 'import.previewAdd': '{valid} valid records will be added; {rejected} rejected from {total} rows.', 'import.previewReplace': '{valid} valid records will replace all current records; {rejected} rejected from {total} rows.', 'import.rowIssue': 'Row {row}: {reason}', 'import.moreIssues': 'and {count} more reasons.', 'import.confirmReplace': 'Replace all records stored in this browser with {count} valid records from this CSV?', 'import.success': '{accepted} records imported; {rejected} rows rejected.', 'import.successAll': '{count} records imported.',
      'restore.eyebrow': 'RESTORE DATA', 'restore.title': 'Restore from JSON', 'restore.description': 'Choose a JSON backup from the Expenses app. Review the preview before replacing records in this browser.', 'restore.file': 'JSON backup file', 'restore.confirm': 'Restore and replace', 'restore.preview': '{accepted} records can be restored; {rejected} rejected from {total}. Restoring will replace all current records.', 'restore.confirmReplace': 'Restore {count} records from this JSON backup and replace all records stored in this browser?',
      'delete.eyebrow': 'DELETE RECORD', 'delete.title': 'Confirm deletion', 'delete.description': 'This record will be deleted from this browser.', 'delete.confirm': 'Delete record', 'modal.close': 'Close dialog',
      'empty.export': 'There are no records to export yet.', 'export.success': '{count} records exported as CSV.', 'backup.success': 'JSON backup downloaded ({count} records).', 'restore.success': '{count} records restored.', 'save.success': 'Expense saved.', 'update.success': 'Expense updated.', 'delete.success': 'Expense deleted.', 'empty.breakdown': 'No spending this month.', 'table.empty': 'No records yet', 'table.noMatch': 'No records found',
      'date.months': 'Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec'
    }
  };

  const errorTranslations = new Map([
    ['Masukkan jumlah perbelanjaan.', 'Enter an expense amount.'],
    ['Jumlah mesti nombor positif dengan maksimum dua tempat perpuluhan.', 'Enter a positive amount with no more than two decimal places.'],
    ['Jumlah mesti lebih besar daripada RM 0.00 dan berada dalam julat yang disokong.', 'The amount must be greater than RM 0.00 and within the supported range.'],
    ['Jumlah mesti lebih besar daripada RM 0.00.', 'The amount must be greater than RM 0.00.'],
    ['Jumlah keseluruhan melebihi julat yang disokong.', 'Total spending exceeds the supported range.'],
    ['Nilai wang tidak sah untuk dipaparkan.', 'An invalid money value cannot be displayed.'],
    ['Pilih kategori perbelanjaan.', 'Choose an expense category.'],
    ['Kategori mesti 1 hingga 50 aksara dan tidak mengandungi aksara kawalan.', 'Category must be 1 to 50 characters and contain no control characters.'],
    ['Nota tidak boleh melebihi 100 aksara.', 'Note cannot be longer than 100 characters.'],
    ['CSV tidak sah: tanda petik tidak ditutup.', 'Invalid CSV: a quotation mark was not closed.'],
    ['CSV tidak sah: tanda petik berada di tempat yang salah.', 'Invalid CSV: a quotation mark is in the wrong place.'],
    ['CSV tidak sah: terdapat aksara selepas tanda petik penutup.', 'Invalid CSV: unexpected text after a closing quotation mark.'],
    ['Fail CSV kosong.', 'The CSV file is empty.'],
    ['CSV mesti mempunyai satu lajur Tarikh, Jumlah dan Kategori.', 'CSV must have one Date, Amount and Category column.'],
    ['Data simpanan tidak dapat dibaca. Data asal dikekalkan; pulihkan daripada fail sandaran JSON untuk meneruskan perubahan.', 'Saved data could not be read. The original data is preserved; restore a JSON backup before making changes.'],
    ['Struktur data simpanan tidak dikenali. Data asal dikekalkan; pulihkan daripada fail sandaran JSON.', 'The saved data format is not recognized. The original data is preserved; restore a JSON backup.'],
    ['Browser tidak dapat membaca simpanan setempat. Semak tetapan privasi atau storan browser.', 'The browser could not read local storage. Check your browser privacy or storage settings.'],
    ['Browser tidak dapat menyimpan perubahan. Ruang simpanan mungkin penuh; perubahan ini tidak disimpan.', 'The browser could not save changes. Storage may be full; these changes were not saved.'],
    ['Rekod lama berjaya dibaca, tetapi migrasi skema belum dapat disimpan. Pastikan ruang browser mencukupi sebelum membuat perubahan.', 'Older records were read, but the schema update could not be saved. Make sure browser storage has enough space before making changes.'],
    ['Data simpanan rosak dan dikunci untuk melindungi rekod. Pulihkan daripada sandaran JSON dahulu.', 'Saved data is damaged and locked to protect your records. Restore a JSON backup first.'],
    ['Rekod yang hendak diubah tidak ditemui.', 'The record to edit could not be found.'],
    ['Rekod yang hendak dipadam tidak ditemui.', 'The record to delete could not be found.'],
    ['ID rekod tidak sah.', 'The record ID is invalid.'],
    ['Fail JSON tidak dapat dibaca. Pilih fail sandaran Perbelanjaan yang sah.', 'The JSON file could not be read. Choose a valid Expenses backup file.'],
    ['Sandaran JSON tidak mengandungi senarai rekod.', 'The JSON backup does not contain a record list.']
  ]);

  const store = new core.ExpenseStore(storage);
  let csvImport = null;
  let jsonRestore = null;
  let deleteId = null;
  let returnFocus = null;
  let currentModal = null;
  let language = 'ms';
  let theme = 'dark';

  document.addEventListener('DOMContentLoaded', initialize);

  function initialize() {
    readDisplayPreferences();
    bindEvents();
    applyLanguage();
    applyTheme();
    setDefaultDate();
    try {
      const result = store.load();
      if (result.warning) showStatus(result.warning, 'warning');
    } catch (error) {
      showStatus(error.message, 'error');
    }
    populateMonthOptions();
    populateCategoryFilter();
    renderAll();
  }

  function readDisplayPreferences() {
    try {
      const savedLanguage = root.localStorage.getItem('expenses-language');
      const savedTheme = root.localStorage.getItem('expenses-theme');
      if (savedLanguage === 'ms' || savedLanguage === 'en') language = savedLanguage;
      if (savedTheme === 'light' || savedTheme === 'dark') theme = savedTheme;
    } catch {
      // Display preferences remain usable for this session when browser storage is unavailable.
    }
    byId('languageSelect').value = language;
  }

  function t(key, values = {}) {
    let message = translations[language][key] || translations.ms[key] || key;
    for (const [name, value] of Object.entries(values)) message = message.replaceAll(`{${name}}`, String(value));
    return message;
  }

  function translateError(message) {
    if (language === 'ms') return message;
    if (errorTranslations.has(message)) return errorTranslations.get(message);
    if (message.startsWith('Tarikh tidak sah;')) return 'Invalid date; use YYYY-MM-DD or DD/MM/YYYY.';
    if (message.startsWith('Jumlah dalam data simpanan')) return 'An amount in saved data is invalid.';
    if (message.startsWith('Tarikh dalam data simpanan')) return 'A date in saved data is invalid.';
    if (message.startsWith('Bentuk rekod dalam data simpanan')) return 'A record in saved data has an invalid format.';
    if (message.startsWith('Satu atau lebih rekod dalam simpanan rosak:')) return `One or more saved records are damaged: ${message.slice('Satu atau lebih rekod dalam simpanan rosak:'.length).replace('Data asal dikekalkan.', 'The original data is preserved.')}`;
    if (message.startsWith('Versi sandaran')) return 'This backup was created by a newer version of the app.';
    if (message.startsWith('Data ini menggunakan skema lebih baharu')) return 'Saved data uses a newer format. This app will not overwrite it.';
    if (message.startsWith('Simpanan')) return message;
    return message;
  }

  function applyLanguage() {
    document.documentElement.lang = language;
    document.title = t('app.title');
    byId('languageSelect').value = language;
    document.querySelectorAll('[data-i18n]').forEach(element => {
      element.textContent = t(element.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
      element.placeholder = t(element.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(element => {
      element.setAttribute('aria-label', t(element.dataset.i18nAria));
    });
    document.querySelectorAll('#inputCategory option[data-i18n]').forEach(option => {
      option.textContent = t(option.dataset.i18n);
    });
    byId('themeLabel').textContent = t(theme === 'dark' ? 'theme.light' : 'theme.dark');
    byId('themeToggle').setAttribute('aria-label', language === 'ms'
      ? `Tukar ke ${theme === 'dark' ? 'mod cerah' : 'mod gelap'}`
      : `Switch to ${theme === 'dark' ? 'light mode' : 'dark mode'}`);
    if (byId('editId').value) {
      byId('form-title').textContent = language === 'ms' ? 'Ubah rekod' : 'Edit expense';
      setIconLabel(byId('btnSubmit'), 'bi-check-lg', t('form.submitEdit'));
    } else {
      setIconLabel(byId('btnSubmit'), 'bi-plus-lg', t('form.submit'));
    }
    renderAll();
  }

  function setLanguage(nextLanguage) {
    language = nextLanguage === 'en' ? 'en' : 'ms';
    try { root.localStorage.setItem('expenses-language', language); } catch { /* Optional preference. */ }
    byId('appStatus').hidden = true;
    clearFieldErrors();
    applyLanguage();
  }

  function applyTheme() {
    document.documentElement.dataset.theme = theme;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = theme === 'dark' ? '#0b1220' : '#eef3f7';
    const icon = byId('themeToggle').querySelector('i');
    icon.className = theme === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
    byId('themeLabel').textContent = t(theme === 'dark' ? 'theme.light' : 'theme.dark');
    byId('themeToggle').setAttribute('aria-label', language === 'ms'
      ? `Tukar ke ${theme === 'dark' ? 'mod cerah' : 'mod gelap'}`
      : `Switch to ${theme === 'dark' ? 'light mode' : 'dark mode'}`);
  }

  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    try { root.localStorage.setItem('expenses-theme', theme); } catch { /* Optional preference. */ }
    applyTheme();
  }

  function setIconLabel(button, iconClass, label) {
    const icon = document.createElement('i');
    icon.className = `bi ${iconClass}`;
    icon.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.textContent = label;
    button.replaceChildren(icon, text);
  }

  function bindEvents() {
    byId('expenseForm').addEventListener('submit', handleSubmit);
    byId('btnCancelEdit').addEventListener('click', resetForm);
    byId('btnExportCSV').addEventListener('click', downloadCSV);
    byId('btnImportCSV').addEventListener('click', () => openImportModal());
    byId('btnBackupJSON').addEventListener('click', downloadBackup);
    byId('btnRestoreJSON').addEventListener('click', () => openRestoreModal());
    byId('btnClearFilter').addEventListener('click', clearFilters);
    byId('btnGoToForm').addEventListener('click', () => {
      byId('inputDate').focus();
      byId('expense-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    byId('filterMonth').addEventListener('change', renderAll);
    byId('filterCategory').addEventListener('change', renderAll);
    byId('filterQuery').addEventListener('input', renderAll);
    byId('breakdownMonth').addEventListener('change', renderBreakdown);
    byId('expenseBody').addEventListener('click', handleRecordAction);
    byId('confirmDelete').addEventListener('click', confirmDelete);
    byId('csvFile').addEventListener('change', handleCSVSelect);
    byId('csvReplace').addEventListener('change', updateCSVPreview);
    byId('confirmCsvImport').addEventListener('click', confirmCSVImport);
    byId('jsonFile').addEventListener('change', handleJSONSelect);
    byId('confirmJsonRestore').addEventListener('click', confirmJSONRestore);
    byId('languageSelect').addEventListener('change', event => setLanguage(event.target.value));
    byId('themeToggle').addEventListener('click', toggleTheme);

    document.querySelectorAll('[data-close-modal]').forEach(button => {
      button.addEventListener('click', () => closeModal(button.dataset.closeModal));
    });
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('mousedown', event => {
        if (event.target === overlay) closeModal(overlay.id);
      });
    });
    document.addEventListener('keydown', handleModalKeys);
  }

  function showStatus(message, kind = 'info') {
    const notice = byId('appStatus');
    notice.textContent = translateError(message);
    notice.className = `notice notice-${kind}`;
    notice.hidden = !message;
  }

  function setFormFeedback(message, kind = 'success') {
    const feedback = byId('formFeedback');
    feedback.textContent = translateError(message);
    feedback.className = `form-feedback ${message ? `feedback-${kind}` : ''}`;
  }

  function setDefaultDate() {
    byId('inputDate').value = core.localDateString();
  }

  function clearFieldErrors() {
    for (const id of ['inputDate', 'inputAmount', 'inputCategory']) {
      byId(id).removeAttribute('aria-invalid');
      byId(`${id}Error`).textContent = '';
    }
    setFormFeedback('');
  }

  function showFieldError(id, message) {
    byId(id).setAttribute('aria-invalid', 'true');
    byId(`${id}Error`).textContent = message;
  }

  function handleSubmit(event) {
    event.preventDefault();
    clearFieldErrors();
    let hasError = false;
    const date = byId('inputDate').value;
    const amount = byId('inputAmount').value;
    const category = byId('inputCategory').value;
    let amountCents;

    if (!core.isValidDate(date)) {
      showFieldError('inputDate', t('form.dateError'));
      hasError = true;
    }
    try {
      amountCents = core.parseAmountToCents(amount);
    } catch (error) {
      showFieldError('inputAmount', translateError(error.message));
      hasError = true;
    }
    if (!category) {
      showFieldError('inputCategory', t('form.categoryError'));
      hasError = true;
    }
    if (hasError) {
      byId('expenseForm').querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    const input = { date, amountCents, category, note: byId('inputNote').value };
    try {
      const editing = Boolean(byId('editId').value);
      if (editing) store.update(byId('editId').value, input);
      else store.add(input);
      resetForm();
      renderAll();
      showStatus(t(editing ? 'update.success' : 'save.success'), 'success');
    } catch (error) {
      setFormFeedback(error.message, 'error');
      showStatus(error.message, 'error');
    }
  }

  function populateMonthOptions() {
    const records = store.getAll();
    const months = new Set(records.map(record => record.date.slice(0, 7)));
    const currentMonth = core.localDateString().slice(0, 7);
    months.add(currentMonth);
    const ordered = Array.from(months).sort((a, b) => b.localeCompare(a));
    const filter = byId('filterMonth');
    const breakdown = byId('breakdownMonth');
    const oldFilter = filter.value;
    const oldBreakdown = breakdown.value;
    replaceOptions(filter, [{ value: '', label: t('filter.allMonths') }, ...ordered.map(month => ({ value: month, label: monthLabel(month) }))]);
    replaceOptions(breakdown, ordered.map(month => ({ value: month, label: monthLabel(month) })));
    filter.value = ordered.includes(oldFilter) ? oldFilter : '';
    breakdown.value = ordered.includes(oldBreakdown) ? oldBreakdown : currentMonth;
  }

  function monthLabel(month) {
    const [year, monthNumber] = month.split('-').map(Number);
    const name = t('date.months').split(',')[monthNumber - 1];
    return `${name} ${year}`;
  }

  function replaceOptions(select, entries) {
    const previous = select.value;
    const fragment = document.createDocumentFragment();
    for (const entry of entries) {
      const option = document.createElement('option');
      option.value = entry.value;
      option.textContent = entry.label;
      fragment.append(option);
    }
    select.replaceChildren(fragment);
    if (entries.some(entry => entry.value === previous)) select.value = previous;
  }

  function populateCategoryFilter() {
    const select = byId('filterCategory');
    const current = select.value;
    const categories = [...new Set(store.getAll().map(record => record.category))]
      .sort((a, b) => a.localeCompare(b, 'ms'));
    replaceOptions(select, [{ value: '', label: t('filter.allCategories') }, ...categories.map(category => ({ value: category, label: displayCategory(category) }))]);
    if (categories.includes(current)) select.value = current;
  }

  function displayCategory(category) {
    const key = `category.${category}`;
    return translations[language][key] || category;
  }

  function renderAll() {
    populateMonthOptions();
    populateCategoryFilter();
    renderStats();
    renderBreakdown();
    renderTable();
  }

  function renderStats() {
    const records = store.getAll();
    const month = core.localDateString().slice(0, 7);
    byId('totalMonthly').textContent = core.formatCents(core.monthlyTotal(records, month));
    byId('totalAll').textContent = core.formatCents(core.sumCents(records));
    byId('categoryCount').textContent = String(new Set(records.map(record => record.category)).size);
    byId('recordCount').textContent = String(records.length);
  }

  function renderBreakdown() {
    const month = byId('breakdownMonth').value;
    const totals = core.categoryBreakdown(store.getAll(), month);
    const container = byId('categoryList');
    if (!totals.length) {
      const empty = document.createElement('p');
      empty.className = 'breakdown-empty';
      empty.textContent = t('breakdown.empty');
      container.replaceChildren(empty);
      return;
    }

    const grandTotal = totals.reduce((sum, entry) => sum + entry.amountCents, 0);
    const fragment = document.createDocumentFragment();
    for (const item of totals) {
      const row = document.createElement('div');
      row.className = 'category-row';
      row.setAttribute('role', 'listitem');
      const heading = document.createElement('div');
      heading.className = 'category-heading';
      const dot = document.createElement('span');
      dot.className = 'category-dot';
      dot.style.backgroundColor = core.categoryColor(item.category);
      dot.setAttribute('aria-hidden', 'true');
      const name = document.createElement('span');
      name.className = 'category-name';
      name.textContent = displayCategory(item.category);
      heading.append(dot, name);

      const meta = document.createElement('div');
      meta.className = 'category-meta';
      const amount = document.createElement('span');
      amount.className = 'category-amount mono';
      amount.textContent = core.formatCents(item.amountCents);
      const percentValue = (item.amountCents / grandTotal) * 100;
      const percent = document.createElement('span');
      percent.className = 'category-percent';
      percent.textContent = `${percentValue.toFixed(1)}%`;
      meta.append(amount, percent);

      const track = document.createElement('div');
      track.className = 'category-track';
      track.setAttribute('aria-hidden', 'true');
      const bar = document.createElement('span');
      bar.className = 'category-bar';
      bar.style.width = `${Math.max(0, Math.min(100, percentValue))}%`;
      bar.style.backgroundColor = core.categoryColor(item.category);
      track.append(bar);
      row.append(heading, meta, track);
      fragment.append(row);
    }
    container.replaceChildren(fragment);
  }

  function getCurrentFilters() {
    return {
      month: byId('filterMonth').value,
      category: byId('filterCategory').value,
      query: byId('filterQuery').value
    };
  }

  function renderTable() {
    const allRecords = store.getAll();
    const categoryLabels = Object.fromEntries([...new Set(allRecords.map(record => record.category))]
      .map(category => [category, displayCategory(category)]));
    const visible = core.filterRecords(allRecords, { ...getCurrentFilters(), categoryLabels });
    const body = byId('expenseBody');
    const table = byId('expenseTable');
    const empty = byId('emptyState');
    const count = visible.length;
    byId('filterSummary').textContent = t(count === 1 ? 'filter.showing' : 'filter.showingMany', {
      count, total: allRecords.length, amount: core.formatCents(core.sumCents(visible))
    });
    byId('tableContext').textContent = describeFilters();

    if (!visible.length) {
      body.replaceChildren();
      table.hidden = true;
      empty.hidden = false;
      const noRecords = allRecords.length === 0;
      byId('emptyTitle').textContent = t(noRecords ? 'table.emptyTitle' : 'table.noMatchTitle');
      byId('emptyMessage').textContent = t(noRecords ? 'table.emptyMessage' : 'table.noMatchMessage');
      byId('btnGoToForm').hidden = !noRecords;
      return;
    }

    table.hidden = false;
    empty.hidden = true;
    const fragment = document.createDocumentFragment();
    for (const record of visible) fragment.append(createExpenseRow(record));
    body.replaceChildren(fragment);
  }

  function describeFilters() {
    const filters = getCurrentFilters();
    const parts = [];
    if (filters.month) parts.push(monthLabel(filters.month));
    if (filters.category) parts.push(displayCategory(filters.category));
    if (filters.query.trim()) parts.push(t('table.search', { query: filters.query.trim() }));
    return parts.length ? parts.join(' · ') : t('table.all');
  }

  function createExpenseRow(record) {
    const row = document.createElement('tr');
    const date = document.createElement('td');
    date.dataset.label = t('table.date');
    date.textContent = formatRecordDate(record.date);
    const amount = document.createElement('td');
    amount.dataset.label = t('table.amount');
    amount.className = 'amount mono';
    amount.textContent = core.formatCents(record.amountCents);
    const categoryCell = document.createElement('td');
    categoryCell.dataset.label = t('table.category');
    const category = document.createElement('span');
    category.className = 'category-badge';
    category.style.setProperty('--category-color', core.categoryColor(record.category));
    category.textContent = displayCategory(record.category);
    categoryCell.append(category);
    const note = document.createElement('td');
    note.dataset.label = t('table.note');
    note.className = 'note-cell';
    note.textContent = record.note || '—';
    const actions = document.createElement('td');
    actions.dataset.label = t('table.actions');
    actions.className = 'actions-cell';
    actions.append(createActionButton('edit', record), createActionButton('delete', record));
    row.append(date, amount, categoryCell, note, actions);
    return row;
  }

  function createActionButton(action, record) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `icon-button row-action row-action-${action}`;
    button.dataset.action = action;
    button.dataset.recordId = record.id;
    const actionLabel = action === 'edit' ? t('table.actionEdit') : t('table.actionDelete');
    button.setAttribute('aria-label', `${actionLabel}: ${displayCategory(record.category)}, ${core.formatCents(record.amountCents)}`);
    button.title = actionLabel;
    const icon = document.createElement('i');
    icon.className = action === 'edit' ? 'bi bi-pencil' : 'bi bi-trash';
    icon.setAttribute('aria-hidden', 'true');
    button.append(icon);
    return button;
  }

  function formatRecordDate(date) {
    const [year, month, day] = date.split('-').map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    return new Intl.DateTimeFormat(language === 'en' ? 'en-MY' : 'ms-MY', {
      day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
    }).format(parsed);
  }

  function handleRecordAction(event) {
    const button = event.target.closest('button[data-action][data-record-id]');
    if (!button || !core.isSafeId(button.dataset.recordId)) return;
    if (button.dataset.action === 'edit') beginEdit(button.dataset.recordId);
    if (button.dataset.action === 'delete') beginDelete(button.dataset.recordId);
  }

  function beginEdit(id) {
    const record = store.getAll().find(item => item.id === id);
    if (!record) return showStatus(language === 'ms' ? 'Rekod tidak ditemui. Muat semula senarai dan cuba lagi.' : 'Record not found. Refresh the list and try again.', 'error');
    const categorySelect = byId('inputCategory');
    if (![...categorySelect.options].some(option => option.value === record.category)) {
      categorySelect.add(new Option(record.category, record.category));
    }
    byId('editId').value = record.id;
    byId('inputDate').value = record.date;
    byId('inputAmount').value = `${Math.floor(record.amountCents / 100)}.${String(record.amountCents % 100).padStart(2, '0')}`;
    categorySelect.value = record.category;
    byId('inputNote').value = record.note;
    byId('form-title').textContent = language === 'ms' ? 'Ubah rekod' : 'Edit expense';
    setIconLabel(byId('btnSubmit'), 'bi-check-lg', t('form.submitEdit'));
    byId('btnCancelEdit').hidden = false;
    clearFieldErrors();
    byId('expense-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    byId('inputDate').focus({ preventScroll: true });
  }

  function resetForm() {
    byId('expenseForm').reset();
    byId('editId').value = '';
    byId('form-title').textContent = t('form.title');
    setIconLabel(byId('btnSubmit'), 'bi-plus-lg', t('form.submit'));
    byId('btnCancelEdit').hidden = true;
    clearFieldErrors();
    setDefaultDate();
  }

  function beginDelete(id) {
    const record = store.getAll().find(item => item.id === id);
    if (!record) return showStatus(language === 'ms' ? 'Rekod tidak ditemui. Muat semula senarai dan cuba lagi.' : 'Record not found. Refresh the list and try again.', 'error');
    deleteId = id;
    byId('deletePreview').textContent = `${formatRecordDate(record.date)} · ${core.formatCents(record.amountCents)} · ${displayCategory(record.category)}${record.note ? ` · ${record.note}` : ''}`;
    openModal('deleteModal', byId('confirmDelete'));
  }

  function confirmDelete() {
    if (!deleteId) return;
    try {
      store.delete(deleteId);
      deleteId = null;
      closeModal('deleteModal');
      renderAll();
      showStatus(t('delete.success'), 'success');
    } catch (error) {
      showStatus(translateError(error.message), 'error');
    }
  }

  function clearFilters() {
    byId('filterMonth').value = '';
    byId('filterCategory').value = '';
    byId('filterQuery').value = '';
    renderTable();
  }

  function openImportModal() {
    csvImport = null;
    byId('csvFile').value = '';
    byId('csvReplace').checked = false;
    byId('csvPreview').hidden = true;
    byId('csvPreviewSummary').textContent = '';
    byId('csvIssues').replaceChildren();
    byId('confirmCsvImport').disabled = true;
    openModal('importModal', byId('csvFile'));
  }

  async function handleCSVSelect(event) {
    csvImport = null;
    byId('confirmCsvImport').disabled = true;
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      csvImport = core.parseCSV(await file.text());
      updateCSVPreview();
    } catch (error) {
      byId('csvPreview').hidden = false;
      byId('csvPreviewSummary').textContent = translateError(error.message);
      byId('csvIssues').replaceChildren();
      showStatus(error.message, 'error');
    }
  }

  function updateCSVPreview() {
    if (!csvImport) return;
    const replace = byId('csvReplace').checked;
    const valid = csvImport.records.length;
    const rejected = csvImport.rejected.length;
    byId('csvPreview').hidden = false;
    byId('csvPreviewSummary').textContent = t(replace ? 'import.previewReplace' : 'import.previewAdd', { valid, rejected, total: csvImport.totalRows });
    renderIssues(byId('csvIssues'), csvImport.rejected);
    byId('confirmCsvImport').disabled = valid === 0;
  }

  function renderIssues(list, issues) {
    const fragment = document.createDocumentFragment();
    const limit = 8;
    for (const issue of issues.slice(0, limit)) {
      const item = document.createElement('li');
      item.textContent = t('import.rowIssue', { row: issue.row, reason: translateError(issue.reason) });
      fragment.append(item);
    }
    if (issues.length > limit) {
      const rest = document.createElement('li');
      rest.textContent = t('import.moreIssues', { count: issues.length - limit });
      fragment.append(rest);
    }
    list.replaceChildren(fragment);
  }

  function confirmCSVImport() {
    if (!csvImport || !csvImport.records.length) return;
    const replacing = byId('csvReplace').checked;
    if (replacing && !root.confirm(t('import.confirmReplace', { count: csvImport.records.length }))) return;
    try {
      if (replacing) store.replace(csvImport.records);
      else store.append(csvImport.records);
      const accepted = csvImport.records.length;
      const rejected = csvImport.rejected.length;
      csvImport = null;
      closeModal('importModal');
      renderAll();
      showStatus(rejected ? t('import.success', { accepted, rejected }) : t('import.successAll', { count: accepted }), 'success');
    } catch (error) {
      showStatus(error.message, 'error');
    }
  }

  function downloadCSV() {
    const records = store.getAll();
    if (!records.length) return showStatus(t('empty.export'), 'info');
    downloadFile(core.exportCSV(records), `perbelanjaan-${core.localDateString()}.csv`, 'text/csv;charset=utf-8');
    showStatus(t('export.success', { count: records.length }), 'success');
  }

  function downloadBackup() {
    const records = store.getAll();
    const content = core.jsonBackup(records);
    downloadFile(content, `sandaran-perbelanjaan-${core.localDateString()}.json`, 'application/json;charset=utf-8');
    showStatus(t('backup.success', { count: records.length }), 'success');
  }

  function openRestoreModal() {
    jsonRestore = null;
    byId('jsonFile').value = '';
    byId('jsonPreview').hidden = true;
    byId('jsonPreviewSummary').textContent = '';
    byId('jsonIssues').replaceChildren();
    byId('confirmJsonRestore').disabled = true;
    openModal('restoreModal', byId('jsonFile'));
  }

  async function handleJSONSelect(event) {
    jsonRestore = null;
    byId('confirmJsonRestore').disabled = true;
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      jsonRestore = core.parseJSONBackup(await file.text());
      const accepted = jsonRestore.records.length;
      const rejected = jsonRestore.rejected.length;
      byId('jsonPreview').hidden = false;
      byId('jsonPreviewSummary').textContent = t('restore.preview', { accepted, rejected, total: jsonRestore.totalRows });
      renderIssues(byId('jsonIssues'), jsonRestore.rejected);
      byId('confirmJsonRestore').disabled = accepted === 0;
    } catch (error) {
      byId('jsonPreview').hidden = false;
      byId('jsonPreviewSummary').textContent = translateError(error.message);
      byId('jsonIssues').replaceChildren();
      showStatus(error.message, 'error');
    }
  }

  function confirmJSONRestore() {
    if (!jsonRestore || !jsonRestore.records.length) return;
    const count = jsonRestore.records.length;
    if (!root.confirm(t('restore.confirmReplace', { count }))) return;
    try {
      store.replace(jsonRestore.records, { allowRecovery: true });
      jsonRestore = null;
      closeModal('restoreModal');
      renderAll();
      showStatus(t('restore.success', { count }), 'success');
    } catch (error) {
      showStatus(error.message, 'error');
    }
  }

  function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function openModal(id, focusTarget) {
    const modal = byId(id);
    if (!modal) return;
    if (currentModal && currentModal !== id) closeModal(currentModal);
    currentModal = id;
    returnFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      modal.classList.add('show');
      (focusTarget || modal.querySelector('button, input, select, [tabindex="-1"]'))?.focus();
    });
  }

  function closeModal(id) {
    const modal = byId(id);
    if (!modal || modal.hidden) return;
    modal.classList.remove('show');
    window.setTimeout(() => {
      modal.hidden = true;
      if (currentModal === id) {
        currentModal = null;
        document.body.classList.remove('modal-open');
        if (returnFocus?.isConnected) returnFocus.focus();
        returnFocus = null;
      }
    }, 180);
  }

  function handleModalKeys(event) {
    if (!currentModal) return;
    const modal = byId(currentModal);
    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal(currentModal);
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), [href], [tabindex]:not([tabindex="-1"])')]
      .filter(element => !element.hidden && element.getAttribute('aria-hidden') !== 'true');
    if (!focusable.length) {
      event.preventDefault();
      modal.querySelector('.modal')?.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
})(window);
