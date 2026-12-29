const $ = id => document.getElementById(id);
const rp = n => (n < 0 ? '-' : '') + 'Rp' + Math.abs(Math.round(n)).toLocaleString('id-ID');

// KALKULATOR
const lama = JSON.parse(localStorage.getItem('data') || '{}');
const d = { alat: 3000000, punya: 3000000, unit: 500, harga: 8000, bahan: 4000, tetap: 1000000, bagi: 0, ...lama };
const nama = ['Harga alat (Rp)', 'Uang yang sudah punya (Rp)', 'Terjual per bulan', 'Harga jual per pcs (Rp)', 'Bahan per pcs (Rp)', 'Biaya tetap per bulan (Rp)', 'Cicilan per bulan (Rp)', 'Bagi hasil pemodal (%)'];
const awal = [d.alat, d.punya, d.unit, d.harga, d.bahan, d.tetap, 0, d.bagi];
$('fields').innerHTML = nama.map((n, i) => `<label class="s27">${n}<input class="s28" type="number" min="0" value="${awal[i]}"></label>`).join('');
const input = [...document.querySelectorAll('#fields input')];
const angka = () => input.map(e => Math.max(0, Number(e.value)));

function render() {
  const [alat, punya, unit, harga, bahan, tetap, cicil, bagi] = angka();
  const pajakSet = { tarif: 0.5, bebas: 500000000, ...JSON.parse(localStorage.getItem('pajak') || '{}') };
  const hitung = u => {
    const pajak = Math.max(0, u * harga * 12 - pajakSet.bebas) * pajakSet.tarif / 100 / 12;
    const sisa = u * (harga - bahan) - tetap - cicil - pajak;
    return { pajak, bersih: sisa - Math.max(0, sisa) * Math.min(bagi, 100) / 100 };
  };
  const { pajak, bersih } = hitung(unit);
  const siap = alat + (unit * bahan + tetap + cicil) * 1.1;
  const uBahan = unit * bahan;
  const untung = Math.max(0, bersih);
  const lain = Math.max(0, unit * harga - uBahan - bersih);
  const total = uBahan + lain + untung || 1;
  const a = Math.round(uBahan / total * 100);
  const c = untung ? Math.max(0, 100 - a - Math.round(lain / total * 100)) : 0;
  const l = 100 - a - c;

  $('judul').textContent = bersih > 0 ? 'Kamu untung!' : bersih < 0 ? 'Kamu rugi' : 'Impas';
  $('bersih').textContent = rp(bersih);
  $('pUntung').textContent = c + '%';
  $('donat').style.background = `conic-gradient(#FFD84D 0 ${a}%, #FF7A66 ${a}% ${a + l}%, #3EDB9A ${a + l}% 100%)`;
  $('balik').textContent = bersih > 0 ? 'Balik modal di bulan ke-' + Math.ceil(alat / bersih) : 'Belum bisa balik modal';
  $('bagian').innerHTML = [['#FFD84D', 'Beli bahan', a], ['#FF7A66', 'Bayar lainnya', l], ['#3EDB9A', 'Uangmu', c]]
    .map(([w, n, p]) => `<div class="s29"><span style="width:24px;height:24px;border-radius:6px;background:${w}"></span><span class="s30">${n}</span><b>${p}%</b></div>`).join('');
  $('rows').innerHTML = [
    ['Modal yang harus disiapkan', rp(siap)],
    ['Dana yang masih kurang', rp(Math.max(0, siap - punya))],
    ['Perkiraan pajak', rp(pajak)],
    ['Jika penjualan turun 30%', rp(hitung(unit * 0.7).bersih)],
    ['Jika penjualan naik 20%', rp(hitung(unit * 1.2).bersih)]
  ].map(([n, v]) => `<div class="s32"><span>${n}</span><b>${v}</b></div>`).join('');
}
input.forEach(e => e.addEventListener('input', () => {
  const [alat, punya, unit, harga, bahan, tetap, cicil, bagi] = angka();
  localStorage.setItem('data', JSON.stringify({ ...lama, alat, punya, unit, harga, bahan, tetap: tetap + cicil, bagi }));
  render();
}));
render();

// KARTU FITUR
const kartu = daftar => daftar.map(([n, ket, ikon]) =>
  `<a class="c" href="fitur/fitur.html?f=${encodeURIComponent(n)}"><span style="font-size:32px">${ikon}</span><b>${n}</b><span>${ket}</span></a>`).join('');
$('utama').innerHTML = kartu([
  ['Akun', 'Daftar, masuk, dan profil.', '👤'],
  ['Pilih Jenis Usaha', 'Kuliner, dagang, jasa, produksi, tani.', '🏪'],
  ['Kalkulator Modal', 'Modal yang harus disiapkan.', '🧮'],
  ['Harga Jual', 'Saran harga per pcs.', '🏷️'],
  ['Uang Bersih', 'Sisa uang setelah semua biaya.', '👛'],
  ['Balik Modal', 'Kapan modal kembali.', '📈'],
  ['Skenario', 'Kondisi buruk, normal, baik.', '🎚️'],
  ['Rencana Saya', 'Simpan hasil hitungan.', '🔖'],
  ['Catatan Realisasi', 'Catat uang masuk dan keluar.', '📝'],
  ['Rencana vs Realisasi', 'Bandingkan dengan kenyataan.', '⚖️']
]);
$('lanjut').innerHTML = kartu([
  ['Simulasi Patungan', 'Porsi pemodal, tanpa uang asli.', '👥'],
  ['Belajar', 'Panduan memulai usaha.', '🎓'],
  ['Admin', 'Atur pajak dan data.', '⚙️']
]);

// DAFTAR, MASUK, KELUAR (hanya demo)
let mode = 'masuk';
const acak = async t => {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
};
function tampilAkun() {
  const n = localStorage.getItem('sesi');
  $('btnMasuk').hidden = $('btnDaftar').hidden = !!n;
  $('sapa').hidden = $('btnKeluar').hidden = !n;
  $('sapa').textContent = n ? 'Halo, ' + n : '';
}
function buka(m) {
  mode = m;
  $('form').reset();
  $('pesan').textContent = '';
  $('dlgJudul').textContent = m === 'daftar' ? 'Daftar' : 'Masuk';
  $('lNama').hidden = m !== 'daftar';
  $('fNama').required = m === 'daftar';
  $('dlg').showModal();
}
$('btnMasuk').onclick = () => buka('masuk');
$('btnDaftar').onclick = () => buka('daftar');
$('tutup').onclick = () => $('dlg').close();
$('btnKeluar').onclick = () => { localStorage.removeItem('sesi'); tampilAkun(); };
$('form').onsubmit = async e => {
  e.preventDefault();
  const email = $('fEmail').value.trim().toLowerCase();
  const sandi = await acak($('fSandi').value);
  const akun = JSON.parse(localStorage.getItem('akun') || '{}');
  if (mode === 'daftar') {
    if (akun[email]) return $('pesan').textContent = 'Email sudah terdaftar.';
    akun[email] = { nama: $('fNama').value.trim(), sandi };
    localStorage.setItem('akun', JSON.stringify(akun));
  } else if (!akun[email] || akun[email].sandi !== sandi) {
    return $('pesan').textContent = 'Email atau kata sandi salah.';
  }
  localStorage.setItem('sesi', akun[email].nama);
  $('dlg').close();
  tampilAkun();
};
tampilAkun();