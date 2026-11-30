const STORAGE_KEY = 'expenses';
const CATEGORIES = [
  { value: 'Makanan', label: '🍔 Makanan', color: '#ef4444' },
  { value: 'Pengangkutan', label: '🚌 Pengangkutan', color: '#f97316' },
  { value: 'Kebajikan', label: '🏥 Kebajikan', color: '#22c55e' },
  { value: 'Hiburan', label: '🎮 Hiburan', color: '#8b5cf6' },
  { value: 'Belian', label: '🛍️ Belian', color: '#ec4899' },
  { value: 'Lain-lain', label: '📦 Lain-lain', color: '#6b7280' }
];

let expenses = [];
let editId = null;
let deleteId = null;

const categoryColors = {};
CATEGORIES.forEach(c => categoryColors[c.value] = c.color);

document.addEventListener('DOMContentLoaded', async () => {
  await loadData();
  initEventListeners();
  populateMonthOptions();
  renderAll();
  setDefaultDate();
});

async function loadData() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      expenses = JSON.parse(stored);
      expenses.forEach(e => {
        if (!e.id) e.id = crypto.randomUUID();
        if (!e.createdAt) e.createdAt = new Date().toISOString();
      });
    } catch (e) {
      console.error('Failed to parse stored data:', e);
      expenses = [];
    }
  } else {
    try {
      const response = await fetch('data/expenses.json');
      if (response.ok) {
        expenses = await response.json();
      }
    } catch (e) {
      console.log('No sample data found, starting empty');
      expenses = [];
    }
  }
  saveData();
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

function initEventListeners() {
  document.getElementById('expenseForm').addEventListener('submit', handleSubmit);
  document.getElementById('btnCancelEdit').addEventListener('click', cancelEdit);
  document.getElementById('filterMonth').addEventListener('change', renderAll);
  document.getElementById('filterCategory').addEventListener('change', renderAll);
  document.getElementById('btnClearFilter').addEventListener('click', clearFilters);
  document.getElementById('breakdownMonth').addEventListener('change', renderCategoryBreakdown);
  document.getElementById('btnExport').addEventListener('click', exportCSV);
  document.getElementById('btnImport').addEventListener('click', () => {
    document.getElementById('fileImport').click();
  });
  document.getElementById('fileImport').addEventListener('change', handleFileImport);
  document.getElementById('btnConfirmImport').addEventListener('click', confirmImport);
  document.getElementById('btnConfirmDelete').addEventListener('click', confirmDelete);

  document.getElementById('importFile').addEventListener('change', handleImportPreview);
  document.getElementById('importReplace').addEventListener('change', handleImportPreview);

  document.querySelectorAll('[data-dismiss]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.dismiss));
  });

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal(overlay.id);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.show').forEach(m => closeModal(m.id));
    }
  });
}

function setDefaultDate() {
  document.getElementById('inputDate').value = new Date().toISOString().split('T')[0];
}

function populateMonthOptions() {
  const months = getAvailableMonths();
  const filterMonth = document.getElementById('filterMonth');
  const breakdownMonth = document.getElementById('breakdownMonth');

  const currentFilterMonth = filterMonth.value;
  const currentBreakdownMonth = breakdownMonth.value;

  filterMonth.innerHTML = '<option value="">Semua Bulan</option>';
  breakdownMonth.innerHTML = '';

  months.forEach(m => {
    const opt1 = new Option(m.label, m.value);
    const opt2 = new Option(m.label, m.value);
    filterMonth.add(opt1);
    breakdownMonth.add(opt2);
  });

  const currentMonth = new Date().toISOString().slice(0, 7);
  if (months.some(m => m.value === currentMonth)) {
    breakdownMonth.value = currentMonth;
  } else if (months.length > 0) {
    breakdownMonth.value = months[0].value;
  }

  filterMonth.value = currentFilterMonth;
  populateCategoryFilter();
}

function getAvailableMonths() {
  const months = new Set();
  expenses.forEach(e => {
    const month = e.date.slice(0, 7);
    months.add(month);
  });
  const current = new Date().toISOString().slice(0, 7);
  months.add(current);
  return Array.from(months).sort((a, b) => b.localeCompare(a)).map(v => ({
    value: v,
    label: formatMonthLabel(v)
  }));
}

function formatMonthLabel(ym) {
  const [y, m] = ym.split('-');
  const names = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
  return `${names[parseInt(m) - 1]} ${y}`;
}

function populateCategoryFilter() {
  const filterCategory = document.getElementById('filterCategory');
  const currentValue = filterCategory.value;
  filterCategory.innerHTML = '<option value="">Semua Kategori</option>';
  const categories = [...new Set(expenses.map(e => e.category))].sort();
  categories.forEach(c => {
    const opt = new Option(c, c);
    filterCategory.add(opt);
  });
  filterCategory.value = currentValue;
}

function getFilteredExpenses() {
  const month = document.getElementById('filterMonth').value;
  const category = document.getElementById('filterCategory').value;
  return expenses.filter(e => {
    const matchMonth = !month || e.date.startsWith(month);
    const matchCategory = !category || e.category === category;
    return matchMonth && matchCategory;
  }).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}

function renderAll() {
  renderTable();
  renderStats();
  renderCategoryBreakdown();
  populateMonthOptions();
  populateCategoryFilter();
}

function renderTable() {
  const filtered = getFilteredExpenses();
  const tbody = document.getElementById('expenseBody');
  const emptyState = document.getElementById('emptyState');
  const table = document.getElementById('expenseTable');

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    table.style.display = 'none';
    emptyState.style.display = 'block';
    emptyState.hidden = false;
    return;
  }

  table.style.display = 'table';
  emptyState.style.display = 'none';
  emptyState.hidden = true;

  tbody.innerHTML = filtered.map(e => `
    <tr data-id="${e.id}">
      <td>${formatDate(e.date)}</td>
      <td class="amount">RM ${e.amount.toFixed(2)}</td>
      <td><span class="badge" style="background: ${categoryColors[e.category]}">${e.category}</span></td>
      <td class="note-cell">${escapeHtml(e.note || '-')}</td>
      <td class="actions-cell">
        <button class="action-btn edit" onclick="editExpense('${e.id}')" aria-label="Ubah rekod ${escapeHtml(e.category)} RM ${e.amount.toFixed(2)}" title="Ubah">
          <i class="bi bi-pencil"></i>
        </button>
        <button class="action-btn delete" onclick="deleteExpense('${e.id}')" aria-label="Padam rekod ${escapeHtml(e.category)} RM ${e.amount.toFixed(2)}" title="Padam">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-');
  return `${parseInt(d)}/${parseInt(m)}/${y}`;
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, c => ({ '&': '&', '<': '<', '>': '>', '"': '"', "'": ''' }[c]));
}

function renderStats() {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const monthlyTotal = expenses
    .filter(e => e.date.startsWith(currentMonth))
    .reduce((sum, e) => sum + e.amount, 0);

  const allTotal = expenses.reduce((sum, e) => sum + e.amount, 0);
  const activeCategories = new Set(expenses.map(e => e.category)).size;

  document.getElementById('totalMonthly').textContent = `RM ${monthlyTotal.toFixed(2)}`;
  document.getElementById('totalAll').textContent = `RM ${allTotal.toFixed(2)}`;
  document.getElementById('categoryCount').textContent = activeCategories;
  document.getElementById('recordCount').textContent = expenses.length;
}

function renderCategoryBreakdown() {
  const month = document.getElementById('breakdownMonth').value;
  const container = document.getElementById('categoryList');
  const emptyState = document.getElementById('breakdownEmpty');

  const monthExpenses = expenses.filter(e => e.date.startsWith(month));
  if (monthExpenses.length === 0) {
    container.innerHTML = '<p class="empty-state" id="breakdownEmpty">Tiada data untuk bulan ini</p>';
    return;
  }

  const totals = {};
  let grandTotal = 0;
  monthExpenses.forEach(e => {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
    grandTotal += e.amount;
  });

  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);

  container.innerHTML = sorted.map(([cat, amount]) => {
    const percent = ((amount / grandTotal) * 100).toFixed(1);
    const color = categoryColors[cat] || '#6b7280';
    return `
      <div class="category-row" role="listitem">
        <div class="category-info">
          <span class="category-dot" style="background: ${color}" aria-hidden="true"></span>
          <span class="category-name">${cat}</span>
        </div>
        <div class="category-meta">
          <span class="category-amount mono">RM ${amount.toFixed(2)}</span>
          <span class="category-percent">${percent}%</span>
        </div>
      </div>
    `;
  }).join('');
}

function handleSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('editId').value;
  const date = document.getElementById('inputDate').value;
  const amount = parseFloat(document.getElementById('inputAmount').value);
  const category = document.getElementById('inputCategory').value;
  const note = document.getElementById('inputNote').value.trim();

  if (!date || isNaN(amount) || !category) return;

  if (id) {
    const idx = expenses.findIndex(x => x.id === id);
    if (idx !== -1) {
      expenses[idx] = { ...expenses[idx], date, amount, category, note };
    }
  } else {
    expenses.unshift({
      id: crypto.randomUUID(),
      date,
      amount,
      category,
      note,
      createdAt: new Date().toISOString()
    });
  }

  saveData();
  resetForm();
  renderAll();
}

function editExpense(id) {
  const expense = expenses.find(e => e.id === id);
  if (!expense) return;

  document.getElementById('editId').value = expense.id;
  document.getElementById('inputDate').value = expense.date;
  document.getElementById('inputAmount').value = expense.amount;
  document.getElementById('inputCategory').value = expense.category;
  document.getElementById('inputNote').value = expense.note || '';

  document.getElementById('form-title').innerHTML = '<i class="bi bi-pencil-square"></i> Ubah Rekod';
  document.getElementById('btnSubmit').innerHTML = '<i class="bi bi-check-lg"></i> Kemaskini';
  document.getElementById('btnCancelEdit').style.display = 'inline-flex';
  document.getElementById('form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function cancelEdit() {
  resetForm();
}

function resetForm() {
  document.getElementById('expenseForm').reset();
  document.getElementById('editId').value = '';
  document.getElementById('form-title').innerHTML = '<i class="bi bi-plus-circle"></i> Tambah Rekod';
  document.getElementById('btnSubmit').innerHTML = '<i class="bi bi-check-lg"></i> Simpan';
  document.getElementById('btnCancelEdit').style.display = 'none';
  setDefaultDate();
}

function deleteExpense(id) {
  const expense = expenses.find(e => e.id === id);
  if (!expense) return;

  deleteId = id;
  document.getElementById('deletePreview').textContent = `${formatDate(expense.date)}  •  RM ${expense.amount.toFixed(2)}  •  ${expense.category}`;
  openModal('deleteModal');
}

function confirmDelete() {
  if (deleteId) {
    expenses = expenses.filter(e => e.id !== deleteId);
    saveData();
    renderAll();
    deleteId = null;
  }
  closeModal('deleteModal');
}

function clearFilters() {
  document.getElementById('filterMonth').value = '';
  document.getElementById('filterCategory').value = '';
  renderAll();
}

function exportCSV() {
  if (expenses.length === 0) {
    alert('Tiada data untuk dieksport.');
    return;
  }

  const headers = ['ID', 'Tarikh', 'Jumlah', 'Kategori', 'Nota', 'Dicipta'];
  const rows = expenses.map(e => [
    e.id,
    e.date,
    e.amount.toFixed(2),
    e.category,
    `"${(e.note || '').replace(/"/g, '""')}"`,
    e.createdAt
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `perbelanjaan-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

let importData = null;

function handleFileImport(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const text = event.target.result;
      importData = parseCSV(text);
      if (importData.length === 0) {
        alert('Fail CSV tiada data yang sah.');
        return;
      }
      document.getElementById('importPreview').innerHTML = `Akan import <strong>${importData.length}</strong> rekod.`;
      document.getElementById('importPreview').classList.remove('d-none');
      openModal('importModal');
    } catch (err) {
      alert('Ralat membaca fail: ' + err.message);
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}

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
      id: crypto.randomUUID(),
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

function handleImportPreview() {
  if (!importData) return;
  const replace = document.getElementById('importReplace').checked;
  document.getElementById('importPreview').innerHTML =
    `${replace ? 'Akan menggantikan' : 'Akan menambah'} <strong>${importData.length}</strong> rekod.`;
  document.getElementById('importPreview').classList.remove('d-none');
}

function confirmImport() {
  if (!importData) return;
  const replace = document.getElementById('importReplace').checked;
  if (replace) {
    expenses = importData;
  } else {
    expenses = [...importData, ...expenses];
  }
  saveData();
  importData = null;
  document.getElementById('importFile').value = '';
  document.getElementById('importReplace').checked = false;
  document.getElementById('importPreview').classList.add('d-none');
  closeModal('importModal');
  renderAll();
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('show'));
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.remove('show');
    modal.addEventListener('transitionend', () => {
      modal.hidden = true;
      document.body.style.overflow = '';
    }, { once: true });
  }
}

window.editExpense = editExpense;
window.deleteExpense = deleteExpense;