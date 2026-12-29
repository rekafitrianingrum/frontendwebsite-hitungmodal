const $ = id => document.getElementById(id);
const ambil = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const simpan = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const rp = n => (n < 0 ? '-' : '') + 'Rp' + Math.abs(Math.round(n)).toLocaleString('id-ID');
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const baris = (a, b) => `<div class="baris"><span>${a}</span><b>${b}</b></div>`;
const kotak = isi => `<div class="kotak">${isi}</div>`;
const tombol = (teks, aksi) => `<button onclick="${aksi}">${teks}</button>`;

const D = { alat: 3000000, punya: 3000000, unit: 500, harga: 8000, bahan: 4000, tetap: 1000000, bagi: 0, ingin: 1000000, ...ambil('data', {}) };
const P = { tarif: 0.5, bebas: 500000000, ...ambil('pajak', {}) };
const label = { alat: 'Harga alat (Rp)', punya: 'Uang yang sudah punya (Rp)', unit: 'Terjual sebulan (pcs)', harga: 'Harga jual per pcs (Rp)', bahan: 'Bahan per pcs (Rp)', tetap: 'Biaya bulanan (Rp)', bagi: 'Bagi hasil pemodal (%)', ingin: 'Ingin laba sebulan (Rp)' };

function hitung(x = D, unit = x.unit) {
  const omzet = unit * x.harga, modalBahan = unit * x.bahan;
  const pajak = Math.max(0, omzet * 12 - P.bebas) * P.tarif / 100 / 12;
  const sisa = omzet - modalBahan - x.tetap - pajak;
  const laba = sisa - Math.max(0, sisa) * Math.min(x.bagi, 100) / 100;
  return { omzet, modalBahan, pajak, laba, siap: x.alat + (modalBahan + x.tetap) * 1.1 };
}
const balik = laba => laba > 0 ? 'Bulan ke-' + Math.ceil(D.alat / laba) : 'Belum bisa balik modal';

function form(kunci, hasil) {
  $('isi').innerHTML = kotak(kunci.map(k => `<label>${label[k]}<input type="number" min="0" data-k="${k}" value="${D[k]}"></label>`).join('')) + '<div class="kotak" id="hasil"></div>';
  const tampil = () => $('hasil').innerHTML = hasil();
  document.querySelectorAll('[data-k]').forEach(e => e.oninput = () => {
    D[e.dataset.k] = Math.max(0, Number(e.value));
    simpan('data', D);
    tampil();
  });
  tampil();
}

const nama = new URLSearchParams(location.search).get('f');
const buka = () => halaman[nama]();
function tambah(k, item) { simpan(k, [...ambil(k, []), item]); buka(); }
function hapus(k, i) { const d = ambil(k, []); d.splice(i, 1); simpan(k, d); buka(); }
function pakaiHarga(h) { D.harga = h; simpan('data', D); alert('Harga disimpan.'); }

const jenis = {
  Kuliner: { alat: 3000000, unit: 500, harga: 8000, bahan: 4000, tetap: 1000000 },
  Dagang: { alat: 2000000, unit: 300, harga: 15000, bahan: 11000, tetap: 600000 },
  Jasa: { alat: 4000000, unit: 200, harga: 15000, bahan: 3000, tetap: 1200000 },
  Produksi: { alat: 2500000, unit: 400, harga: 10000, bahan: 6000, tetap: 700000 },
  Tani: { alat: 1500000, unit: 50, harga: 20000, bahan: 5000, tetap: 300000 }
};
function pilih(j) { Object.assign(D, jenis[j]); simpan('data', D); alert('Contoh angka ' + j + ' sudah dipakai.'); }

const halaman = {
  'Akun': () => {
    const n = localStorage.getItem('sesi');
    $('isi').innerHTML = kotak(n ? `<p>Halo, <b>${esc(n)}</b></p>` + tombol('Keluar', "localStorage.removeItem('sesi'); buka()") : '<p>Belum masuk.</p><a href="index.html">Daftar atau masuk di beranda</a>');
  },
  'Pilih Jenis Usaha': () => {
    $('isi').innerHTML = kotak(Object.keys(jenis).map(j => tombol(j, `pilih('${j}')`)).join(''));
  },
  'Kalkulator Modal': () => form(['alat', 'punya', 'unit', 'bahan', 'tetap'], () => {
    const h = hitung();
    return baris('Modal harus disiapkan', rp(h.siap)) + baris('Masih kurang', rp(Math.max(0, h.siap - D.punya)));
  }),
  'Harga Jual': () => form(['bahan', 'unit', 'tetap', 'ingin'], () => {
    if (!D.unit) return 'Isi jumlah terjual dulu.';
    const s = Math.ceil((D.bahan + (D.tetap + D.ingin) / D.unit) / 500) * 500;
    return baris('Saran harga jual', rp(s)) + '<p>Belum termasuk pajak dan bagi hasil.</p>' + tombol('Pakai harga ini', `pakaiHarga(${s})`);
  }),
  'Uang Bersih': () => form(['unit', 'harga', 'bahan', 'tetap', 'bagi'], () => {
    const h = hitung();
    return baris('Penjualan', rp(h.omzet)) + baris('Bahan', rp(h.modalBahan)) + baris('Biaya bulanan', rp(D.tetap)) + baris('Pajak', rp(h.pajak)) + baris('Uang bersih', rp(h.laba));
  }),
  'Balik Modal': () => form(['alat', 'unit', 'harga', 'bahan', 'tetap', 'bagi'], () => {
    const h = hitung();
    return baris('Laba sebulan', rp(h.laba)) + baris('Balik modal', balik(h.laba));
  }),
  'Skenario': () => form(['unit', 'harga', 'bahan', 'tetap', 'bagi'], () =>
    [['Buruk (turun 30%)', 0.7], ['Normal', 1], ['Baik (naik 20%)', 1.2]]
      .map(([n, x]) => baris(n, rp(hitung(D, D.unit * x).laba))).join('')),
  'Rencana Saya': () => {
    $('isi').innerHTML = kotak('<label>Nama rencana<input id="rn"></label>' + tombol('Simpan hitungan sekarang', "tambah('rencana', { n: $('rn').value || 'Rencana', d: { ...D } })")) +
      kotak(ambil('rencana', []).map((r, i) => baris(esc(r.n) + ' (laba ' + rp(hitung(r.d).laba) + ')',
        tombol('Pakai', `Object.assign(D, ambil('rencana', [])[${i}].d); simpan('data', D); alert('Rencana dipakai.')`) + tombol('Hapus', `hapus('rencana', ${i})`))).join('') || 'Belum ada rencana.');
  },
  'Catatan Realisasi': () => {
    $('isi').innerHTML = kotak('<label>Keterangan<input id="ck"></label><label>Jenis<select id="ct"><option value="masuk">Pemasukan</option><option value="keluar">Pengeluaran</option></select></label><label>Jumlah (Rp)<input id="cj" type="number" min="0"></label>' +
      tombol('Catat', "tambah('catatan', { k: $('ck').value, t: $('ct').value, j: Number($('cj').value) })")) +
      kotak(ambil('catatan', []).map((c, i) => baris(esc(c.k) + ' (' + c.t + ')', rp(c.j) + tombol('Hapus', `hapus('catatan', ${i})`))).join('') || 'Belum ada catatan.');
  },
  'Rencana vs Realisasi': () => {
    const h = hitung(), c = ambil('catatan', []);
    const jml = t => c.filter(x => x.t === t).reduce((s, x) => s + x.j, 0);
    const banding = (n, r, a) => `<h3>${n}</h3>` + baris('Rencana', rp(r)) + baris('Kenyataan', rp(a)) + baris('Selisih', rp(a - r) + (r ? ` (${Math.round((a - r) / r * 100)}%)` : ''));
    $('isi').innerHTML = kotak(c.length ? '<p>Anggap semua catatan untuk satu bulan.</p>' + banding('Pemasukan', h.omzet, jml('masuk')) + banding('Pengeluaran', h.modalBahan + D.tetap + h.pajak, jml('keluar')) : 'Isi Catatan Realisasi dulu.');
  },
  'Mentoring': () => {
    $('isi').innerHTML = kotak('<label>Pertanyaan untuk mentor<textarea id="mq"></textarea></label>' + tombol('Simpan', "if ($('mq').value.trim()) tambah('tanya', $('mq').value)") + '<p>Demo: belum terkirim ke mentor sungguhan.</p>') +
      kotak(ambil('tanya', []).map((q, i) => baris(esc(q), tombol('Hapus', `hapus('tanya', ${i})`))).join('') || 'Belum ada pertanyaan.');
  },
  'Simulasi Patungan': () => {
    const p = ambil('modal', []), total = p.reduce((s, x) => s + x.j, 0);
    const jatah = hitung({ ...D, bagi: 0 }).laba - hitung().laba;
    $('isi').innerHTML = kotak(baris('Dana yang dibutuhkan', rp(Math.max(0, hitung().siap - D.punya))) + baris('Terkumpul', rp(total)) + baris(`Jatah pemodal (${D.bagi}% laba)`, rp(jatah))) +
      kotak('<label>Nama pemodal<input id="pn"></label><label>Jumlah (Rp)<input id="pj" type="number" min="0"></label><label>Total bagi hasil (%)<input type="number" min="0" max="100" value="' + D.bagi + '" onchange="D.bagi = Number(this.value); simpan(\'data\', D); buka()"></label>' +
        tombol('Tambah', "tambah('modal', { n: $('pn').value, j: Number($('pj').value) })")) +
      kotak(p.map((x, i) => baris(esc(x.n) + ' ' + rp(x.j), 'dapat ' + rp(total ? jatah * x.j / total : 0) + tombol('Hapus', `hapus('modal', ${i})`))).join('') || 'Belum ada pemodal.');
  },
  'Belajar': () => {
    $('isi').innerHTML = kotak('<details><summary>Modal awal</summary><p>Uang untuk membeli alat.</p></details><details><summary>Laba</summary><p>Sisa penjualan setelah semua biaya.</p></details><details><summary>Balik modal</summary><p>Saat total laba sudah menutup modal awal.</p></details>');
  },
  'Admin': () => {
    $('isi').innerHTML = kotak(`<label>Tarif pajak (%)<input id="at" type="number" value="${P.tarif}"></label><label>Omzet bebas pajak per tahun (Rp)<input id="ab" type="number" value="${P.bebas}"></label>` +
      tombol('Simpan', "P.tarif = Number($('at').value); P.bebas = Number($('ab').value); simpan('pajak', P); alert('Tersimpan.')") +
      tombol('Hapus semua data', "if (confirm('Yakin?')) { localStorage.clear(); location.reload(); }") + '<p>Demo: halaman ini belum dikunci.</p>');
  }
};

$('judul').textContent = halaman[nama] ? nama : 'Fitur tidak ditemukan';
if (halaman[nama]) buka();