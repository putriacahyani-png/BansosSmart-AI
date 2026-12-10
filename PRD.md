# PRODUCT REQUIREMENTS DOCUMENT (PRD)
## BansosSmart AI — Sistem Rekomendasi dan Analisis Prioritas Penerima Bantuan Sosial

**Versi:** 1.1 (Updated & Refined)  
**Status:** Ready for Development  
**Platform:** Website  
**Target Pengguna:** Admin dan Petugas Desa/Kelurahan  
**Lokasi Simulasi MVP:** Satu Kelurahan/Desa di Kota Bandar Lampung, Lampung

---

# 1. Problem Statement

## 1.1 Latar Belakang Masalah

Penyaluran bantuan sosial membutuhkan data calon penerima yang akurat agar bantuan dapat diprioritaskan kepada masyarakat yang benar-benar membutuhkan. Namun, dalam proses pendataan dan penentuan prioritas, petugas desa atau kelurahan sering menghadapi kendala seperti data masyarakat yang tidak lengkap, data ganda, perubahan kondisi ekonomi yang belum diperbarui, serta proses pemeriksaan manual yang memakan waktu lama.

Selain itu, banyaknya indikator sosial ekonomi yang harus dipertimbangkan membuat petugas membutuhkan alat bantu untuk menganalisis data secara lebih terstruktur. Proses yang masih bergantung pada penilaian manual berpotensi menyebabkan subjektivitas dan perbedaan standar antarpetugas.

BansosSmart AI dikembangkan sebagai sistem pendukung keputusan berbasis website yang memanfaatkan Machine Learning untuk memberikan rekomendasi prioritas calon penerima bantuan sosial. Sistem ini juga menyediakan Explainable AI agar petugas dapat memahami faktor yang memengaruhi rekomendasi, serta chatbot AI kontekstual untuk membantu penggunaan sistem dan menjelaskan hasil analisis.

## 1.2 Siapa yang Dirugikan?

1. **Masyarakat kurang mampu:** Berisiko terlewat atau tidak mendapatkan prioritas yang sesuai karena data tidak lengkap atau proses penyaringan manual yang kurang optimal.
2. **Petugas desa/kelurahan:** Membutuhkan waktu lama untuk mengolah, memeriksa, dan membandingkan data puluhan hingga ratusan calon penerima.
3. **Pemerintah desa/kelurahan:** Kesulitan memperoleh gambaran kondisi sosial ekonomi masyarakat secara cepat dan menentukan urutan prioritas verifikasi lapangan secara transparan.

## 1.3 Problem Utama

Bagaimana membantu petugas desa/kelurahan mengelola data calon penerima bantuan sosial dan menentukan urutan prioritas verifikasi secara lebih cepat, terstruktur, transparan, dan berbasis analisis data?

## 1.4 Solusi Produk

BansosSmart AI menyediakan:

- Pengelolaan dan validasi data calon penerima bantuan sosial.
- Analisis prioritas menggunakan Machine Learning (Batch maupun Individu).
- Skor (0–100) dan kategori rekomendasi prioritas (Tinggi, Sedang, Rendah).
- Penjelasan hasil analisis yang mudah dipahami menggunakan Explainable AI (SHAP).
- Chatbot AI kontekstual sebagai asisten petugas.
- Dashboard interaktif untuk memantau ringkasan data, hasil analisis, dan progres verifikasi.
- Fitur verifikasi lapangan dan pencatatan keputusan akhir oleh petugas.

**Prinsip utama:** AI hanya memberikan rekomendasi urutan prioritas untuk membantu proses verifikasi. AI **tidak** menetapkan kelayakan atau memutuskan penerimaan bantuan secara otomatis.

---

# 2. Target User dan Persona

## 2.1 Target User

Target pengguna utama adalah Admin dan Petugas Desa/Kelurahan dalam satu wilayah kerja yang bertanggung jawab terhadap pendataan, pemeriksaan lapangan, dan pengelolaan informasi calon penerima bantuan sosial.

## 2.2 Persona 1 — Admin Desa/Kelurahan

**Nama:** Andi  
**Usia:** 35 tahun  
**Pekerjaan:** Admin Kantor Kelurahan  

**Karakteristik:**
- Mengelola data masyarakat dan akun petugas lapangan.
- Membutuhkan data yang tersimpan secara terpusat dan rapi.
- Memerlukan laporan rekapitulasi jumlah calon penerima dan hasil analisis.
- Tidak memiliki latar belakang teknis atau pemahaman mendalam tentang Machine Learning.

**Kebutuhan:**
- Mengelola akun petugas dan wilayah tugasnya (RT/RW).
- Melihat seluruh data calon penerima di kelurahannya.
- Memantau hasil analisis AI secara keseluruhan.
- Mengunduh laporan untuk rapat koordinasi.

**Pain Points:**
- Data masyarakat tersebar di berbagai file terpisah.
- Sulit melacak data mana yang sudah diverifikasi dan mana yang belum.
- Rekapitulasi laporan bulanan membutuhkan waktu lama.

## 2.3 Persona 2 — Petugas Pendataan

**Nama:** Siti  
**Usia:** 29 tahun  
**Pekerjaan:** Petugas Pendataan & Verifikasi Lapangan  

**Karakteristik:**
- Melakukan pendataan dan survei kondisi masyarakat di wilayah RT/RW tertentu.
- Memasukkan informasi sosial ekonomi calon penerima ke dalam sistem.
- Membutuhkan tampilan informasi dan penjelasan AI dalam bahasa sehari-hari yang mudah dipahami.

**Kebutuhan:**
- Menambahkan dan memperbarui data masyarakat dengan cepat.
- Melihat urutan rekomendasi prioritas untuk menentukan rumah mana yang harus disurvei lebih dulu.
- Memahami alasan di balik rekomendasi AI.
- Bertanya kepada chatbot jika bingung membaca skor atau menggunakan fitur.

**Pain Points:**
- Kesulitan membandingkan banyak data calon penerima secara manual.
- Tidak mengerti istilah statistik atau cara kerja model Machine Learning.

---

# 3. Goals dan Non-Goals

## 3.1 Product Goals

1. Mempermudah pengelolaan dan standarisasi data calon penerima bantuan sosial.
2. Membantu petugas menentukan urutan prioritas verifikasi menggunakan Machine Learning.
3. Menyediakan penjelasan faktor pendorong rekomendasi melalui Explainable AI dalam bentuk visual dan teks sederhana.
4. Menyediakan chatbot AI kontekstual untuk membantu petugas memahami sistem dan hasil analisis warga tertentu.
5. Menyediakan dashboard untuk memantau kondisi data, distribusi prioritas, dan status verifikasi.
6. Mengurangi waktu rekapitulasi data dan pembuatan laporan manual.

## 3.2 Non-Goals

Hal-hal berikut **tidak** menjadi cakupan MVP:

1. Menggantikan kewenangan pemerintah atau petugas dalam menetapkan penerima bantuan final.
2. Menyalurkan dana atau barang bantuan sosial secara langsung melalui sistem.
3. Mengakses atau mengubah database resmi pemerintah (seperti DTKS/Kemensos) secara langsung tanpa izin dan API resmi.
4. Menggunakan NIK sebagai kunci utama atau menarik data kependudukan Dukcapil secara otomatis.
5. Menjamin bahwa 100% rekomendasi AI bebas dari kesalahan.
6. Menyediakan aplikasi mobile native (Android/iOS).
7. Mengelola banyak desa/kecamatan sekaligus dalam satu *instance* (MVP fokus pada satu kelurahan/desa simulasi).

---

# 4. User Stories

| ID | User Story |
|---|---|
| US-01 | Sebagai admin/petugas, saya ingin login ke sistem supaya data masyarakat hanya dapat diakses oleh pengguna yang berwenang. |
| US-02 | Sebagai admin, saya ingin mengelola akun petugas beserta wilayah kerjanya supaya penggunaan sistem dapat dikontrol. |
| US-03 | Sebagai petugas, saya ingin menambahkan data calon penerima dengan pilihan kategori yang baku supaya data mudah dianalisis. |
| US-04 | Sebagai petugas, saya ingin memperbarui data calon penerima supaya perubahan kondisi ekonomi tetap tercatat. |
| US-05 | Sebagai petugas, saya ingin mendapatkan peringatan jika data yang saya input terindikasi ganda supaya tidak terjadi duplikasi. |
| US-06 | Sebagai petugas, saya ingin menjalankan analisis AI (per data maupun massal) supaya mendapatkan rekomendasi urutan prioritas verifikasi. |
| US-07 | Sebagai petugas, saya ingin melihat skor (0–100) dan kategori prioritas supaya dapat mengurutkan warga yang perlu segera diverifikasi. |
| US-08 | Sebagai petugas, saya ingin melihat faktor yang paling memengaruhi hasil rekomendasi dalam bahasa sederhana supaya hasil AI mudah dipahami. |
| US-09 | Sebagai petugas, saya ingin bertanya kepada chatbot AI mengenai sistem atau data warga yang sedang saya buka supaya mendapat bantuan instan. |
| US-10 | Sebagai admin, saya ingin melihat dashboard ringkasan supaya dapat memantau jumlah data, kategori prioritas, dan progres verifikasi. |
| US-11 | Sebagai petugas, saya ingin mencatat hasil verifikasi lapangan beserta keputusan akhir (Layak/Tidak Layak) supaya tindak lanjut terdokumentasi. |
| US-12 | Sebagai admin, saya ingin mengunduh laporan rekapitulasi (PDF/Excel) supaya hasil pendataan dan analisis dapat digunakan sebagai bahan evaluasi. |

---

# 5. Daftar Fitur: MVP, V2, dan Pengembangan Selanjutnya

## 5.1 MVP — Fitur Wajib

| Fitur | Deskripsi |
|---|---|
| Login dan Autentikasi | Pengguna masuk menggunakan email dan password; akun Admin awal dibuat melalui *database seeder*. |
| Role dan Wilayah Kerja | Membedakan hak akses Admin (seluruh kelurahan) dan Petugas (berdasarkan wilayah RW/RT yang ditugaskan). |
| Dashboard | Menampilkan ringkasan total calon penerima, distribusi kategori prioritas, dan status verifikasi. |
| Manajemen Data Masyarakat | CRUD data calon penerima dengan input terstandarisasi (*dropdown*). |
| Validasi & Deteksi Duplikat | Memeriksa kelengkapan kolom wajib dan mendeteksi potensi data ganda berdasarkan kemiripan nama dan alamat/RT/RW. |
| Machine Learning | Menghasilkan skor (0–100) dan kategori rekomendasi prioritas (Tinggi, Sedang, Rendah) dalam konteks program bantuan aktif. |
| Explainable AI | Menjelaskan faktor utama yang memengaruhi skor rekomendasi menggunakan SHAP dalam bentuk grafik batang sederhana dan teks narasi. |
| Chatbot AI Kontekstual | Menjawab pertanyaan panduan sistem dan menjelaskan hasil analisis warga yang sedang dibuka oleh petugas. |
| Verifikasi Petugas | Mencatat hasil survei lapangan, status verifikasi, dan keputusan akhir petugas (Layak/Tidak Layak) beserta alasannya. |
| Laporan | Menampilkan dan mengunduh rekapitulasi data serta hasil analisis ke format PDF atau Excel. |

## 5.2 V2 — Pengembangan Berikutnya

1. Import data calon penerima secara massal melalui file Excel/CSV.
2. Visualisasi peta sebaran (GIS) calon penerima bantuan sosial per RT/RW.
3. Riwayat (*audit trail*) perubahan kondisi sosial ekonomi masyarakat dari waktu ke waktu.
4. Evaluasi performa model dan *retraining* semi-otomatis menggunakan data hasil verifikasi petugas.
5. Dukungan multi-program bantuan sosial secara bersamaan (PKH, BPNT, BLT Desa).

## 5.3 Pengembangan Jangka Panjang

1. Integrasi API dengan sistem resmi pemerintah daerah/kementerian.
2. Validasi data kependudukan melalui jalur integrasi resmi.
3. Pengembangan aplikasi mobile untuk survei lapangan *offline-first*.
4. Analisis prediksi tren kemiskinan antarwilayah.

---

# 6. Functional Requirements Detail per Fitur MVP

## 6.1 Login dan Autentikasi

**Tujuan:** Memastikan hanya pengguna terdaftar yang dapat mengakses sistem.

**Functional Requirements:**
- FR-01: Sistem menyediakan halaman login menggunakan email dan password.
- FR-02: Akun Admin utama (*Super Admin*) diinisialisasi melalui *database seeder* saat proses *deployment* awal.
- FR-03: Sistem memvalidasi kredensial dan menampilkan pesan kesalahan yang jelas jika gagal.
- FR-04: Sistem mengarahkan pengguna ke dashboard sesuai hak akses setelah berhasil login.
- FR-05: Sistem menyediakan fitur logout dan mengakhiri sesi dengan aman.
- FR-06: Password wajib disimpan menggunakan algoritma *hashing* yang aman (misal: bcrypt/Argon2).

## 6.2 Role dan Hak Akses

**Tujuan:** Membatasi akses berdasarkan peran dan wilayah kerja pengguna.

**Functional Requirements:**
- FR-07: Sistem menyediakan dua role utama: **Admin** dan **Petugas**.
- FR-08: Admin dapat membuat, mengubah, dan menonaktifkan akun Petugas, serta menetapkan wilayah tugasnya (misal: semua RW atau RW tertentu).
- FR-09: Admin dapat melihat dan mengelola seluruh data calon penerima di wilayah kelurahan.
- FR-10: Petugas hanya dapat melihat dan mengelola data calon penerima pada wilayah tugas (RW/RT) yang ditetapkan kepadanya.
- FR-11: Sistem mencatat aktivitas penting pengguna (*audit log*).

## 6.3 Dashboard

**Tujuan:** Menyediakan ringkasan informasi yang mudah dipahami secara visual.

**Functional Requirements:**
- FR-12: Sistem menampilkan total seluruh data calon penerima sesuai hak akses wilayah pengguna.
- FR-13: Sistem menampilkan jumlah calon penerima berdasarkan kategori prioritas (Tinggi, Sedang, Rendah).
- FR-14: Sistem menampilkan jumlah data berdasarkan status verifikasi (Belum Diverifikasi, Sedang Diverifikasi, Selesai Diverifikasi).
- FR-15: Sistem menampilkan grafik batang/lingkaran distribusi kategori prioritas.
- FR-16: Sistem menampilkan peringatan jika terdapat data yang hasil analisisnya sudah usang (*outdated*) akibat perubahan data.
- FR-17: Sistem menyediakan tombol akses cepat menuju halaman tambah data dan halaman analisis AI.

## 6.4 Manajemen Data Calon Penerima

**Tujuan:** Memudahkan petugas mengelola informasi sosial ekonomi masyarakat secara terstandarisasi.

**Functional Requirements:**
- FR-18: Sistem menyediakan formulir penambahan dan perubahan data calon penerima.
- FR-19: Sistem menyediakan fitur melihat detail data, pencarian (berdasarkan nama atau kode keluarga), serta filter (berdasarkan RW/RT, kategori prioritas, dan status verifikasi).
- FR-20: Sistem menyediakan fitur hapus data (*soft delete*) dengan dialog konfirmasi.
- FR-21: **Aturan Deteksi Data Ganda:** Sebelum menyimpan data baru, sistem memeriksa apakah terdapat data dengan kombinasi **Nama Kepala Keluarga yang identik/mirip (>85%) DAN berada di RT/RW yang sama**. Jika ditemukan, sistem menampilkan peringatan konfirmasi kepada petugas.
- FR-22: Jika petugas mengubah data sosial ekonomi pada calon penerima yang sudah pernah dianalisis, sistem otomatis mengubah status analisis sebelumnya menjadi `outdated` (Perlu Analisis Ulang).

**Standarisasi Input Data Calon Penerima (Wajib untuk Konsistensi ML):**
1. **Kode Keluarga (`household_code`):** Kode internal unik otomatis (contoh: `KK-RW01-001`) untuk menghindari penggunaan NIK asli pada tahap MVP.
2. **Nama Kepala Keluarga (`head_name`):** Teks.
3. **Alamat (`address`), RT (`rt`), RW (`rw`):** Teks & Pilihan Baku.
4. **Penghasilan Bulanan (`monthly_income`):** Numerik (Rupiah).
5. **Jumlah Anggota Keluarga (`family_size`):** Numerik (Orang).
6. **Jumlah Tanggungan (`dependents`):** Numerik (Anak sekolah/lansia/disabilitas tidak bekerja).
7. **Status Pekerjaan (`employment_status`):** Pilihan baku (*Dropdown*):
   - `Tidak Bekerja / Menganggur`
   - `Pekerja Lepas / Serabutan`
   - `Buruh / Petani / Nelayan`
   - `Karyawan Swasta / Wiraswasta Kecil`
   - `PNS / TNI / Polri / Pegawai Tetap`
8. **Sumber Penghasilan Utama (`income_source`):** Pilihan baku (*Dropdown*):
   - `Tidak Ada / Bergantung Bantuan`
   - `Upah Harian`
   - `Hasil Pertanian / Melaut`
   - `Gaji Bulanan / Usaha`
9. **Kondisi Tempat Tinggal (`house_condition`):** Pilihan baku (*Dropdown*):
   - `Tidak Layak Huni (Lantai tanah, dinding bambu/kayu lapuk, atap bocor)`
   - `Semi Permanen (Sebagian tembok, lantai semen kasar)`
   - `Permanen Sederhana (Tembok penuh, lantai keramik/plester baik)`
   - `Permanen Mewah / Sangat Baik`
10. **Status Kepemilikan Rumah (`house_ownership`):** Pilihan baku (*Dropdown*):
    - `Menumpang / Tidak Punya Rumah`
    - `Sewa / Kontrak`
    - `Milik Keluarga / Warisan`
    - `Milik Sendiri`
11. **Keterangan Tambahan (`additional_notes`):** Teks opsional (misal: catatan kondisi disabilitas atau penyakit kronis).

## 6.5 Machine Learning — Analisis Prioritas

**Tujuan:** Memberikan skor dan urutan prioritas verifikasi berdasarkan karakteristik sosial ekonomi.

**Functional Requirements:**
- FR-23: Sistem menyediakan dua mode eksekusi analisis: **Analisis Individu** (pada halaman detail warga) dan **Analisis Massal / Batch** (untuk semua data berstatus `belum dianalisis` atau `outdated`).
- FR-24: Sistem memvalidasi bahwa seluruh kolom wajib sudah terisi sebelum mengirim data ke layanan ML.
- FR-25: Sistem menyimpan riwayat hasil analisis beserta versi model dan konteks program bantuan yang digunakan.

**Logika Skor dan Kategori Rekomendasi:**
- Model menggunakan algoritma **Random Forest Classifier** (dengan **XGBoost** sebagai pembanding saat eksperimen) yang dilatih untuk memprediksi probabilitas tingkat kerentanan/prioritas sosial ekonomi.
- **Konversi Skor (0–100):** Skor dihitung dari nilai probabilitas kelas prioritas tinggi yang dihasilkan model ($P(\text{Prioritas}) \times 100$), dibulatkan menjadi angka 0–100 agar mudah dibaca petugas.
- **Pemetaan Kategori:**
  - **Prioritas Tinggi:** Skor `70 – 100` (Sangat direkomendasikan untuk segera disurvei).
  - **Prioritas Sedang:** Skor `40 – 69` (Perlu diverifikasi sesuai kuota).
  - **Prioritas Rendah:** Skor `0 – 39` (Prioritas verifikasi akhir).

**Catatan Penting Dataset:**
- Untuk tahap MVP/simulasi, model dilatih menggunakan dataset publik kemiskinan/sosial ekonomi yang relevan (seperti data survei sosial ekonomi atau dataset kemiskinan terbuka yang disesuaikan fiturnya) atau data sintetis yang divalidasi aturan kemiskinan BPS.

## 6.6 Explainable AI (XAI)

**Tujuan:** Menjelaskan alasan di balik skor rekomendasi dalam bahasa yang mudah dipahami petugas lapangan.

**Functional Requirements:**
- FR-26: Sistem menghitung nilai kontribusi fitur menggunakan library **SHAP** setiap kali prediksi dijalankan.
- FR-27: Sistem menampilkan maksimal **4 faktor paling berpengaruh** terhadap hasil rekomendasi warga tersebut.
- FR-28: Visualisasi ditampilkan dalam bentuk **grafik batang horizontal sederhana** (menunjukkan faktor yang *Meningkatkan Prioritas* vs *Menurunkan Prioritas*), bukan grafik teknis yang rumit.
- FR-29: Sistem menerjemahkan nilai SHAP menjadi kalimat narasi otomatis dalam Bahasa Indonesia.
  - *Contoh output teks:* "Skor prioritas tinggi terutama didorong oleh **Penghasilan Bulanan (Rp 600.000)** dan **Jumlah Tanggungan (4 orang)**."

## 6.7 Chatbot AI Kontekstual

**Tujuan:** Membantu petugas memahami cara penggunaan sistem dan arti hasil analisis warga yang sedang dilihat.

**Functional Requirements:**
- FR-30: Sistem menyediakan widget chatbot pada antarmuka web.
- FR-31: **Mode Kontekstual:** Jika petugas membuka halaman detail calon penerima tertentu dan membuka chatbot, sistem otomatis menyertakan ringkasan data dan hasil SHAP warga tersebut ke dalam konteks prompt chatbot (tanpa mengirim identitas sensitif seperti nama asli/alamat lengkap ke API eksternal).
- FR-32: Chatbot dapat menjawab pertanyaan seputar panduan penggunaan aplikasi dan menjelaskan arti skor/faktor SHAP warga yang sedang dibuka.
- FR-33: Chatbot dilarang memberikan keputusan final ("Warga ini pasti dapat bantuan") dan wajib menyertakan pengingat bahwa keputusan berada di tangan petugas.

## 6.8 Verifikasi Petugas

**Tujuan:** Mendokumentasikan hasil survei lapangan dan keputusan akhir petugas.

**Functional Requirements:**
- FR-34: Petugas dapat memperbarui status verifikasi menjadi: `Belum Diverifikasi`, `Sedang Diverifikasi`, atau `Selesai Diverifikasi`.
- FR-35: Saat status diubah menjadi `Selesai Diverifikasi`, petugas wajib memilih **Keputusan Akhir (`final_decision`)**: `Layak Menerima Bantuan` atau `Tidak Layak Menerima Bantuan`.
- FR-36: Petugas dapat mengisi catatan lapangan (`verification_notes`).
- FR-37: **Wajib Isi Alasan Jika Berbeda:** Jika rekomendasi AI adalah *Prioritas Tinggi* namun petugas memutuskan *Tidak Layak* (atau sebaliknya, AI *Prioritas Rendah* namun petugas memutuskan *Layak*), sistem mewajibkan petugas mengisi kolom `decision_reason`. Data ini sangat berharga untuk bahan evaluasi model ke depannya.

## 6.9 Laporan

**Tujuan:** Memudahkan admin dan petugas mengunduh rekapitulasi data untuk pertanggungjawaban.

**Functional Requirements:**
- FR-38: Sistem menyediakan halaman laporan dengan filter berdasarkan Periode Tanggal, Wilayah (RW), Kategori Prioritas AI, dan Keputusan Akhir Verifikasi.
- FR-39: Sistem menyediakan tombol ekspor laporan ke format **PDF** (siap cetak dengan kop ringkasan) dan **Excel (.xlsx)** untuk pengolahan lanjutan.

---

# 7. Sketsa Data Model (Tersinkronisasi)

## 7.1 Entitas Utama

### A. Users
Menyimpan informasi akun pengguna dan batasan wilayah kerjanya.

| Field | Tipe | Keterangan |
|---|---|---|
| id | UUID | Primary key |
| name | VARCHAR | Nama lengkap pengguna |
| email | VARCHAR | Email login (Unique) |
| password_hash | TEXT | Password terenkripsi |
| role_id | UUID | Foreign key ke `Roles` |
| assigned_rw | VARCHAR | Wilayah tugas RW (misal: `01`, `02`, atau `ALL` untuk Admin) |
| is_active | BOOLEAN | Status aktif akun |
| created_at | TIMESTAMP | Waktu pembuatan akun |

### B. Roles
Menyimpan jenis hak akses pengguna.

| Field | Tipe | Keterangan |
|---|---|---|
| id | UUID | Primary key |
| role_name | VARCHAR | `ADMIN` atau `PETUGAS` |
| description | TEXT | Deskripsi hak akses |

### C. Assistance_Programs
Menyimpan konteks jenis program bantuan sosial.

| Field | Tipe | Keterangan |
|---|---|---|
| id | UUID | Primary key |
| program_name | VARCHAR | Nama program (contoh: `Bantuan Pangan & Tunai Desa`) |
| description | TEXT | Kriteria umum program |
| is_active | BOOLEAN | Status aktif program |

### D. Beneficiaries
Menyimpan data sosial ekonomi calon penerima bantuan sosial.

| Field | Tipe | Keterangan |
|---|---|---|
| id | UUID | Primary key |
| household_code | VARCHAR | Kode unik internal keluarga (Unique) |
| head_name | VARCHAR | Nama kepala keluarga |
| address | TEXT | Alamat jalan/gang |
| rt | VARCHAR | Nomor RT |
| rw | VARCHAR | Nomor RW |
| monthly_income | DECIMAL | Penghasilan bulanan (Rp) |
| family_size | INTEGER | Jumlah anggota keluarga |
| dependents | INTEGER | Jumlah tanggungan |
| employment_status | VARCHAR | Status pekerjaan (Pilihan baku) |
| income_source | VARCHAR | Sumber penghasilan utama (Pilihan baku) |
| house_condition | VARCHAR | Kondisi tempat tinggal (Pilihan baku) |
| house_ownership | VARCHAR | Status kepemilikan rumah (Pilihan baku) |
| additional_notes | TEXT | Keterangan tambahan (Opsional) |
| is_deleted | BOOLEAN | Penanda *soft delete* (Default: `false`) |
| created_by | UUID | Foreign key ke `Users` (Penginput) |
| created_at | TIMESTAMP | Waktu input |
| updated_at | TIMESTAMP | Waktu perubahan terakhir |

### E. Analyses
Menyimpan hasil analisis Machine Learning.

| Field | Tipe | Keterangan |
|---|---|---|
| id | UUID | Primary key |
| beneficiary_id | UUID | Foreign key ke `Beneficiaries` |
| program_id | UUID | Foreign key ke `Assistance_Programs` |
| model_version | VARCHAR | Versi model ML (contoh: `rf-v1.0`) |
| priority_score | DECIMAL | Skor rekomendasi (`0.00` – `100.00`) |
| priority_category | VARCHAR | `TINGGI`, `SEDANG`, atau `RENDAH` |
| analysis_status | VARCHAR | `ACTIVE`, `OUTDATED`, atau `FAILED` |
| created_at | TIMESTAMP | Waktu analisis dijalankan |

### F. Explanations
Menyimpan hasil kontribusi faktor Explainable AI (SHAP).

| Field | Tipe | Keterangan |
|---|---|---|
| id | UUID | Primary key |
| analysis_id | UUID | Foreign key ke `Analyses` |
| feature_name | VARCHAR | Nama indikator (contoh: `monthly_income`) |
| feature_label | VARCHAR | Label ramah pengguna (contoh: `Penghasilan Bulanan`) |
| feature_value | TEXT | Nilai aktual warga (contoh: `Rp 600.000`) |
| contribution_value | DECIMAL | Nilai SHAP (positif = menaikkan prioritas, negatif = menurunkan) |
| explanation_text | TEXT | Narasi penjelasan singkat |

### G. Verifications
Menyimpan hasil survei lapangan dan keputusan akhir petugas.

| Field | Tipe | Keterangan |
|---|---|---|
| id | UUID | Primary key |
| beneficiary_id | UUID | Foreign key ke `Beneficiaries` |
| analysis_id | UUID | Foreign key ke `Analyses` (Referensi analisis saat diverifikasi) |
| officer_id | UUID | Foreign key ke `Users` (Petugas pemeriksa) |
| verification_status | VARCHAR | `BELUM_DIVERIFIKASI`, `SEDANG_DIVERIFIKASI`, `SELESAI` |
| final_decision | VARCHAR | `LAYAK`, `TIDAK_LAYAK`, atau `NULL` (jika belum selesai) |
| verification_notes | TEXT | Catatan hasil survei lapangan |
| decision_reason | TEXT | Alasan wajib jika keputusan berbeda dengan rekomendasi AI |
| verified_at | TIMESTAMP | Waktu verifikasi diselesaikan |

### H. Chat_Histories
Menyimpan riwayat percakapan chatbot.

| Field | Tipe | Keterangan |
|---|---|---|
| id | UUID | Primary key |
| user_id | UUID | Foreign key ke `Users` |
| beneficiary_id | UUID | Nullable; diisi jika chat dilakukan dalam konteks warga tertentu |
| question | TEXT | Pertanyaan pengguna |
| answer | TEXT | Jawaban chatbot |
| created_at | TIMESTAMP | Waktu percakapan |

### I. Audit_Logs
Mencatat aktivitas penting untuk keamanan dan akuntabilitas.

| Field | Tipe | Keterangan |
|---|---|---|
| id | UUID | Primary key |
| user_id | UUID | Foreign key ke `Users` |
| activity | VARCHAR | Jenis aktivitas (`CREATE_DATA`, `UPDATE_DATA`, `RUN_AI`, `VERIFY`, `EXPORT`) |
| description | TEXT | Detail aktivitas |
| created_at | TIMESTAMP | Waktu kejadian |

---

# 8. Edge Case, Keamanan, dan Failure State

## 8.1 Penanganan Edge Case & Kegagalan Sistem

| Kondisi | Perilaku Sistem |
|---|---|
| Data calon penerima tidak lengkap | Tombol analisis dinonaktifkan atau menampilkan pesan kolom mana yang harus dilengkapi. |
| Data terindikasi ganda (Nama mirip + RT/RW sama) | Menampilkan modal peringatan berisi data yang mirip; petugas bisa memilih membatalkan atau tetap menyimpan. |
| Data diubah setelah dianalisis AI | Status pada tabel `Analyses` berubah menjadi `OUTDATED`; UI menampilkan badge *"Data berubah, perlu analisis ulang"*. |
| Model ML *error* atau *timeout* | Sistem tidak menampilkan skor palsu, mencatat log kegagalan, dan menampilkan tombol *"Coba Lagi"*. |
| Petugas tidak setuju dengan rekomendasi AI | Petugas tetap bisa memilih keputusan akhir berbeda dengan syarat wajib mengisi kolom `decision_reason`. |
| Layanan API Chatbot gangguan / limit habis | Sistem menampilkan pesan gangguan dan mengalihkan petugas ke halaman panduan statis (FAQ). |
| Koneksi internet terputus saat simpan data | Form tidak di-reset agar data ketikan petugas tidak hilang, dan muncul notifikasi koneksi terputus. |

## 8.2 Keamanan dan Privasi Data (Data Anonymization)

1. **Perlindungan Identitas di Layanan AI Eksternal:** Saat mengirimkan konteks warga ke API LLM (Chatbot), sistem **hanya** mengirimkan kode keluarga, indikator sosial ekonomi, skor, dan nilai SHAP. Nama kepala keluarga dan alamat detail **tidak** dikirim ke API pihak ketiga.
2. **Pembatasan Akses Wilayah:** API Backend wajib memvalidasi `assigned_rw` milik pengguna pada setiap *request* data agar petugas RW 01 tidak dapat mengakses data RW 02 melalui manipulasi URL/API.
3. **Kredensial Aman:** Password di-hash menggunakan `bcrypt` dan sesi menggunakan token JWT dengan masa berlaku terbatas.

---

# 9. Success Metrics dan Kriteria Selesai (DoD)

## 9.1 Product & Performance Metrics

| Metrik | Target Awal MVP |
|---|---|
| Keberhasilan fungsional utama (CRUD, Login, Export) | 100% lulus uji skenario normal |
| Waktu pemrosesan analisis ML (Single Prediction) | Maksimal 2 detik |
| Waktu pemrosesan analisis ML (Batch 100 data) | Maksimal 10 detik |
| Akurasi deteksi duplikat | Mampu menangkap 100% data uji dengan nama identik di RT/RW sama |

## 9.2 Machine Learning Metrics

| Metrik | Target Awal |
|---|---|
| Precision, Recall, F1-Score | Minimal `0,80` pada data uji (*test set*) |
| Recall Kelas Prioritas Tinggi | Minimal `0,85` (Meminimalkan risiko warga sangat miskin terlewat) |
| Validasi SHAP | Faktor pendorong teratas secara logis sesuai dengan bobot indikator kemiskinan |

## 9.3 Kriteria MVP Dinyatakan Selesai (Definition of Done)

1. Seluruh tabel database sesuai Bagian 7 telah terimplementasi dan memiliki *seeder* akun Admin & data uji.
2. Alur *end-to-end* berjalan lancar: Input Data $\rightarrow$ Validasi Duplikat $\rightarrow$ Analisis ML & SHAP $\rightarrow$ Konsultasi Chatbot Kontekstual $\rightarrow$ Verifikasi Lapangan $\rightarrow$ Ekspor Laporan.
3. Pembatasan hak akses Admin vs Petugas (per RW) berfungsi dengan baik.
4. Model ML dan evaluasi metriknya terdokumentasi dengan jelas beserta batasan penggunaannya.

---

# 10. Keputusan Awal Pengembangan (Resolved Decisions)

Bagian ini mengunci keputusan dari pertanyaan terbuka sebelumnya agar tim pengembang memiliki acuan yang pasti:

| No. | Aspek | Keputusan Final untuk MVP |
|---|---|---|
| 1 | **Wilayah Simulasi** | Ditetapkan pada satu kelurahan simulasi di **Bandar Lampung** (terdiri dari simulasi RW 01 hingga RW 03). |
| 2 | **Konteks Program Bantuan** | Menggunakan **1 program bantuan umum** (*Bantuan Sosial Reguler Desa/Kelurahan*) pada tabel `Assistance_Programs`, namun struktur database sudah mendukung penambahan program di V2. |
| 3 | **Sumber Dataset Training** | Menggunakan dataset sosial ekonomi publik yang telah dibersihkan dan disesuaikan fiturnya, dilengkapi data sintetis terstruktur untuk simulasi pengujian sistem. |
| 4 | **Algoritma Utama** | **Random Forest Classifier** sebagai model utama produksi MVP (dengan probabilitas kelas prioritas dikonversi menjadi skor 0–100), dan **XGBoost** sebagai pembanding saat tahap *modeling*. |
| 5 | **Arsitektur Chatbot** | Menggunakan **LLM API** dengan *system prompt* ketat + injeksi konteks data warga yang sedang dibuka (dianonimkan). Dilengkapi *fallback* pesan gangguan jika API tidak terjangkau. |
| 6 | **Privasi Data Uji** | Tidak menggunakan NIK maupun data asli warga; seluruh data menggunakan kode internal dan data simulasi/anonim. |

---

# 11. Rekomendasi Arsitektur & Stack Teknologi

| Komponen | Rekomendasi | Peran dalam Sistem |
|---|---|---|
| **Frontend** | Next.js (App Router) + Tailwind CSS | Antarmuka pengguna, form terstandarisasi, grafik Recharts, dan widget chatbot. |
| **Backend & ML API** | Python FastAPI | Menangani REST API, autentikasi JWT, logika deteksi duplikat, inferensi Scikit-learn, dan perhitungan SHAP dalam satu ekosistem Python. |
| **Database** | PostgreSQL | Menyimpan data relasional sesuai skema Bagian 7. |
| **ML & XAI Library** | Scikit-learn, SHAP, Pandas, NumPy | Pelatihan model, prediksi skor, dan ekstraksi nilai kontribusi fitur. |
| **Visualisasi** | Recharts | Menampilkan grafik distribusi dashboard dan grafik batang horizontal SHAP. |
| **Export Laporan** | ReportLab / WeasyPrint (PDF) & OpenPyXL (Excel) | Menghasilkan file laporan unduhan dari backend. |