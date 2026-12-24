import { removeBackground } from 'https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.5/+esm';

/* ============ NAVIGASI TAB ============ */
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('aktif'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('aktif'));
    tab.classList.add('aktif');
    document.getElementById('tab-' + tab.dataset.tab).classList.add('aktif');
  });
});

/* ============ HELPER ============ */
function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

/* ============ FITUR 1: GANTI BACKGROUND ============ */
const fotoBgInput = document.getElementById('fotoBgInput');
const btnBg = document.getElementById('btnBg');
const statusBg = document.getElementById('statusBg');
const canvasBg = document.getElementById('canvasBg');
const downloadBg = document.getElementById('downloadBg');
const tombolWarna = document.querySelectorAll('.warna button');

let warnaDipilih = '#d32f2f';
let fileBg = null;

tombolWarna.forEach(btn => {
  btn.addEventListener('click', () => {
    tombolWarna.forEach(b => b.classList.remove('aktif'));
    btn.classList.add('aktif');
    warnaDipilih = btn.dataset.warna;
  });
});

fotoBgInput.addEventListener('change', e => {
  fileBg = e.target.files[0];
  btnBg.disabled = !fileBg;
  statusBg.textContent = fileBg ? 'Foto siap diproses.' : 'Pilih foto dulu...';
});

btnBg.addEventListener('click', async () => {
  if (!fileBg) return;
  btnBg.disabled = true;
  statusBg.textContent = '⏳ Menghapus background... (10-30 detik)';
  try {
    const blobTanpaBg = await removeBackground(fileBg);
    const imgAsli = await loadImage(URL.createObjectURL(fileBg));
    const imgTanpaBg = await loadImage(URL.createObjectURL(blobTanpaBg));

    canvasBg.width = imgAsli.width;
    canvasBg.height = imgAsli.height;
    const ctx = canvasBg.getContext('2d');
    ctx.fillStyle = warnaDipilih;
    ctx.fillRect(0, 0, canvasBg.width, canvasBg.height);
    ctx.drawImage(imgTanpaBg, 0, 0, canvasBg.width, canvasBg.height);

    canvasBg.style.display = 'block';
    downloadBg.style.display = 'inline-block';
    downloadBg.href = canvasBg.toDataURL('image/png');
    statusBg.textContent = '✅ Selesai! Klik Download.';
  } catch (err) {
    console.error(err);
    statusBg.textContent = '❌ Gagal: ' + err.message;
  } finally {
    btnBg.disabled = false;
  }
});

/* ============ FITUR 2 & 3: RESIZE + KOMPRES ============ */
const fotoResizeInput = document.getElementById('fotoResizeInput');
const btnResize = document.getElementById('btnResize');
const statusResize = document.getElementById('statusResize');
const canvasResize = document.getElementById('canvasResize');
const downloadResize = document.getElementById('downloadResize');

let fileResize = null;
fotoResizeInput.addEventListener('change', e => {
  fileResize = e.target.files[0];
  btnResize.disabled = !fileResize;
  statusResize.textContent = fileResize ? 'Foto siap diproses.' : 'Pilih foto dulu...';
});

btnResize.addEventListener('click', async () => {
  if (!fileResize) return;
  btnResize.disabled = true;
  statusResize.textContent = '⏳ Memproses...';
  try {
    const ukuran = document.getElementById('ukuranFoto').value.split('x');
    const lebar = parseInt(ukuran[1]);
    const tinggi = parseInt(ukuran[2]);
    const targetKB = parseInt(document.getElementById('targetKB').value);

    const img = await loadImage(URL.createObjectURL(fileResize));
    canvasResize.width = lebar;
    canvasResize.height = tinggi;
    const ctx = canvasResize.getContext('2d');
    ctx.drawImage(img, 0, 0, lebar, tinggi);

    // Cari kualitas terbaik di bawah targetKB
    let kualitas = 0.9;
    let dataUrl = canvasResize.toDataURL('image/jpeg', kualitas);
    while (dataUrl.length / 1024 > targetKB && kualitas > 0.1) {
      kualitas -= 0.1;
      dataUrl = canvasResize.toDataURL('image/jpeg', kualitas);
    }

    canvasResize.style.display = 'block';
    downloadResize.style.display = 'inline-block';
    downloadResize.href = dataUrl;
    statusResize.textContent = `✅ Selesai! (~${Math.round(dataUrl.length / 1024)} KB)`;
  } catch (err) {
    statusResize.textContent = '❌ Gagal: ' + err.message;
  } finally {
    btnResize.disabled = false;
  }
});

/* ============ FITUR 4: GABUNG FOTO JADI 1 LEMBAR ============ */
const fotoGabungInput = document.getElementById('fotoGabungInput');
const btnGabung = document.getElementById('btnGabung');
const statusGabung = document.getElementById('statusGabung');
const canvasGabung = document.getElementById('canvasGabung');
const downloadGabung = document.getElementById('downloadGabung');

let filesGabung = [];
fotoGabungInput.addEventListener('change', e => {
  filesGabung = Array.from(e.target.files).slice(0, 9);
  btnGabung.disabled = filesGabung.length === 0;
  statusGabung.textContent = filesGabung.length ? `${filesGabung.length} foto dipilih.` : 'Pilih beberapa foto...';
});

btnGabung.addEventListener('click', async () => {
  if (filesGabung.length === 0) return;
  btnGabung.disabled = true;
  statusGabung.textContent = '⏳ Menggabung...';
  try {
    const kolom = 3;
    const baris = Math.ceil(filesGabung.length / kolom);
    const cellW = 300, cellH = 400;
    canvasGabung.width = kolom * cellW;
    canvasGabung.height = baris * cellH;
    const ctx = canvasGabung.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvasGabung.width, canvasGabung.height);

    for (let i = 0; i < filesGabung.length; i++) {
      const img = await loadImage(URL.createObjectURL(filesGabung[i]));
      const x = (i % kolom) * cellW;
      const y = Math.floor(i / kolom) * cellH;
      ctx.drawImage(img, x, y, cellW, cellH);
    }

    canvasGabung.style.display = 'block';
    downloadGabung.style.display = 'inline-block';
    downloadGabung.href = canvasGabung.toDataURL('image/jpeg', 0.9);
    statusGabung.textContent = '✅ Selesai! Klik Download.';
  } catch (err) {
    statusGabung.textContent = '❌ Gagal: ' + err.message;
  } finally {
    btnGabung.disabled = false;
  }
});

/* ============ FITUR 5: FOTO KE PDF ============ */
const fotoPdfInput = document.getElementById('fotoPdfInput');
const btnPdf = document.getElementById('btnPdf');
const statusPdf = document.getElementById('statusPdf');
let filesPdf = [];

fotoPdfInput.addEventListener('change', e => {
  filesPdf = Array.from(e.target.files);
  btnPdf.disabled = filesPdf.length === 0;
  statusPdf.textContent = filesPdf.length ? `${filesPdf.length} foto dipilih.` : 'Pilih foto...';
});

btnPdf.addEventListener('click', async () => {
  if (filesPdf.length === 0) return;
  btnPdf.disabled = true;
  statusPdf.textContent = '⏳ Membuat PDF...';
  try {
    // Pakai jsPDF dari CDN (dimuat dinamis)
    const { jsPDF } = await import('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/+esm');
    const pdf = new jsPDF();
    for (let i = 0; i < filesPdf.length; i++) {
      const img = await loadImage(URL.createObjectURL(filesPdf[i]));
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const ratio = Math.min((pageW - 20) / img.width, (pageH - 20) / img.height);
      const w = img.width * ratio;
      const h = img.height * ratio;
      if (i > 0) pdf.addPage();
      pdf.addImage(img, 'JPEG', (pageW - w) / 2, (pageH - h) / 2, w, h);
    }
    pdf.save('foto-pelajar.pdf');
    statusPdf.textContent = '✅ PDF berhasil dibuat & diunduh!';
  } catch (err) {
    statusPdf.textContent = '❌ Gagal: ' + err.message;
  } finally {
    btnPdf.disabled = false;
  }
});

/* ============ FITUR 6: CATATAN ============ */
const catatan = document.getElementById('catatan');
const btnSimpanCatatan = document.getElementById('btnSimpanCatatan');
const statusCatatan = document.getElementById('statusCatatan');

catatan.value = localStorage.getItem('catatanPelajar') || '';
btnSimpanCatatan.addEventListener('click', () => {
  localStorage.setItem('catatanPelajar', catatan.value);
  statusCatatan.textContent = '✅ Catatan tersimpan!';
  setTimeout(() => statusCatatan.textContent = '', 2000);
});

/* ============ FITUR 7: TO-DO ============ */
const todoInput = document.getElementById('todoInput');
const btnTambahTodo = document.getElementById('btnTambahTodo');
const todoList = document.getElementById('todoList');

let todos = JSON.parse(localStorage.getItem('todoPelajar') || '[]');

function renderTodo() {
  todoList.innerHTML = '';
  todos.forEach((t, i) => {
    const li = document.createElement('li');
    if (t.done) li.classList.add('done');
    li.innerHTML = `<span>${t.text}</span><button data-i="${i}">Hapus</button>`;
    li.querySelector('span').addEventListener('click', () => {
      todos[i].done = !todos[i].done;
      saveTodo();
    });
    li.querySelector('button').addEventListener('click', () => {
      todos.splice(i, 1);
      saveTodo();
    });
    todoList.appendChild(li);
  });
}

function saveTodo() {
  localStorage.setItem('todoPelajar', JSON.stringify(todos));
  renderTodo();
}

btnTambahTodo.addEventListener('click', () => {
  const val = todoInput.value.trim();
  if (!val) return;
  todos.push({ text: val, done: false });
  todoInput.value = '';
  saveTodo();
});

renderTodo();

/* ============ FITUR 8: KALKULATOR NILAI ============ */
const nilaiInput = document.getElementById('nilaiInput');
const btnHitungNilai = document.getElementById('btnHitungNilai');
const hasilNilai = document.getElementById('hasilNilai');

btnHitungNilai.addEventListener('click', () => {
  const arr = nilaiInput.value.split(',').map(n => parseFloat(n.trim())).filter(n => !isNaN(n));
  if (arr.length === 0) {
    hasilNilai.textContent = '❌ Masukkan angka yang valid, pisahkan dengan koma.';
    return;
  }
  const rata = arr.reduce((a, b) => a + b, 0) / arr.length;
  hasilNilai.textContent = `📊 Rata-rata: ${rata.toFixed(2)} (dari ${arr.length} nilai)`;
});

/* ============ FITUR 9: TIMER POMODORO ============ */
const timerDisplay = document.getElementById('timerDisplay');
const btnStartTimer = document.getElementById('btnStartTimer');
const btnResetTimer = document.getElementById('btnResetTimer');

let timerInterval = null;
let sisaDetik = 25 * 60;
let jalan = false;

function updateTimerDisplay() {
  const m = Math.floor(sisaDetik / 60).toString().padStart(2, '0');
  const s = (sisaDetik % 60).toString().padStart(2, '0');
  timerDisplay.textContent = `${m}:${s}`;
}

btnStartTimer.addEventListener('click', () => {
  if (jalan) return;
  jalan = true;
  btnStartTimer.textContent = 'Berjalan...';
  timerInterval = setInterval(() => {
    if (sisaDetik > 0) {
      sisaDetik--;
      updateTimerDisplay();
    } else {
      clearInterval(timerInterval);
      jalan = false;
      btnStartTimer.textContent = 'Mulai';
      alert('⏰ Waktu belajar selesai! Istirahat 5 menit.');
    }
  }, 1000);
});

btnResetTimer.addEventListener('click', () => {
  clearInterval(timerInterval);
  jalan = false;
  sisaDetik = 25 * 60;
  updateTimerDisplay();
  btnStartTimer.textContent = 'Mulai';
});

updateTimerDisplay();

/* ============ FITUR 10: KONVERTER SATUAN ============ */
const nilaiKonversi = document.getElementById('nilaiKonversi');
const arahKonversi = document.getElementById('arahKonversi');
const btnKonversi = document.getElementById('btnKonversi');
const hasilKonversi = document.getElementById('hasilKonversi');

btnKonversi.addEventListener('click', () => {
  const v = parseFloat(nilaiKonversi.value);
  if (isNaN(v)) {
    hasilKonversi.textContent = '❌ Masukkan angka yang valid.';
    return;
  }
  const arah = arahKonversi.value;
  let hasil = 0, label = '';
  switch (arah) {
    case '1': hasil = v * 100; label = `${v} m = ${hasil} cm`; break;
    case '2': hasil = v / 100; label = `${v} cm = ${hasil} m`; break;
    case '3': hasil = v * 1000; label = `${v} kg = ${hasil} gram`; break;
    case '4': hasil = v / 1000; label = `${v} gram = ${hasil} kg`; break;
    case '5': hasil = (v * 9/5) + 32; label = `${v}°C = ${hasil.toFixed(1)}°F`; break;
    case '6': hasil = (v - 32) * 5/9; label = `${v}°F = ${hasil.toFixed(1)}°C`; break;
  }
  hasilKonversi.textContent = `🔄 ${label}`;
});
