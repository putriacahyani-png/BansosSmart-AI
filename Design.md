# Design System & UI Blueprint — BansosSmart AI (v1.2)
**Instansi:** Kelurahan Sukajadi  
**Fokus Pembaruan:** Konsistensi Shell (Sidebar & Header), Penyelarasan Data Dummy & Breadcrumb, Aksesibilitas & Responsivitas Mobile, serta Penambahan Modul Verifikasi Lapangan, Form Input KPM, dan Asisten Chatbot.

---

## 1. Design Tokens & Konfigurasi Global

Untuk menghindari duplikasi kode pada tahap implementasi *frontend*, seluruh halaman menggunakan satu *Layout Wrapper* dengan token warna dan tipografi terpusat berbasis **Material 3 (Civic Trust Palette)**.

### 1.1 Palet Warna Utama
| Token | Hex | Peran Semantik |
| :--- | :--- | :--- |
| `primary` | `#005341` | Warna merek utama, tombol aksi primer, indikator aktif |
| `primary-container` | `#006d56` | Latar kontainer aksen tinggi |
| `on-primary` | `#ffffff` | Teks di atas warna `primary` |
| `secondary` | `#3d6658` | Elemen pendukung dan ikon sekunder |
| `secondary-container` | `#bfeada` | Pill aktif sidebar, badge positif |
| `tertiary` | `#6b3b00` | Peringatan kritis / Prioritas Tinggi (AI High Risk) |
| `tertiary-container` | `#8c4f00` | Latar peringatan AI / Graduasi |
| `surface` | `#f7faf8` | Latar kanvas utama aplikasi |
| `surface-container-low` | `#f1f4f2` | Latar sidebar dan kartu sekunder |
| `surface-container-lowest` | `#ffffff` | Latar kartu utama, tabel, dan modal |
| `outline-variant` | `#bec9c3` | Garis batas tipis (`1px`) dan pemisah tabel |

### 1.2 Tipografi & Skala Ruang
* **Heading Font:** `Manrope` (600, 700, 800) — digunakan untuk judul halaman, KPI, dan nama entitas.
* **Body & UI Font:** `Plus Jakarta Sans` (400, 500, 600, 700) — digunakan untuk tabel, formulir, dan pargraf.
* **Monospace Font:** `JetBrains Mono` — digunakan khusus untuk Kode KRT (`KRT-001`), NIK/KK tersamarkan (`327301********04`), dan ID Log Audit.
* **Perbaikan CSS Utility:**
  * Menghapus aturan global `::-webkit-scrollbar { display: none; }` dan menggantinya dengan scrollbar tipis (`6px`) agar pengguna *desktop* tetap memiliki indikator visual saat menggulir tabel horizontal.
  * Memperbaiki *typo* kelas jarak (`p-space-sm`, `pb-space-xl`) menjadi skala standar Tailwind (`p-4`, `pb-8`).

---

## 2. Arsitektur Navigasi & Konsistensi Shell

Seluruh halaman (baik Portal Admin maupun Portal Petugas) kini menggunakan **Unified App Shell** yang identik dan responsif:

1. **Sidebar Terstandarisasi (`w-72` / `288px`):**
   * Pada layar *desktop* (`lg:` ke atas), sidebar tampil permanen di sisi kiri (`fixed left-0`).
   * Pada layar *tablet/mobile* (`< 1024px`), sidebar berubah menjadi *slide-over drawer* yang dipicu oleh tombol *hamburger* di header atas.
   * **Kelengkapan Ikon:** Setiap item menu wajib menyertakan ikon *Material Symbols Outlined* (`20px`) untuk menjaga konsistensi visual di seluruh halaman.
   * **Footer Sidebar:** Baik Admin maupun Petugas memiliki tombol **Ganti Peran** dan tombol **Keluar (Logout)** yang konsisten di bagian bawah sidebar.
2. **Top Header (`h-16` / `64px`):**
   * Menampilkan *Breadcrumb* dinamis yang sesuai dengan halaman aktif (memperbaiki bug breadcrumb `"Ringkasan Dashboard"` yang tertinggal di sub-halaman).
   * Menampilkan indikator periode aktif (`Batch Q2 2025` — diselaraskan di seluruh halaman dan tabel), tombol notifikasi dengan `aria-label="Notifikasi Sistem"`, dan profil pengguna aktif.
3. **Kepatuhan Privasi (UU PDP):**
   * Seluruh tampilan daftar dan tabel menyamarkan 8 digit tengah NIK dan Nomor KK (`327301********04`).
   * Tombol **"Buka Sensor (Audit)"** tersedia di halaman detail dengan pencatatan otomatis ke *Log Aktivitas*.

---

## 3. Peta Halaman & Alur Pengguna (Sitemap Lengkap)

### 3.1 Autentikasi & Pemilihan Peran
* **Halaman Login & Role Switcher:** Mendukung autentikasi NIP/Email Kelurahan dengan pilihan akses **Admin Kelurahan (Kasi Kesos)** atau **Petugas Pendata Lapangan (RW 01–08)**.

### 3.2 Portal Admin Kelurahan (5 Halaman Utama)
1. **Ringkasan Dashboard (`/admin/dashboard`)**
   * 4 Kartu KPI: Total Calon Penerima (`1.240 KPM`), Layak Rekomendasi AI (`842 KPM`), Perlu Verifikasi Lapangan (`215 KPM`), Tidak Layak / Graduasi (`183 KPM`).
   * Grafik distribusi bantuan (PKH, BPNT, BLT-DD, PBI-JK) dan grafik progres pendataan per RW (RW 01 hingga RW 08 — diselaraskan menjadi 8 RW penuh).
   * Panel Persetujuan Cepat Musyawarah Kelurahan (Muskel).
2. **Data Calon Penerima (`/admin/penerima`)**
   * Tabel master KPM dengan filter per RW (RW 01–08), status verifikasi, dan jenis bansos.
   * Penyelarasan identitas data dummy lintas halaman (contoh: `KRT-004` konsisten atas nama **Ibu Ratna Juwita** di seluruh sistem).
   * Tombol aksi: *Lihat Detail & Bukti Foto*, *Setujui Muskel*, dan *Tolak / Graduasi*.
3. **Hasil Analisis AI & Konfigurasi Bobot (`/admin/analisis-ai`)**
   * Daftar prioritas berbasis skor kerentanan AI (`0–100`) lengkap dengan faktor penentu (*Explainable AI* — misal: *"Rasio tanggungan tinggi + Daya listrik 450VA + Lantai tanah"*).
   * **Panel Simulasi & Kalibrasi Bobot (Baru):** Slider untuk menyesuaikan ambang batas (*threshold*) kelayakan dan bobot indikator (Ekonomi, Kondisi Rumah, Tanggungan, Kesehatan) sebelum disahkan dalam Muskel.
4. **Kelola Akun Petugas (`/admin/petugas`)**
   * Manajemen akun petugas lapangan per wilayah tugas (RW 01–08), status aktif/nonaktif, serta metrik kinerja survei lapangan masing-masing petugas.
5. **Laporan & Berita Acara (`/admin/laporan`)**
   * Rekapitulasi lengkap **8 Rukun Warga (RW 01 – RW 08)** yang sinkron dengan ringkasan KPI atas.
   * Fitur ekspor PDF Berita Acara Muskel (dengan kolom tanda tangan digital Lurah & Kasi Kesos) serta ekspor CSV/Excel siap unggah ke SIKS-NG Kemensos.
6. **Log Aktivitas & Audit Trail (`/admin/log-aktivitas`)**
   * Catatan kronologis tidak dapat diubah (*immutable*) untuk setiap pembukaan sensor NIK, perubahan skor/status KPM, dan pembaruan bobot model AI.

---

### 3.3 Portal Petugas Lapangan (4 Halaman Utama — Termasuk Modul yang Dilengkapi)
1. **Dashboard Petugas (`/petugas/dashboard`)**
   * Ringkasan target survei wilayah tugas (misal: RW 03 & RW 04), progres harian, dan daftar KPM prioritas yang wajib dikunjungi ulang (*flag* dari AI).
2. **Data Calon Penerima Wilayah (`/petugas/penerima`)**
   * Tabel responsif KPM khusus RW yang ditugaskan kepada petugas tersebut, dilengkapi kolom status kelengkapan foto rumah & KTP.
3. **Form Tambah / Edit Data Calon Penerima (`/petugas/penerima/form`) — [BARU]**
   * **Langkah 1 — Identitas & Kependudukan:** Input No. KK, NIK Kepala Keluarga, Nama Lengkap, Alamat Domisili, dan pemilihan RW (01–08) / RT.
   * **Langkah 2 — Kondisi Sosial-Ekonomi & Aset:** Pekerjaan utama, rata-rata penghasilan bulanan, jumlah tanggungan sekolah/lansia/disabilitas, daya listrik (`450VA`, `900VA`, `1300VA+`), sumber air bersih, dan jenis lantai/dinding rumah.
   * **Langkah 3 — Unggah Bukti Lapangan & Geotagging:** Area unggah foto *Tampak Depan Rumah*, *Ruang Dalam/Lantai*, *Meteran Listrik*, dan *KTP/KK*, lengkap dengan tombol **Ambil Koordinat GPS Otomatis**.
4. **Modul Verifikasi Lapangan Split-Screen (`/petugas/verifikasi/:id`) — [BARU]**
   * **Panel Kiri (Data Terdaftar & Analisis AI):** Menampilkan profil DTKS lama, riwayat penerimaan bansos, dan alasan mengapa AI menandai KPM ini perlu diverifikasi (misal: *"Terdeteksi kepemilikan kendaraan roda dua keluaran baru atau daya listrik meningkat"*).
   * **Panel Kanan (Bukti Visual & Keputusan Petugas):** Penampil foto bukti survei (*lightbox zoom*), peta titik koordinat rumah, dan formulir keputusan lapangan (*Sesuai / Layak*, *Perlu Perubahan Komponen*, atau *Tidak Layak / Mampu*) beserta kolom **Catatan Lapangan Wajib** dan tombol **Simpan Berita Acara Survei**.
5. **Asisten Chatbot Kebijakan & Panduan (`/petugas/asisten`) — [BARU]**
   * Antarmuka percakapan kontekstual bagi petugas lapangan untuk menanyakan aturan kriteria PKH/BPNT, cara penanganan warga tanpa NIK aktif, hingga pengecekan status usulan langsung dari lapangan.

---

## 4. Template Komponen UI Standar (HTML + Tailwind CSS)

Berikut adalah implementasi kode bersih (*clean code*) untuk **Unified App Shell** dan **Modul Verifikasi Lapangan Split-Screen** yang menjadi standar baku pengembangan *frontend* BansosSmart AI:

```html
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>BansosSmart AI — Verifikasi Lapangan & Unified Shell</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Manrope:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20,400,0,0" rel="stylesheet" />
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            primary: '#005341',
            'primary-container': '#006d56',
            'secondary-container': '#bfeada',
            'on-secondary-container': '#002119',
            tertiary: '#6b3b00',
            'tertiary-container': '#ffddb8',
            surface: '#f7faf8',
            'surface-low': '#f1f4f2',
            'outline-variant': '#bec9c3',
          },
          fontFamily: {
            display: ['Manrope', 'sans-serif'],
            sans: ['Plus Jakarta Sans', 'sans-serif'],
            mono: ['JetBrains Mono', 'monospace'],
          }
        }
      }
    }
  </script>
  <style>
    /* Scrollbar tipis & aksesibel untuk tabel horizontal */
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: #f1f4f2; }
    ::-webkit-scrollbar-thumb { background: #bec9c3; border-radius: 9999px; }
    ::-webkit-scrollbar-thumb:hover { background: #005341; }
  </style>
</head>
<body class="bg-surface text-slate-800 font-sans antialiased">

  <!-- UNIFIED SIDEBAR (Responsif Desktop & Mobile Drawer) -->
  <aside id="sidebar" class="fixed inset-y-0 left-0 z-40 w-72 bg-surface-low border-r border-outline-variant/60 flex flex-col justify-between transition-transform -translate-x-full lg:translate-x-0">
    <div>
      <!-- Brand Header -->
      <div class="h-16 px-6 flex items-center gap-3 border-b border-outline-variant/60 bg-white">
        <div class="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center font-display font-extrabold">
          BS
        </div>
        <div>
          <span class="font-display font-extrabold text-primary text-base block leading-tight">BansosSmart AI</span>
          <span class="text-[11px] font-medium text-slate-500">Kelurahan Sukajadi • Portal Petugas</span>
        </div>
      </div>

      <!-- Navigation Links (Seluruh menu memiliki ikon konsisten) -->
      <nav class="p-4 space-y-1.5" aria-label="Navigasi Utama Petugas">
        <a href="#dashboard" class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-white transition">
          <span class="material-symbols-outlined text-[20px]">dashboard</span>
          Ringkasan Tugas
        </a>
        <a href="#penerima" class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-white transition">
          <span class="material-symbols-outlined text-[20px]">groups</span>
          Data Calon Penerima
        </a>
        <a href="#verifikasi" class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-secondary-container text-on-secondary-container">
          <span class="material-symbols-outlined text-[20px]">fact_check</span>
          Verifikasi Lapangan
        </a>
        <a href="#tambah" class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-white transition">
          <span class="material-symbols-outlined text-[20px]">person_add</span>
          Input Usulan Baru
        </a>
        <a href="#chatbot" class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-white transition">
          <span class="material-symbols-outlined text-[20px]">smart_toy</span>
          Asisten Kebijakan AI
        </a>
      </nav>
    </div>

    <!-- Unified Footer Actions (Ganti Peran + Logout Konsisten) -->
    <div class="p-4 border-t border-outline-variant/60 space-y-2 bg-surface-low">
      <button type="button" class="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-outline-variant bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition">
        <span class="material-symbols-outlined text-[18px]">swap_horiz</span>
        Ganti Peran (Admin)
      </button>
      <button type="button" class="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 transition">
        <span class="material-symbols-outlined text-[18px]">logout</span>
        Keluar Sistem
      </button>
    </div>
  </aside>

  <!-- MAIN CONTENT WRAPPER -->
  <div class="lg:pl-72 min-h-screen flex flex-col">
    <!-- Top Header -->
    <header class="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-outline-variant/60 px-4 lg:px-8 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <button type="button" onclick="document.getElementById('sidebar').classList.toggle('-translate-x-full')" aria-label="Buka Menu Navigasi" class="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-surface-low">
          <span class="material-symbols-outlined">menu</span>
        </button>
        <!-- Breadcrumb Sinkron -->
        <nav aria-label="Breadcrumb" class="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5">
          <span>Portal Petugas</span>
          <span>/</span>
          <span class="font-semibold text-primary">Verifikasi Lapangan</span>
        </nav>
      </div>

      <div class="flex items-center gap-3">
        <span class="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-secondary-container/70 text-primary">
          Batch Q2 2025 • RW 03
        </span>
        <button type="button" aria-label="Notifikasi Tugas" class="p-2 rounded-full text-slate-600 hover:bg-surface-low relative">
          <span class="material-symbols-outlined text-[20px]">notifications</span>
          <span class="w-2 h-2 rounded-full bg-amber-600 absolute top-2 right-2"></span>
        </button>
      </div>
    </header>

    <!-- SPLIT-SCREEN VERIFIKASI LAPANGAN -->
    <main class="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
      <!-- Header Kontekstual KPM -->
      <div class="bg-white rounded-2xl border border-outline-variant/60 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2.5">
            <span class="font-mono text-xs font-semibold px-2.5 py-0.5 rounded bg-slate-100 text-slate-700">KRT-004</span>
            <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-tertiary-container text-tertiary">
              Flag AI: Perlu Konfirmasi Lapangan (Skor 78/100)
            </span>
          </div>
          <h1 class="font-display font-bold text-xl text-slate-900 mt-1.5">Ibu Ratna Juwita</h1>
          <p class="text-xs text-slate-500 font-mono mt-0.5">NIK: 327301********04 • Jl. Sukajadi Dalam No. 14, RT 02 / RW 03</p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" class="px-3.5 py-2 rounded-xl border border-outline-variant text-xs font-semibold text-slate-700 hover:bg-surface-low flex items-center gap-1.5">
            <span class="material-symbols-outlined text-[18px]">visibility</span>
            Buka Sensor NIK (Audit)
          </button>
        </div>
      </div>

      <!-- Grid 2 Kolom: Data & Analisis AI vs Bukti Visual & Keputusan -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Kolom Kiri: Data DTKS & Explainable AI -->
        <section class="lg:col-span-5 space-y-4">
          <div class="bg-white rounded-2xl border border-outline-variant/60 p-5 space-y-4">
            <h2 class="font-display font-bold text-base text-slate-900 flex items-center gap-2">
              <span class="material-symbols-outlined text-primary text-[20px]">psychology</span>
              Rekomendasi & Alasan AI
            </h2>
            <div class="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 space-y-1.5">
              <p class="font-semibold">Anomali Terdeteksi oleh Sistem:</p>
              <ul class="list-disc pl-4 space-y-1">
                <li>Keluarga memiliki 3 tanggungan usia sekolah (SD & SMP) dengan status kepala keluarga pekerja harian lepas.</li>
                <li>Data PLN menunjukkan daya listrik <strong>900VA Non-Subsidi</strong> (perlu dipastikan apakah menumpang meteran induk).</li>
              </ul>
            </div>

            <div class="divide-y divide-outline-variant/40 text-sm">
              <div class="py-2.5 flex justify-between">
                <span class="text-slate-500">Program Usulan</span>
                <span class="font-semibold text-slate-900">PKH + BPNT</span>
              </div>
              <div class="py-2.5 flex justify-between">
                <span class="text-slate-500">Jumlah Tanggungan</span>
                <span class="font-semibold text-slate-900">4 Jiwa (1 Lansia, 3 Anak)</span>
              </div>
              <div class="py-2.5 flex justify-between">
                <span class="text-slate-500">Penghasilan Dilaporkan</span>
                <span class="font-semibold text-slate-900">Rp 1.150.000 / bulan</span>
              </div>
              <div class="py-2.5 flex justify-between">
                <span class="text-slate-500">Koordinat Geotag</span>
                <span class="font-mono text-xs text-primary">-6.88942, 107.59611 (Valid)</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Kolom Kanan: Bukti Foto Lapangan & Form Berita Acara -->
        <section class="lg:col-span-7 space-y-4">
          <div class="bg-white rounded-2xl border border-outline-variant/60 p-5 space-y-5">
            <h2 class="font-display font-bold text-base text-slate-900 flex items-center gap-2">
              <span class="material-symbols-outlined text-primary text-[20px]">photo_camera</span>
              Bukti Foto Lapangan & Validasi Petugas
            </h2>

            <!-- Grid Pratinjau Foto -->
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div class="aspect-video rounded-xl bg-surface-low border border-outline-variant/60 flex flex-col items-center justify-center p-2 text-center">
                <span class="material-symbols-outlined text-slate-400">home</span>
                <span class="text-[11px] font-medium text-slate-600 mt-1">Tampak Depan Rumah</span>
              </div>
              <div class="aspect-video rounded-xl bg-surface-low border border-outline-variant/60 flex flex-col items-center justify-center p-2 text-center">
                <span class="material-symbols-outlined text-slate-400">electric_meter</span>
                <span class="text-[11px] font-medium text-slate-600 mt-1">Meteran Listrik (900VA)</span>
              </div>
              <div class="aspect-video rounded-xl bg-surface-low border border-outline-variant/60 flex flex-col items-center justify-center p-2 text-center">
                <span class="material-symbols-outlined text-slate-400">badge</span>
                <span class="text-[11px] font-medium text-slate-600 mt-1">Foto KTP & KK Asli</span>
              </div>
            </div>

            <!-- Form Keputusan Lapangan -->
            <form class="space-y-4 pt-2 border-t border-outline-variant/40">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-2">Keputusan Hasil Survei Lapangan</label>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <label class="flex items-center gap-2 p-3 rounded-xl border border-primary bg-secondary-container/30 text-xs font-semibold text-primary cursor-pointer">
                    <input type="radio" name="keputusan" value="layak" checked class="accent-primary" />
                    Layak Direkomendasikan
                  </label>
                  <label class="flex items-center gap-2 p-3 rounded-xl border border-outline-variant text-xs font-medium text-slate-700 cursor-pointer">
                    <input type="radio" name="keputusan" value="revisi" class="accent-primary" />
                    Perlu Revisi Komponen
                  </label>
                  <label class="flex items-center gap-2 p-3 rounded-xl border border-outline-variant text-xs font-medium text-slate-700 cursor-pointer">
                    <input type="radio" name="keputusan" value="tolak" class="accent-primary" />
                    Tidak Layak / Graduasi
                  </label>
                </div>
              </div>

              <div>
                <label for="catatan" class="block text-xs font-semibold text-slate-700 mb-1.5">
                  Catatan Faktual Petugas (Wajib untuk Berita Acara Muskel)
                </label>
                <textarea id="catatan" rows="3" class="w-full rounded-xl border border-outline-variant p-3 text-sm focus:outline-none focus:border-primary" placeholder="Tuliskan kondisi riil lapangan (misal: Meteran 900VA digunakan bersama 2 KK dalam satu rumah petak)..."></textarea>
              </div>

              <div class="flex justify-end gap-3">
                <button type="button" class="px-4 py-2.5 rounded-xl border border-outline-variant text-xs font-semibold text-slate-700 hover:bg-surface-low">
                  Simpan Draf
                </button>
                <button type="submit" class="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container transition">
                  Sahkan Hasil Verifikasi
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  </div>

</body>
</html>
```

---

## 5. Daftar Periksa Kesiapan Pengembangan (QA Checklist)
* [x] **Konsistensi Shell:** Sidebar `w-72`, ikon navigasi lengkap, tombol *Ganti Peran* & *Logout* seragam antara Admin dan Petugas.
* [x] **Responsivitas Perangkat:** Dukungan *slide-over drawer* untuk layar tablet dan ponsel petugas lapangan.
* [x] **Sinkronisasi Data:** Seluruh entitas KRT, periode batch (`Batch Q2 2025`), dan cakupan wilayah (`RW 01 – RW 08`) konsisten di seluruh tampilan.
* [x] **Kelengkapan Alur:** Mencakup Form Input KPM, Verifikasi Lapangan Split-Screen, Kalibrasi Bobot AI, dan Pengesahan Muskel.