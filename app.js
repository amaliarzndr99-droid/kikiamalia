'use strict';

const today = new Date();
const dateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const todayId = dateKey(today).replaceAll('-', '').slice(2);
const yesterday = new Date(today.getTime() - 86400000);
const yesterdayId = dateKey(yesterday).replaceAll('-', '').slice(2);
const demoPatients = [
  { id: `PX-${todayId}-001`, name: 'Pasien Contoh 01', birthDate: '1992-03-14', gender: 'Perempuan', phone: '', complaint: 'Pemeriksaan rutin', status: 'Menunggu', createdAt: dateKey(today) },
  { id: `PX-${todayId}-002`, name: 'Pasien Contoh 02', birthDate: '1985-08-22', gender: 'Laki-laki', phone: '', complaint: 'Konsultasi kesehatan', status: 'Dilayani', createdAt: dateKey(today) },
  { id: `PX-${yesterdayId}-003`, name: 'Pasien Contoh 03', birthDate: '2001-11-09', gender: 'Perempuan', phone: '', complaint: 'Kontrol lanjutan', status: 'Selesai', createdAt: dateKey(yesterday) },
  { id: `PX-${yesterdayId}-004`, name: 'Pasien Contoh 04', birthDate: '1978-06-30', gender: 'Laki-laki', phone: '', complaint: 'Pemeriksaan umum', status: 'Menunggu', createdAt: dateKey(yesterday) },
];
let patients = [...demoPatients];
let nextPatientNumber = patients.length + 1;
let toastTimer;

const tableBody = document.querySelector('#patient-table-body');
const searchInput = document.querySelector('#search-input');
const statusFilter = document.querySelector('#status-filter');
const emptyState = document.querySelector('#empty-state');
const patientCount = document.querySelector('#patient-count');
const dialog = document.querySelector('#patient-dialog');
const form = document.querySelector('#patient-form');
const formError = document.querySelector('#form-error');
const toast = document.querySelector('#toast');
const todayLabel = document.querySelector('#today-label');

const formatDate = (value) => {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(year, month - 1, day));
};

const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase();

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

function updateStats() {
  document.querySelector('#total-patients').textContent = patients.length;
  document.querySelector('#today-patients').textContent = patients.filter((patient) => patient.createdAt === dateKey(today)).length;
  document.querySelector('#waiting-patients').textContent = patients.filter((patient) => patient.status === 'Menunggu').length;
  document.querySelector('#done-patients').textContent = patients.filter((patient) => patient.status === 'Selesai').length;
  document.querySelector('#nav-count').textContent = patients.length;
}

function renderPatients() {
  const query = searchInput.value.trim().toLocaleLowerCase('id-ID');
  const status = statusFilter.value;
  const visiblePatients = patients.filter((patient) => {
    const matchesQuery = `${patient.name} ${patient.id} ${patient.complaint}`.toLocaleLowerCase('id-ID').includes(query);
    return matchesQuery && (status === 'all' || patient.status === status);
  });

  tableBody.replaceChildren();
  visiblePatients.forEach((patient, index) => {
    const row = document.createElement('tr');
    const patientCell = document.createElement('td');
    const identity = document.createElement('div');
    identity.className = 'patient-cell';
    const avatar = document.createElement('span');
    avatar.className = 'patient-avatar';
    const avatarColors = [['#eaf0ff', '#567ce0'], ['#e9f7f2', '#42a886'], ['#fff2e8', '#d98d51'], ['#f1edff', '#8a76ce']];
    avatar.style.backgroundColor = avatarColors[index % avatarColors.length][0];
    avatar.style.color = avatarColors[index % avatarColors.length][1];
    avatar.textContent = initials(patient.name);
    const patientName = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'patient-name';
    name.textContent = patient.name;
    const meta = document.createElement('div');
    meta.className = 'patient-meta';
    meta.textContent = patient.gender;
    patientName.append(name, meta);
    identity.append(avatar, patientName);
    patientCell.append(identity);

    const idCell = document.createElement('td');
    idCell.className = 'patient-id';
    idCell.textContent = patient.id;
    const complaintCell = document.createElement('td');
    complaintCell.textContent = patient.complaint;
    const dateCell = document.createElement('td');
    dateCell.textContent = formatDate(patient.createdAt);
    const statusCell = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `status-badge status-${patient.status.toLocaleLowerCase('id-ID')}`;
    badge.textContent = patient.status;
    statusCell.append(badge);
    const actionCell = document.createElement('td');
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '×';
    deleteButton.setAttribute('aria-label', `Hapus ${patient.name}`);
    deleteButton.addEventListener('click', () => {
      patients = patients.filter((item) => item.id !== patient.id);
      renderPatients();
      showToast('Data pasien dihapus dari sesi demo.');
    });
    actionCell.append(deleteButton);
    row.append(patientCell, idCell, complaintCell, dateCell, statusCell, actionCell);
    tableBody.append(row);
  });

  emptyState.hidden = visiblePatients.length > 0;
  patientCount.textContent = `Menampilkan ${visiblePatients.length} dari ${patients.length} pasien`;
  updateStats();
}

function closeDialog() {
  dialog.close();
  form.reset();
  formError.hidden = true;
  formError.textContent = '';
}

document.querySelector('#open-form').addEventListener('click', () => {
  form.elements.birthDate.max = dateKey(today);
  dialog.showModal();
  form.elements.name.focus();
});
document.querySelector('#close-form').addEventListener('click', closeDialog);
document.querySelector('#cancel-form').addEventListener('click', closeDialog);
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) closeDialog();
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  const name = String(data.get('name')).trim();
  const birthDate = String(data.get('birthDate'));
  const complaint = String(data.get('complaint')).trim();
  if (!name || !complaint || birthDate > dateKey(today)) {
    formError.textContent = birthDate > dateKey(today) ? 'Tanggal lahir tidak boleh di masa depan.' : 'Nama dan keluhan wajib diisi.';
    formError.hidden = false;
    return;
  }

  patients.unshift({
    id: `PX-${todayId}-${String(nextPatientNumber++).padStart(3, '0')}`,
    name,
    birthDate,
    gender: String(data.get('gender')),
    phone: String(data.get('phone')).trim(),
    complaint,
    status: String(data.get('status')),
    createdAt: dateKey(today),
  });
  searchInput.value = '';
  statusFilter.value = 'all';
  renderPatients();
  closeDialog();
  showToast('Pasien berhasil ditambahkan ke sesi demo.');
});
searchInput.addEventListener('input', renderPatients);
statusFilter.addEventListener('change', renderPatients);

const hour = today.getHours();
const greeting = hour < 11 ? 'pagi' : hour < 15 ? 'siang' : hour < 19 ? 'sore' : 'malam';
document.querySelector('#page-title').firstChild.textContent = `Selamat ${greeting}, Admin `;
document.querySelector('#today-label').textContent = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(today);
document.querySelector('#current-year').textContent = today.getFullYear();
renderPatients();
