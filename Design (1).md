# DESIGN.md — BansosSmart AI

Sistem Rekomendasi dan Analisis Prioritas Penerima Bantuan Sosial
Dinas Sosial Provinsi Lampung · Aplikasi web responsif · Proyek Akhir PPSI

> Dokumen ini menggabungkan **dua kumpulan keluaran desain Google Stitch** menjadi satu spesifikasi desain. Dokumen pertama memuat 8 layar (Masuk sampai Form Hasil Verifikasi versi desktop). Dokumen kedua memuat sisanya (Form Hasil Verifikasi versi seluler, Keputusan dan Alasan, Kriteria dan Bobot, Audit Log, Ringkasan Pimpinan). Hasil akhirnya adalah **12 layar × 2 ukuran (Desktop 1440px dan Seluler 390px) = 24 berkas HTML**.

---

## 1. Prinsip Produk yang Mengikat Desain

Prinsip ini bersumber dari PRD dan wajib terlihat di setiap layar.

1. **Sistem hanya merekomendasikan urutan pemeriksaan.** Sistem tidak menetapkan kelayakan.
2. **Dilarang memakai kata "layak", "berhak", "lolos"** dan dilarang memakai warna merah/hijau untuk skor.
3. **Banner netral wajib tampil** pada layar yang memuat skor: *"Skor ini alat bantu urutan pemeriksaan, bukan keputusan kelayakan."*
4. **Data kosong ditulis jujur:** "Belum tersedia" atau "Belum tersedia — perlu verifikasi", bukan 0 atau kosong. Pesan kualitas data: "Nilai belum tersedia — tidak diasumsikan".
5. **Privasi:** nama disamarkan (contoh `S**** A****`), NIK tidak pernah dijadikan ID, ID memakai kode referensi `BS-2026-xxxxx`, dashboard pimpinan hanya data agregat.
6. **Keputusan di tangan manusia:** setiap perubahan penting memunculkan konfirmasi pencatatan audit log.
7. **Demo akademik:** lencana **"Data Sintetis (Demo Akademik)"** tampil di dashboard dan halaman masuk.

---

## 2. Design Tokens

### 2.1 Warna

| Token | Hex | Fungsi |
|---|---|---|
| `primary` | `#0F4C5C` | Tombol utama, navigasi aktif, tautan |
| `on-primary` | `#FFFFFF` | Teks di atas primary |
| `primary-container` | `#DCF5FF` | Latar chip/pilihan terpilih |
| `on-primary-container` | `#001F28` | Teks di atas primary-container |
| `secondary` | `#374A50` | Hover tombol, aksen netral |
| `secondary-container` | `#E0F4FD` | Latar sekunder |
| `surface` | `#F5F7F8` | Latar halaman |
| `surface-container-lowest` | `#FFFFFF` | Kartu, sidebar, header |
| `surface-container-low` | `#F8FAFC` | Input, baris tabel hover, panel dalam |
| `surface-container` | `#EFF3F5` | Track progress bar, chip netral |
| `surface-container-high` | `#E2E8F0` | Garis pemisah tebal |
| `on-surface` | `#0F172A` | Teks utama |
| `on-surface-variant` | `#475569` | Teks sekunder |
| `outline` | `#64748B` | Ikon/placeholder |
| `outline-variant` | `#CBD5E1` | Border kartu dan input |
| `info` | `#1D4ED8` | Skor, ikon informasi |
| `info-container` | `#EFF6FF` | Banner dan chip informasi |
| `on-info-container` | `#1E3A8A` | Teks di atas info-container |
| `warning` | `#B45309` | Perlu perbaikan, data belum tersedia |
| `warning-container` | `#FEF3C7` | Latar peringatan |
| `on-warning-container` | `#78350F` | Teks peringatan |
| `slate-neutral` | `#475569` | Status netral (Draft, Arsip) |
| `slate-container` | `#F1F5F9` | Latar chip netral |
| `on-slate-container` | `#334155` | Teks chip netral |

**Skala biru khusus skor dan grafik (satu rona, tanpa merah/hijau):**

| Token | Hex |
|---|---|
| `blue-scale-1` | `#DBEAFE` |
| `blue-scale-2` | `#93C5FD` |
| `blue-scale-3` | `#3B82F6` |
| `blue-scale-4` | `#1D4ED8` |
| `blue-scale-5` | `#1E3A8A` |

Aturan pemakaian: kuning/amber hanya untuk **perlu perbaikan, data belum tersedia, peringatan duplikasi, jatuh tempo**. Skor dan peta choropleth hanya memakai skala biru.

### 2.2 Tipografi

| Peran | Font |
|---|---|
| Headline, title, body, label | **Plus Jakarta Sans** (400, 500, 600, 700) |
| Kode referensi, angka, tanggal | **Spline Sans Mono** (400, 500, 600) |
| Ikon | Material Symbols Outlined |

| Token | Ukuran / Tinggi baris | Bobot |
|---|---|---|
| `headline-lg` | 32 / 40 | 700 |
| `headline-lg-mobile` | 24 / 32 | 700 |
| `headline-md` | 24 / 32 | 700 |
| `headline-sm` | 20 / 28 | 600 |
| `title-lg` | 18 / 26 | 600 |
| `title-md` | 16 / 24 | 600 |
| `body-lg` | 16 / 24 | 400 |
| `body-md` | 15 / 22 | 400 |
| `body-sm` | 14 / 20 | 400 |
| `label-lg` | 14 / 20 | 600 |
| `label-md` | 13 / 18 | 500 |
| `label-sm` | 12 / 16 | 600 |
| `mono-md` | 14 / 20 | 500 |
| `mono-sm` | 12 / 16 | 500 |

Angka di KPI dan tabel memakai `tabular-nums`.

### 2.3 Radius, Spasi, Gerak

| Kategori | Nilai |
|---|---|
| Radius | `sm` 6px · `DEFAULT` 8px · `md` 12px (kartu) · `lg` 16px (bottom sheet) · `full` (chip) |
| Spasi | `gutter-xs` 4 · `gutter-sm` 8 · `gutter-md` 16 · `gutter-lg` 24 · `gutter-xl` 32 · `section` 40 |
| Gerak | state-change 100ms ease-out · surface-enter 250ms · surface-exit 150ms |

---

## 3. Layout dan Perilaku Responsif

| Breakpoint | Perilaku |
|---|---|
| **Desktop ≥1024px** | Sidebar kiri lebar 288px (dapat diciutkan), top bar 64px dengan pencarian, selektor program/periode, lonceng notifikasi, menu pengguna + lencana peran. Konten maksimum 1440px. |
| **Tablet** | Sidebar hanya ikon (80px). |
| **Seluler 390px** | Sidebar menjadi drawer (hamburger) dan **bottom navigation 4 item**. Tabel menjadi kartu. Filter pindah ke **bottom sheet**. Tombol aksi utama menempel di bawah (sticky). Detail panjang memakai akordeon `<details>`. |

**Pola konversi desktop → seluler**

| Desktop | Seluler |
|---|---|
| Tabel data | Daftar kartu bertumpuk |
| Bilah filter chip | Tombol "Filter" membuka bottom sheet |
| Stepper horizontal 7 langkah | Progress bar ringkas + teks urutan tahap |
| Dua kolom (konten + panel samping) | Satu kolom + akordeon |
| Kartu KPI grid | Kartu geser horizontal (snap) |
| Tab (Ringkasan, Dokumen, …) | Tab dapat digulir horizontal |

---

## 4. Navigasi Berbasis Peran

Satu shell aplikasi, menu berubah menurut peran. Di dashboard operasional tersedia pemilih peran sebagai simulasi.

| Peran | Menu |
|---|---|
| **Operator** | Dashboard · Data Calon Penerima · Tambah Usulan · Pemeriksaan Berkas · Status Usulan · Laporan Wilayah · Profil |
| **Petugas Verifikasi** | Dashboard Tugas · Daftar Verifikasi · Riwayat Verifikasi · Notifikasi |
| **Validator** | Dashboard Validasi · Menunggu Validasi · Rekomendasi Analisis · Riwayat Keputusan |
| **Admin** | Pengguna dan Hak Akses · Wilayah · Program Bantuan · Periode · Kriteria dan Bobot · Aturan Validasi · Audit Log · Laporan · Pengaturan Sistem |
| **Pimpinan** | Ringkasan Dashboard · Statistik per Wilayah · Statistik per Program · Progres Verifikasi · Ringkasan Keputusan · Laporan Kinerja |

Bottom navigation seluler (4 item): Operator = Dashboard, Calon, Periksa, Status · Petugas = Tugas, Daftar, Riwayat, Notifikasi · Pimpinan = Ringkasan, Wilayah, Verifikasi, Laporan.

Catatan footer sidebar: *"Keputusan akhir selalu ditetapkan oleh petugas manusia disertai jejak audit."*

---

## 5. Komponen Bersama

| Komponen | Spesifikasi |
|---|---|
| **Banner netral (alert-info)** | Latar `info-container`, border `blue-scale-2`, ikon `info`. Berisi kalimat prinsip skor. |
| **Banner peringatan** | Latar `warning-container`, ikon `warning`/`content_copy`. Dipakai untuk duplikasi dan kegagalan unggah. |
| **Chip status** | Pil `rounded-full`, `label-sm`. Warna: Draft (slate), Perlu Perbaikan (warning), Dalam Verifikasi (info), Menunggu Validasi (primary-container), Direkomendasikan untuk Ditinjau (info), Disetujui sesuai Proses Resmi (primary solid). |
| **Skor prioritas** | Angka `mono` biru + bar `blue-scale-4/5`. Teks "Data belum cukup untuk dianalisis" bila data kurang. |
| **Meter kelengkapan** | Progress bar `primary` (lengkap) atau `warning`/`slate` (kurang). |
| **Kartu KPI** | Label `label-lg`, angka `headline-md`, keterangan `label-sm`, ikon di kanan atas. |
| **Tabel data** | Header `surface-container-low`, baris dipisah `outline-variant`, hover `surface-container-low`, paginasi di footer. |
| **Stepper proses** | 7 tahap: Pencatatan → Kelengkapan → Duplikasi → Analisis → Verifikasi → Validasi → Keputusan. |
| **Form** | Label di atas input, validasi inline berbahasa Indonesia, state error `border-warning` + `warning-container`. |
| **Dialog konfirmasi audit** | Border `primary` 2px, ikon `verified_user`, menyebut keputusan, nama petugas, waktu, dan perekaman permanen. |
| **Catatan ekspor** | Di setiap tombol ekspor: "Ekspor tercatat di audit log". |
| **Footer privasi** | "Data pribadi dilindungi…" dengan ikon `lock`. |

---

## 6. Spesifikasi Layar

### 6.1 Masuk (Desktop + Seluler)

- **Desktop:** grid 5/7. Kiri panel `primary` dengan merek, lencana "Data Sintetis (Demo Akademik)", tagline *"Pendukung keputusan bantuan sosial yang transparan dan dapat diaudit"*, tiga poin kepercayaan (Keputusan tetap di tangan petugas · Setiap aktivitas tercatat · Data pribadi dilindungi), serta catatan prinsip skor. Kanan kartu login.
- **Kartu login:** Username, Kata Sandi (tombol Tampilkan/Sembunyikan), tombol **Masuk**, tautan "Lupa kata sandi? Hubungi admin dinas", petunjuk peran.
- **State:** Normal · Gagal Masuk ("Username atau kata sandi salah", warning) · Sesi Berakhir (info). Dapat dialihkan lewat tab simulasi.
- **Seluler:** header merek di atas, form di bawahnya, tab state 3 kolom.

### 6.2 Dashboard Operasional (Desktop + Seluler)

- Judul "Dashboard", lencana data sintetis, selektor Program dan Periode, banner prinsip.
- **6 kartu ringkasan:** Total Usulan 1.248 · Menunggu Pemeriksaan 312 · Dalam Verifikasi 418 · Perlu Perbaikan 47 · Menunggu Validasi 295 · Tugas Verifikasi Belum Selesai 176.
- **Grafik:** Usulan per Wilayah (bar horizontal), Status Proses (donut), Kelengkapan Data Wajib (progress, target ≥ 90%), Tren Usulan per Periode (garis, Triwulan I–IV), Durasi Rata-rata per Tahapan.
- **Panel "Perlu Tindakan"** (5 item, masing-masing dengan tombol aksi) dan **"Aktivitas Terbaru"** (linimasa dengan nama tersamar).
- **Seluler:** grid kartu 2 kolom, tombol sticky "Tambah Usulan" di atas bottom nav, drawer menu, bottom sheet filter.

### 6.3 Data Calon Penerima / Status Usulan (Desktop + Seluler)

- Pencarian kode referensi, chip filter (Wilayah, Program, Status, Kelengkapan, Potensi Duplikasi), tombol **Ekspor Daftar** (dengan catatan audit) dan **Tambah Usulan**.
- **Kolom tabel:** Kode Referensi · Nama (Tersamar) · Wilayah · Status · Kelengkapan · Skor Prioritas · Aksi. Paginasi "Menampilkan 1–6 dari 1.248 usulan".
- **Seluler:** kartu per usulan, filter di bottom sheet, tombol "Filter (5)".

### 6.4 Detail Usulan (Desktop + Seluler)

- Header: tombol kembali, kode referensi (mono), chip status, tombol **Tugaskan Verifikasi**, stepper 7 tahap.
- Banner prinsip + banner duplikasi: *"Mungkin data ganda — perlu ditinjau petugas, bukan alasan otomatis menolak"*.
- **Tab:** Ringkasan · Data Keluarga · Dokumen · Analisis Skor · Verifikasi · Riwayat.
- **Isi Ringkasan:** kartu Kualitas dan Kelengkapan Data (item kosong amber), Daftar Dokumen Lampiran dengan chip status dan tombol **Pratinjau Aman**, dan kartu Skor Prioritas yang menjelaskan kontribusi.
- **Seluler:** stepper ringkas, tab dapat digulir, tombol sticky bawah.

### 6.5 Tambah Usulan (Desktop + Seluler)

- Stepper 4 langkah: **Data Calon Penerima → Data Keluarga → Dokumen Pendukung → Tinjau dan Kirim**.
- Langkah 1: kode referensi otomatis (readonly), nama, program, periode, wilayah bertingkat (Kabupaten/Kota → Kecamatan → Desa/Kelurahan). State error pada Kecamatan.
- Langkah 2: baris anggota keluarga (relasi, usia, indikator kondisi) dengan tombol Tambah dan Hapus.
- Langkah 3: area seret-dan-lepas (PDF/JPG/PNG, maks. 5 MB), status per berkas, pesan kegagalan jelas dan tombol **Unggah Ulang**.
- Panel kanan **Meter Kelengkapan** (75%) memuat daftar item belum lengkap.
- Bilah aksi sticky: Kembali · Simpan Draft · Lanjut. Catatan privasi: *"Kumpulkan hanya data yang diperlukan program."*
- **Seluler:** satu langkah per layar, bar progres 4 segmen.

### 6.6 Rekomendasi Analisis (Desktop + Seluler)

- Dapat diakses Validator dan Petugas.
- Banner prinsip tetap tampil.
- **Gauge biru** skor 82/100, peringkat #48 dari 1.248, tanggal hitung, versi aturan **v1.2**.
- Panel **Penjelasan Sederhana** (ringkasan AI dengan kutipan sumber, mis. [Sumber: Kartu Keluarga]).
- Tabel **Rincian Kontribusi Skor** (Kriteria, Bobot, Nilai Ternormalisasi, Kontribusi, Sumber Data, Status Verifikasi):

| Kriteria | Bobot | Nilai | Kontribusi |
|---|---|---|---|
| Indikator Kondisi Ekonomi | 35% | 0,86 | +30,1 |
| Beban Tanggungan | 20% | 0,90 | +18,0 |
| Kondisi Tempat Tinggal | 15% | 0,80 | +12,0 |
| Kerentanan Sesuai Program | 20% | 0,75 | +15,0 |
| Perubahan Kondisi Terverifikasi | 10% | 0,69 | +6,9 |
| **Total** | 100% | | **82,0** |

- Kartu **Kualitas Data (78%)** dipisah dari skor, dengan peringatan "Nilai belum tersedia — tidak diasumsikan".
- Aksi: **Kembalikan untuk Perbaikan** · **Tugaskan Verifikasi**.
- **Seluler:** akordeon (Penjelasan, Rincian Kontribusi, Kualitas Data) dan 2 tombol sticky.

### 6.7 Daftar Tugas Verifikasi (Desktop + Seluler)

- Peran Petugas Verifikasi. Pengurutan (Prioritas Tertinggi & Wilayah / Batas Waktu) dan filter wilayah.
- Kolom: Kode Referensi · Nama (Tersamar) · Wilayah · Skor Prioritas · Batas Waktu · Status · Aksi (**Mulai Verifikasi** / **Lanjutkan**). Chip "Segera Jatuh Tempo" berwarna amber.
- **Seluler:** kartu tugas, bottom sheet filter, bottom nav 4 item.

### 6.8 Form Hasil Verifikasi (Desktop + Seluler)

- **Informasi Pemeriksaan:** jenis (Administrasi / Lapangan), tanggal pemeriksaan.
- **Hasil per Kriteria:** pilihan (Sesuai dengan berkas · Perlu klarifikasi · Belum tersedia).
- **Temuan, Catatan untuk Validator, Upload Bukti** (foto/dokumen, maks. 5 MB).
- Kotak centang amber **"Data tidak sesuai / perlu pemeriksaan ulang"**.
- Aksi sticky: **Simpan** · **Kirim ke Validator**.

### 6.9 Keputusan dan Alasan (Desktop + Seluler)

- Banner: *"Anda tidak wajib mengikuti rekomendasi sistem."* + prinsip skor.
- **Tiga kolom perbandingan:** (1) Ringkasan Data Usulan, (2) Hasil Verifikasi Petugas, (3) Rekomendasi Analisis Sistem (skor 76/100, aturan v1.2).
- **Pilihan keputusan:** Disetujui sesuai Proses Resmi · Tidak Disetujui · Ditunda · Kembalikan untuk Perbaikan.
- **Alasan Keputusan** (wajib) dan **Referensi Proses Penetapan Resmi** (mono).
- Dialog **Konfirmasi Pencatatan Audit Log** (keputusan, identitas petugas, waktu) dengan tombol Batal dan Konfirmasi & Simpan.
- **Seluler:** akordeon ringkasan, radio keputusan, tombol sticky "Catat Keputusan".

### 6.10 Kriteria dan Bobot (Desktop + Seluler)

- Peran Admin. Lencana "Aktif: Aturan v1.2". Banner: versi sebelumnya tersimpan read-only dan dapat ditelusuri.
- **5 kriteria** dengan slider dan input angka. Lencana **Total: 100%** berubah menjadi banner kesalahan bila bukan 100% dan tombol simpan dinonaktifkan.
- **Alasan Perubahan** (wajib) + konfirmasi persetujuan pejabat, tombol **Simpan sebagai Versi Baru**.
- **Riwayat Versi Aturan:** v1.2 (Aktif), v1.1 (Arsip), v1.0 (Arsip).
- **Kartu pengaman "Hentikan Fitur Analisis"** (kill switch) dengan dialog konfirmasi dan pencatatan audit log.
- **Seluler:** bobot ditampilkan sebagai daftar, tombol sticky "Simpan sebagai Versi Baru".

### 6.11 Audit Log (Desktop + Seluler)

- Lencana "Log Tidak Dapat Diubah", tombol **Ekspor Audit Log** ("Hanya Admin berizin · Ekspor dicatat").
- Pencarian (pengguna, aksi, objek) dan rentang tanggal.
- Tabel: Pengguna · Aksi · Objek · Waktu · Metadata. Baris terpilih membuka **panel Detail Perubahan** (Nilai Sebelum, Nilai Sesudah, Alasan Tercatat).
- **Seluler:** kartu akordeon yang membuka detail sebelum/sesudah.

### 6.5b Ringkasan Dashboard Pimpinan (Desktop + Seluler)

- Judul "Ringkasan Dashboard Pimpinan", tombol **Unduh Laporan (PDF)** dan **(Excel)** dengan catatan "Akses terbatas Pimpinan & Admin; setiap pengunduhan tercatat di audit log."
- Dua banner: prinsip skor dan "Hanya data agregat. Identitas individu tidak ditampilkan."
- Filter: Program · Periode · Wilayah.
- **4 KPI:** Kelengkapan Data Wajib 89,4% · Usulan Diproses via Sistem 1.248 · Rekomendasi dengan Alasan Tampil 98,2% · Keputusan Tercatat 642.
- **Peta agregat Lampung** (choropleth biru, tanpa titik individu, klik wilayah menampilkan detail) dan **Status Usulan per Wilayah** (bar bertumpuk).
- **Progres Verifikasi** per wilayah dan **Rata-rata Durasi per Tahapan** (total 7,0 hari).
- **Ringkasan Keputusan Validator** (Disetujui 384 · Tidak Disetujui 142 · Ditunda 68 · Perbaikan 48) dan **Ringkasan Peninjauan Duplikasi** (64 temuan: 19 duplikat, 32 bukan, 13 menunggu).
- **Seluler:** kartu KPI geser horizontal, peta dan bar ditumpuk, bottom nav (Ringkasan, Wilayah, Verifikasi, Laporan).

> Catatan penomoran: layar ini adalah layar ke-12.

---

## 7. Data Sintetis Acuan

Dipakai konsisten di layar agar demo terlihat koheren.

| Kategori | Nilai |
|---|---|
| Program | Bantuan Sosial Contoh — Periode 2026 |
| Wilayah | Kota Bandar Lampung · Kab. Lampung Selatan · Kota Metro · Kab. Pesawaran · Kab. Pringsewu |
| Pengguna | Dian Wijayanti (Operator) · Budi Santoso (Validator) · Rina Lestari (Admin) · Petugas Lapangan · Kepala Dinas (Pimpinan) |
| Kode referensi | BS-2026-00123, 00419, 00651, 00802, 00914, 01045, 01108, 01249 (baru) |
| Total usulan | 1.248 |
| Versi aturan | v1.0 (10 Jan 2026) · v1.1 (02 Agu 2026) · v1.2 (15 Nov 2026) |
| Referensi penetapan | `BA-DINSOS-LPG/2026/XI/042` |

---

## 8. Aksesibilitas

- Kontras tinggi dan teks dasar 16px.
- Semua kontrol memiliki label (`label` atau `aria-label`), ikon selalu disertai teks atau `aria-hidden`.
- Fokus terlihat (`focus-visible:ring-2 ring-primary`).
- Alert memakai `role="alert"` atau `role="status"`, progress bar memakai `role="progressbar"` dengan nilai, grafik SVG diberi `role="img"` dan `aria-label`.
- Dapat dioperasikan dengan keyboard, tab dan akordeon memakai elemen semantik.
- Status tidak hanya dibedakan oleh warna, selalu ada teks.

---

## 9. Catatan Konsistensi untuk Ditinjau

Hal-hal berikut ditemukan saat kedua dokumen digabung. Sebaiknya diseragamkan sebelum desain dipakai untuk laporan atau implementasi.

| # | Temuan | Saran |
|---|---|---|
| 1 | **Jumlah usulan per wilayah berbeda.** Dashboard Operasional: Lampung Selatan 298 dan Pringsewu 138. Dashboard Pimpinan: Lampung Selatan 332 dan Pringsewu 162. Hanya angka Pimpinan yang berjumlah 1.248 (412+332+214+162+128). | Pakai angka Pimpinan di Dashboard Operasional. |
| 2 | **Kelengkapan data wajib berbeda:** 92,4% (Operasional, memenuhi target ≥ 90%) vs 89,4% (Pimpinan, di bawah target). | Samakan, atau jelaskan perbedaan cakupan filter. |
| 3 | **Periode berbeda:** Operasional memakai "Periode 2026" dengan tren Triwulan I–IV, Pimpinan memakai "Triwulan I 2026 (Berjalan)". | Gunakan satu definisi periode. |
| 4 | Di Tambah Usulan tertulis nama "akan disamarkan … di **daftar publik**". PRD melarang daftar publik berisi nama. | Ubah menjadi "di daftar internal". |
| 5 | Dashboard Operasional menampilkan "Skor urutan: 84/100" untuk BS-2026-00802, sedangkan Keputusan dan Alasan menampilkan 76/100 untuk kode yang sama. Tabel Data Calon juga memberi 76. | Gunakan 76 di semua layar. |
| 6 | Dashboard Operasional menyebut "Urutan pemeriksaan disusun dari skor kelengkapan & urgensi data", padahal PRD memisahkan kelengkapan dari skor prioritas. | Hapus kata "kelengkapan" dari penjelasan skor. |
| 7 | Detail Usulan memberi skor dengan faktor "+34 / +30 / +18 poin" (3 faktor), sedangkan Rekomendasi Analisis memakai 5 kriteria resmi. | Samakan dengan 5 kriteria bobot. |
| 8 | Kata "AI" muncul pada panel Penjelasan Sederhana ("Ringkasan AI"). Sesuai PRD 9.5, ini boleh asalkan bersumber dari data terverifikasi. | Pertahankan label sumber di tiap kalimat. |
| 9 | Aksi "Tugaskan Verifikasi" tampil di layar Validator/Petugas. Menurut PRD FR-13, penugasan dilakukan Admin/koordinator. | Tampilkan hanya untuk peran koordinator, atau ganti label menjadi "Ajukan Penugasan". |
| 10 | Tombol "Unggah Susulan" dan "Periksa Berkas" ada di layar Operator. Aksi ini sudah sesuai dengan peran. | Tidak perlu diubah. |

---

## 10. Daftar Berkas Sumber (Gabungan)

| # | Layar | Desktop | Seluler | Sumber |
|---|---|---|---|---|
| 1 | Masuk | ✔ | ✔ | Dokumen 1 |
| 2 | Dashboard Operasional | ✔ | ✔ | Dokumen 1 |
| 3 | Data Calon Penerima | ✔ | ✔ | Dokumen 1 |
| 4 | Detail Usulan | ✔ | ✔ | Dokumen 1 |
| 5 | Tambah Usulan | ✔ | ✔ | Dokumen 1 |
| 6 | Rekomendasi Analisis | ✔ | ✔ | Dokumen 1 |
| 7 | Daftar Tugas Verifikasi | ✔ | ✔ | Dokumen 1 |
| 8 | Form Hasil Verifikasi | ✔ (Dok. 1) | ✔ (Dok. 2) | Dokumen 1 + 2 |
| 9 | Keputusan dan Alasan | ✔ | ✔ | Dokumen 2 |
| 10 | Kriteria dan Bobot | ✔ | ✔ | Dokumen 2 |
| 11 | Audit Log | ✔ | ✔ | Dokumen 2 |
| 12 | Ringkasan Dashboard Pimpinan | ✔ | ✔ | Dokumen 2 |

---

## 11. Panduan Prompt Perbaikan Stitch

Bila hasil perlu direvisi, tempelkan salah satu prompt berikut.

```
Keep the existing BansosSmart AI design system. Remove any red/green or eligibility wording
("layak", "berhak", "lolos"). Show scores only with the single blue scale and always keep the
notice "Skor ini alat bantu urutan pemeriksaan, bukan keputusan kelayakan."
```

```
Use the same synthetic data across all screens: 1.248 total proposals; Bandar Lampung 412,
Lampung Selatan 332, Pesawaran 214, Pringsewu 162, Metro 128; BS-2026-00802 score 76/100;
completeness 89,4%.
```

```
Make every screen fully responsive: desktop sidebar -> mobile drawer + 4-item bottom nav,
tables -> stacked cards, filters -> bottom sheet, primary action -> sticky bottom button.
```
