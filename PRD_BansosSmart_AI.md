# PRODUCT REQUIREMENTS DOCUMENT (PRD)

# BansosSmart AI

## Sistem Rekomendasi dan Analisis Prioritas Penerima Bantuan Sosial

**Versi dokumen:** 1.0\
**Tanggal:** 24 November 2026\
**Status:** Draft PRD untuk Proyek Akhir PPSI\
**Domain:** Pemerintahan, pelayanan publik, dan perlindungan sosial\
**Platform utama:** Aplikasi web responsif\
**Wilayah implementasi awal:** Pemerintah daerah di Provinsi Lampung
(pilot pada satu kabupaten/kota atau satu wilayah layanan)

------------------------------------------------------------------------

## 1. Ringkasan Eksekutif

BansosSmart AI adalah sistem informasi pendukung keputusan yang membantu
instansi pemerintah daerah mengelola usulan, verifikasi, analisis, dan
pemeringkatan prioritas calon penerima bantuan sosial. Sistem
mengintegrasikan data pengajuan masyarakat, hasil verifikasi petugas,
indikator kondisi sosial-ekonomi, serta aturan program bantuan yang
ditetapkan pemerintah.

Sistem menggunakan metode analisis berbobot dan komponen AI secara
terbatas untuk menghasilkan **rekomendasi prioritas yang dapat
dijelaskan**. Hasil analisis ditampilkan dalam bentuk skor, faktor yang
memengaruhi skor, kelengkapan data, dan alasan rekomendasi. Petugas
berwenang tetap melakukan pemeriksaan, validasi, dan keputusan akhir
sesuai ketentuan program.

BansosSmart AI **bukan sistem yang secara otomatis menetapkan, menjamin,
atau menolak hak seseorang atas bantuan sosial**. Sistem ini dirancang
sebagai alat bantu administrasi dan pengambilan keputusan agar proses
lebih tertata, konsisten, transparan, terdokumentasi, dan dapat diaudit.

### 1.1 Pernyataan nilai produk

> Membantu pemerintah daerah mengelola data calon penerima bantuan
> sosial secara lebih terstruktur dan menyediakan rekomendasi prioritas
> yang transparan, dapat ditinjau, serta tetap berada di bawah kendali
> petugas berwenang.

### 1.2 Masalah utama yang ingin diselesaikan

-   Data usulan calon penerima dapat tersebar di berbagai berkas atau
    media pencatatan.
-   Petugas membutuhkan proses yang terstruktur untuk memeriksa
    kelengkapan dan kesesuaian data.
-   Penentuan urutan verifikasi atau kunjungan lapangan dapat sulit
    dipantau jika tidak didukung indikator yang konsisten.
-   Riwayat perubahan data, hasil verifikasi, dan alasan keputusan perlu
    terdokumentasi.
-   Pimpinan membutuhkan ringkasan data untuk memantau proses, bukan
    hanya daftar penerima.

------------------------------------------------------------------------

## 2. Latar Belakang dan Konteks

Bantuan sosial merupakan salah satu bentuk dukungan pemerintah kepada
masyarakat yang memenuhi kriteria program. Pengelolaannya melibatkan
beberapa tahapan, mulai dari pendataan atau pengusulan, pemeriksaan
administrasi, verifikasi kondisi, validasi, penetapan sesuai kewenangan,
hingga pemantauan penyaluran.

Dalam pelaksanaannya, pemerintah daerah dapat menghadapi tantangan
berupa perbedaan format data, data tidak lengkap, perubahan kondisi
keluarga, duplikasi usulan, keterbatasan waktu petugas, dan kebutuhan
dokumentasi yang dapat ditelusuri.

BansosSmart AI diusulkan sebagai sistem pendukung proses tersebut.
Produk ini tidak menggantikan basis data nasional, mekanisme resmi
pemerintah, musyawarah atau proses penetapan yang diwajibkan, maupun
kewenangan instansi terkait. Integrasi dengan sistem pemerintah lain
hanya dilakukan apabila tersedia izin, dasar kewenangan, dan mekanisme
teknis yang sah.

### 2.1 Prinsip desain

1.  **Human-in-the-loop:** rekomendasi sistem harus ditinjau petugas;
    keputusan akhir dibuat pejabat atau pihak yang berwenang.
2.  **Explainable by design:** setiap rekomendasi menampilkan indikator
    dan alasan yang dapat dipahami.
3.  **Privacy by design:** data pribadi hanya dikumpulkan sesuai
    kebutuhan dan kewenangan.
4.  **Fairness:** sistem diuji untuk mengurangi bias dan dampak tidak
    adil terhadap kelompok masyarakat.
5.  **Data quality first:** sistem menandai data tidak lengkap atau
    meragukan, bukan mengarang nilai.
6.  **Auditability:** aktivitas penting, perubahan, dan keputusan
    tercatat.
7.  **Accessible service:** antarmuka mudah digunakan petugas dengan
    kemampuan digital yang beragam.

------------------------------------------------------------------------

## 3. Tujuan Produk dan Indikator Keberhasilan

### 3.1 Tujuan produk

-   Memusatkan pencatatan usulan calon penerima bantuan sosial dalam
    satu aplikasi.
-   Mempermudah pemeriksaan kelengkapan dan validasi data.
-   Menyediakan rekomendasi urutan prioritas pemeriksaan berdasarkan
    kriteria program yang dapat dikonfigurasi.
-   Membantu petugas merencanakan verifikasi lapangan.
-   Menyediakan riwayat proses, alasan rekomendasi, dan jejak audit.
-   Menyajikan dashboard untuk pemantauan proses dan pelaporan internal.

### 3.2 Indikator keberhasilan (KPI)

Target berikut merupakan **target awal untuk uji coba proyek**, bukan
klaim hasil yang sudah tercapai. Target perlu disesuaikan setelah
baseline proses diperoleh.

  ----------------------------------------------------------------------------
  Indikator                            Target awal pilot Cara pengukuran
  ------------------------- ---------------------------- ---------------------
  Kelengkapan data wajib                           ≥ 90% Data usulan dengan
                                                         seluruh kolom wajib
                                                         terisi dibanding
                                                         total usulan

  Usulan yang diperiksa                            ≥ 90% Jumlah usulan yang
  melalui sistem                                         diproses dalam
                                                         aplikasi

  Rekomendasi memiliki                              100% Hasil rekomendasi
  alasan yang tampil                                     yang menampilkan
                                                         faktor penyusunnya

  Keputusan petugas                                 100% Keputusan dengan
  tercatat                                               pengguna, waktu, dan
                                                         catatan

  Aktivitas penting                                 100% Pengujian aktivitas
  tercatat di audit log                                  yang diwajibkan

  Waktu administrasi per        Turun dibanding baseline Pengukuran sebelum
  usulan                                                 dan sesudah pilot

  Temuan duplikasi yang           Terukur setiap periode Jumlah potensi
  ditinjau                                               duplikasi yang
                                                         ditandai dan
                                                         ditindaklanjuti

  Keluhan                             0 pada rilis pilot Hasil uji pengguna
  aksesibilitas/usability                                dan pencatatan
  kritis                                                 insiden
  ----------------------------------------------------------------------------

**Catatan evaluasi:** keberhasilan tidak boleh hanya diukur dari
banyaknya rekomendasi yang diterima petugas. Ukur juga akurasi data,
konsistensi proses, tingkat koreksi, keluhan, serta potensi dampak yang
tidak adil.

------------------------------------------------------------------------

## 4. Ruang Lingkup Produk

### 4.1 In-scope (termasuk dalam MVP)

-   Login dan pengelolaan akun berdasarkan peran.
-   Pengelolaan data calon penerima dan anggota keluarga sesuai
    kebutuhan program.
-   Pencatatan usulan dari petugas atau kanal pengajuan yang disetujui.
-   Pemeriksaan kelengkapan data dan dokumen.
-   Penandaan potensi data ganda untuk ditinjau manusia.
-   Pengelolaan kriteria dan bobot analisis oleh administrator
    berwenang.
-   Perhitungan skor prioritas sebagai **alat bantu pengurutan
    pemeriksaan**.
-   Penjelasan faktor yang membentuk skor dan penanda kualitas data.
-   Verifikasi administrasi dan verifikasi lapangan.
-   Tinjauan, koreksi, persetujuan, atau penolakan usulan oleh petugas
    berwenang dengan alasan.
-   Dashboard dan laporan agregat.
-   Riwayat perubahan dan audit log.
-   Ekspor laporan sesuai hak akses.

### 4.2 Out-of-scope (tidak termasuk MVP)

-   Menetapkan penerima bantuan secara otomatis tanpa pemeriksaan
    manusia.
-   Mengganti sistem data resmi pemerintah atau menjadi sumber data
    nasional.
-   Menyalurkan uang atau mengelola rekening penerima.
-   Mengambil data kependudukan, kesehatan, keuangan, atau data
    pemerintah lain tanpa izin dan dasar kewenangan.
-   Melakukan pengenalan wajah, pemantauan lokasi terus-menerus, atau
    profiling tersembunyi.
-   Mempublikasikan identitas, alamat, NIK, kondisi ekonomi, atau status
    bantuan individu ke publik.
-   Memprediksi kemiskinan seseorang dari foto, media sosial, atau data
    yang tidak relevan.
-   Menggunakan AI generatif untuk membuat keputusan kelayakan atau
    menyimpulkan fakta yang tidak ada dalam data.
-   Mengirim keputusan resmi otomatis kepada masyarakat tanpa validasi
    instansi.

### 4.3 Batasan implementasi akademik

Untuk demonstrasi proyek akhir, gunakan data sintetis atau data yang
telah dianonimkan dan mendapat izin. Jangan menggunakan NIK, nomor KK,
alamat rinci, data kesehatan, atau dokumen warga nyata tanpa persetujuan
dan kewenangan yang sah. Hasil demonstrasi tidak boleh dianggap sebagai
penetapan penerima bantuan sungguhan.

------------------------------------------------------------------------

## 5. Pemangku Kepentingan dan Pengguna

  -----------------------------------------------------------------------
  Stakeholder / peran     Kepentingan             Tanggung jawab dalam
                                                  sistem
  ----------------------- ----------------------- -----------------------
  Masyarakat/pengusul     Proses pengusulan jelas Menyampaikan data
                          dan dapat dipantau      melalui kanal yang
                                                  disetujui dan
                                                  memperbaiki data jika
                                                  diminta

  Operator desa/kelurahan Pencatatan dan          Membuat atau
                          pemeriksaan awal        memperbarui usulan
                                                  sesuai kewenangan

  Petugas verifikasi      Data akurat dan proses  Memeriksa dokumen,
                          lapangan terarah        melakukan verifikasi,
                                                  mencatat bukti dan
                                                  temuan

  Admin dinas             Pengelolaan operasional Mengelola akun,
                                                  wilayah, periode,
                                                  program, dan
                                                  konfigurasi sesuai
                                                  kewenangan

  Pejabat/validator       Keputusan               Meninjau rekomendasi
  berwenang               terdokumentasi          dan hasil verifikasi
                                                  serta mencatat
                                                  keputusan

  Kepala dinas/pimpinan   Pemantauan dan evaluasi Melihat dashboard dan
                                                  laporan agregat

  Auditor/pengawas        Akuntabilitas           Memeriksa riwayat
                                                  aktivitas dan dokumen
                                                  sesuai otorisasi

  Tim TI/pengelola sistem Keamanan dan            Memelihara aplikasi,
                          ketersediaan            akses, backup, dan
                                                  pemantauan teknis
  -----------------------------------------------------------------------

**Catatan:** struktur peran di atas adalah rancangan konseptual. Nama
jabatan, kewenangan, dan alur persetujuan wajib disesuaikan dengan
struktur organisasi serta SOP instansi lokasi penelitian.

------------------------------------------------------------------------

## 6. Persona dan Kebutuhan Pengguna

### 6.1 Operator desa/kelurahan

-   Membutuhkan formulir yang mudah dipahami.
-   Ingin mengetahui data atau dokumen yang masih kurang.
-   Membutuhkan daftar usulan berdasarkan wilayah dan status.
-   Tidak boleh mengubah hasil verifikasi atau keputusan di luar
    kewenangannya.

### 6.2 Petugas verifikasi

-   Membutuhkan daftar tugas verifikasi.
-   Ingin melihat ringkasan data dan alasan suatu usulan diprioritaskan
    untuk diperiksa.
-   Membutuhkan formulir temuan lapangan, tanggal pemeriksaan, dan bukti
    pendukung.
-   Harus dapat menandai data yang tidak sesuai atau perlu pemeriksaan
    ulang.

### 6.3 Validator/pejabat berwenang

-   Membutuhkan ringkasan data, hasil verifikasi, dan rekomendasi
    sistem.
-   Harus dapat menerima, mengembalikan untuk perbaikan, atau menolak
    usulan sesuai kewenangan.
-   Harus mengisi alasan keputusan dan tidak diwajibkan mengikuti
    rekomendasi sistem.

### 6.4 Pimpinan

-   Membutuhkan statistik usulan berdasarkan periode, wilayah, program,
    dan status.
-   Membutuhkan tren proses dan beban verifikasi.
-   Hanya melihat data individu apabila memiliki kewenangan dan
    kebutuhan yang sah.

### 6.5 Masyarakat/pengusul (opsional pada MVP)

-   Membutuhkan informasi persyaratan dan tahapan pengusulan.
-   Membutuhkan tanda terima atau nomor referensi.
-   Membutuhkan pemberitahuan status yang aman tanpa membuka informasi
    pribadi pihak lain.

------------------------------------------------------------------------

## 7. Alur Proses Bisnis

### 7.1 Alur utama

1.  **Pembukaan periode/program:** admin mengatur program, periode,
    wilayah, kriteria, dan jadwal.
2.  **Pencatatan usulan:** operator memasukkan data calon penerima
    melalui kanal resmi yang disepakati.
3.  **Pemeriksaan kelengkapan:** sistem memeriksa kolom wajib dan
    dokumen yang dipersyaratkan.
4.  **Pemeriksaan potensi duplikasi:** sistem menandai kemungkinan
    kecocokan data untuk diperiksa petugas.
5.  **Analisis prioritas:** sistem menghitung skor berdasarkan kriteria
    dan bobot yang telah disahkan untuk program tersebut.
6.  **Penugasan verifikasi:** petugas memperoleh daftar pemeriksaan
    berdasarkan wilayah, status, dan prioritas kerja.
7.  **Verifikasi administrasi/lapangan:** petugas mencatat hasil,
    tanggal, catatan, dan bukti yang diperlukan.
8.  **Tinjauan validator:** validator memeriksa seluruh informasi,
    termasuk rekomendasi dan hasil verifikasi.
9.  **Keputusan:** pihak berwenang mencatat keputusan, alasan, dan
    referensi proses penetapan resmi.
10. **Pelaporan dan arsip:** sistem menyimpan riwayat serta menyajikan
    laporan sesuai hak akses.

### 7.2 Status usulan yang disarankan

  -----------------------------------------------------------------------
  Status                              Makna
  ----------------------------------- -----------------------------------
  Draft                               Data masih disusun operator

  Diajukan                            Usulan telah dikirim untuk
                                      pemeriksaan

  Perlu Perbaikan                     Ada data atau dokumen yang perlu
                                      dilengkapi

  Menunggu Verifikasi                 Usulan siap diperiksa petugas

  Dalam Verifikasi                    Pemeriksaan sedang berlangsung

  Menunggu Validasi                   Hasil verifikasi menunggu tinjauan
                                      pihak berwenang

  Direkomendasikan untuk Ditinjau     Sistem memberi urutan prioritas
                                      pemeriksaan; bukan keputusan
                                      penerima

  Disetujui sesuai Proses Resmi       Keputusan telah dicatat berdasarkan
                                      kewenangan dan proses resmi

  Tidak Disetujui                     Usulan tidak disetujui dengan
                                      alasan yang tercatat

  Ditunda                             Proses ditangguhkan dan memerlukan
                                      tindak lanjut

  Diarsipkan                          Periode atau proses telah ditutup
  -----------------------------------------------------------------------

**Penting:** label "Direkomendasikan untuk Ditinjau" tidak boleh
disamakan dengan "layak menerima bantuan". Status keputusan resmi hanya
dapat diisi oleh pihak berwenang setelah prosedur yang berlaku
diselesaikan.

### 7.3 Diagram alur ringkas

``` mermaid
flowchart TD
    A[Admin mengatur program dan kriteria] --> B[Operator mencatat usulan]
    B --> C{Data lengkap?}
    C -- Tidak --> D[Perlu perbaikan]
    D --> B
    C -- Ya --> E[Pemeriksaan potensi duplikasi]
    E --> F[Analisis skor prioritas pemeriksaan]
    F --> G[Petugas melakukan verifikasi]
    G --> H{Hasil verifikasi lengkap?}
    H -- Tidak --> I[Verifikasi ulang atau lengkapi data]
    I --> G
    H -- Ya --> J[Validator meninjau]
    J --> K{Keputusan pihak berwenang}
    K -- Perlu perbaikan --> D
    K -- Disetujui --> L[Catat keputusan sesuai proses resmi]
    K -- Tidak disetujui --> M[Catat alasan dan tindak lanjut]
    L --> N[Dashboard dan arsip]
    M --> N
```

------------------------------------------------------------------------

## 8. Kebutuhan Fungsional (Functional Requirements)

Prioritas menggunakan MoSCoW: **Must** wajib untuk MVP, **Should**
penting tetapi dapat menyusul, **Could** tambahan.

  ---------------------------------------------------------------------------
  ID                Fitur               Deskripsi kebutuhan Prioritas
  ----------------- ------------------- ------------------- -----------------
  FR-01             Autentikasi         Pengguna masuk dan  Must
                                        keluar menggunakan  
                                        akun terdaftar      

  FR-02             Role-based access   Sistem membatasi    Must
                                        menu dan data       
                                        sesuai              
                                        peran/wilayah       

  FR-03             Manajemen pengguna  Admin membuat,      Must
                                        mengubah,           
                                        menonaktifkan akun, 
                                        dan menetapkan      
                                        peran               

  FR-04             Data calon penerima Operator mencatat   Must
                                        dan memperbarui     
                                        data sesuai         
                                        kebutuhan program   

  FR-05             Data keluarga       Sistem mencatat     Should
                                        komposisi keluarga  
                                        yang relevan dan    
                                        diizinkan           

  FR-06             Pengelolaan program Admin mengatur nama Must
                                        program, periode,   
                                        wilayah, dan        
                                        persyaratan         

  FR-07             Dokumen pendukung   Sistem mengunggah,  Must
                                        memeriksa format,   
                                        dan menyimpan       
                                        dokumen dengan      
                                        akses terbatas      

  FR-08             Validasi formulir   Sistem memeriksa    Must
                                        format, kolom       
                                        wajib, dan          
                                        konsistensi data    
                                        dasar               

  FR-09             Deteksi potensi     Sistem menandai     Should
                    duplikasi           kemungkinan data    
                                        sama untuk ditinjau 
                                        manusia             

  FR-10             Pengaturan kriteria Admin berwenang     Must
                                        mengatur indikator, 
                                        bobot, dan aturan   
                                        per program         

  FR-11             Analisis prioritas  Sistem menghitung   Must
                                        skor dan urutan     
                                        pemeriksaan         
                                        berdasarkan aturan  
                                        aktif               

  FR-12             Penjelasan skor     Sistem menampilkan  Must
                                        kontribusi          
                                        indikator, bobot,   
                                        dan versi aturan    

  FR-13             Penugasan           Admin/koordinator   Must
                    verifikasi          menetapkan petugas  
                                        dan daftar tugas    

  FR-14             Form verifikasi     Petugas mencatat    Must
                                        hasil pemeriksaan   
                                        dan bukti pendukung 

  FR-15             Tinjauan validator  Validator meninjau  Must
                                        data dan hasil      
                                        verifikasi          

  FR-16             Keputusan dan       Pihak berwenang     Must
                    alasan              mencatat keputusan  
                                        dan alasan wajib    

  FR-17             Riwayat proses      Sistem menampilkan  Must
                                        perubahan status    
                                        dan waktu proses    

  FR-18             Dashboard           Sistem menampilkan  Must
                                        statistik agregat   
                                        berdasarkan filter  
                                        yang diizinkan      

  FR-19             Laporan             Sistem menghasilkan Must
                                        laporan dan ekspor  
                                        sesuai hak akses    

  FR-20             Audit log           Sistem merekam      Must
                                        aktivitas penting   
                                        pengguna            

  FR-21             Notifikasi          Sistem memberi      Should
                                        notifikasi status   
                                        dan tugas kepada    
                                        pengguna terkait    

  FR-22             Kanal pengajuan     Masyarakat mengirim Could
                    masyarakat          usulan melalui      
                                        kanal yang          
                                        disetujui instansi  

  FR-23             Integrasi eksternal Pertukaran data     Could
                                        dengan sistem resmi 
                                        melalui API yang    
                                        sah                 

  FR-24             Riwayat             Sistem mencatat     Should
                    keberatan/koreksi   permintaan koreksi  
                                        dan tindak lanjut   
  ---------------------------------------------------------------------------

### 8.1 Aturan validasi data

-   Kolom wajib ditentukan berdasarkan kebutuhan dan aturan program.
-   Sistem tidak boleh mengisi data yang hilang dengan nilai rekaan.
-   Nilai kosong harus ditampilkan sebagai "belum tersedia" atau "perlu
    verifikasi".
-   Dokumen yang gagal diunggah harus menghasilkan pesan kesalahan yang
    jelas.
-   Perubahan data penting harus mencatat pengguna, waktu, nilai
    sebelum/sesudah, dan alasan.
-   Potensi duplikasi hanya menjadi penanda pemeriksaan, bukan alasan
    otomatis untuk menghapus atau menolak usulan.

------------------------------------------------------------------------

## 9. Rancangan Analisis Prioritas dan AI

### 9.1 Tujuan komponen analisis

Komponen analisis digunakan untuk membantu **mengurutkan usulan yang
perlu diperiksa lebih dahulu**, bukan untuk menentukan secara otomatis
siapa yang berhak menerima bantuan.

### 9.2 Pendekatan yang direkomendasikan

Untuk MVP, gunakan metode **Multi-Criteria Decision Making (MCDM)
berbasis Weighted Scoring** yang transparan dan dapat diuji. Komponen AI
dapat ditambahkan setelah data berkualitas, aturan program jelas, dan
hasil evaluasi tersedia.

Contoh kriteria konseptual untuk prototipe:

  -----------------------------------------------------------------------
  Kriteria contoh         Contoh indikator        Catatan
  ----------------------- ----------------------- -----------------------
  Kondisi sosial-ekonomi  Indikator kondisi       Harus sesuai definisi
                          ekonomi yang diakui     resmi program
                          program                 

  Beban tanggungan        Jumlah anggota keluarga Perlu definisi dan
                          yang menjadi tanggungan bukti yang jelas

  Kondisi tempat tinggal  Indikator kondisi       Jangan menilai hanya
                          hunian yang relevan     dari foto

  Kerentanan khusus       Kondisi yang secara sah Data sensitif dibatasi
                          menjadi kriteria        ketat
                          program                 

  Perubahan kondisi       Perubahan ekonomi atau  Perlu tanggal dan
                          keadaan keluarga        sumber verifikasi

  Kelengkapan dan         Kelengkapan bukti dan   Sebaiknya menjadi
  validitas data          status verifikasi       indikator kualitas data
                                                  terpisah, bukan ukuran
                                                  kemiskinan
  -----------------------------------------------------------------------

Daftar tersebut hanya contoh untuk rancangan akademik. Kriteria final
harus mengikuti pedoman program bantuan yang benar-benar menjadi objek
penelitian dan disahkan instansi terkait. Jangan mencampurkan kriteria
dari program yang berbeda.

### 9.3 Contoh rumus Weighted Scoring

Jika indikator telah ditetapkan dan dinormalisasi pada skala yang sama:

\[ S_i = `\sum`{=tex}*{j=1}\^{n} w_j `\times `{=tex}x*{ij} \]

Keterangan: - (S_i): skor analisis untuk usulan ke-i. - (w_j): bobot
kriteria ke-j. - (x\_{ij}): nilai ternormalisasi usulan ke-i pada
kriteria ke-j. - Jumlah bobot (w_j) = 1 atau 100%.

**Ilustrasi angka semata, bukan bobot resmi:**

  Kriteria                            Bobot ilustrasi
  --------------------------------- -----------------
  Indikator kondisi ekonomi                       35%
  Beban tanggungan                                20%
  Kondisi tempat tinggal                          15%
  Kerentanan sesuai program                       20%
  Perubahan kondisi terverifikasi                 10%
  **Total**                                  **100%**

Skor hanya membantu mengurutkan pemeriksaan. Ambang kategori seperti
tinggi/sedang/rendah harus ditetapkan melalui uji, kajian, dan
persetujuan instansi. Jangan menampilkan skor sebagai probabilitas
seseorang miskin atau pasti berhak menerima bantuan.

### 9.4 Penanganan data tidak lengkap

-   Sistem menampilkan tingkat kelengkapan secara terpisah dari skor
    prioritas.
-   Jika indikator penting belum tersedia, sistem memberi status "data
    belum cukup untuk dianalisis".
-   Sistem tidak mengasumsikan bahwa data kosong berarti kondisi ekonomi
    baik atau buruk.
-   Petugas dapat mengirim usulan untuk perbaikan atau verifikasi
    tambahan.
-   Sistem mencatat alasan dan sumber setiap nilai yang digunakan.

### 9.5 Peran AI yang diperbolehkan

AI dapat digunakan secara terbatas untuk: - Menandai pola data tidak
konsisten untuk pemeriksaan. - Mengelompokkan laporan atau catatan
petugas berdasarkan kategori yang telah ditentukan. - Membantu menemukan
potensi duplikasi berdasarkan atribut yang diizinkan. - Menyusun
ringkasan administratif dari data yang telah diverifikasi, dengan tautan
ke sumber data. - Memberikan penjelasan sederhana mengenai faktor
pembentuk skor.

AI tidak boleh: - Menetapkan atau menolak penerima bantuan secara
otomatis. - Menebak pendapatan, kesehatan, agama, etnis, atau kondisi
pribadi dari data tidak relevan. - Menggunakan atribut sensitif atau
proxy yang tidak sah untuk membuat peringkat. - Menghasilkan fakta,
bukti, atau alasan keputusan yang tidak terdapat dalam sumber. -
Mengubah kriteria atau bobot tanpa persetujuan dan pencatatan.

### 9.6 Explainability dan kontrol

Setiap hasil analisis minimal menampilkan: - Skor dan urutan
pemeriksaan. - Daftar kriteria yang digunakan. - Bobot dan kontribusi
tiap kriteria. - Data sumber serta status verifikasinya. - Versi
konfigurasi atau model yang digunakan. - Peringatan data kosong atau
tidak konsisten. - Tanggal perhitungan. - Penjelasan bahwa hasil bukan
keputusan kelayakan final.

### 9.7 Evaluasi dan pengawasan model

Sebelum digunakan untuk mendukung proses operasional: - Uji hasil pada
data yang sah, representatif, dan telah diminimalkan. - Bandingkan hasil
dengan pemeriksaan manusia dan aturan program. - Ukur tingkat kesalahan,
tingkat koreksi petugas, dan dampak per kelompok yang relevan serta sah
untuk dievaluasi. - Lakukan pengujian bias dan tinjauan oleh pihak yang
memahami program. - Sediakan mekanisme menghentikan fitur analisis
apabila ditemukan hasil yang merugikan atau tidak dapat dijelaskan. -
Catat versi data, aturan, dan model agar hasil dapat direproduksi.

Untuk proyek akademik tanpa dataset berizin, gunakan data sintetis dan
jelaskan bahwa evaluasi hanya membuktikan fungsi prototipe, bukan
kelayakan operasional.

------------------------------------------------------------------------

## 10. Kebutuhan Non-Fungsional (Non-Functional Requirements)

  -----------------------------------------------------------------------
  ID                      Aspek                   Kebutuhan
  ----------------------- ----------------------- -----------------------
  NFR-01                  Keamanan                Seluruh koneksi
                                                  menggunakan HTTPS pada
                                                  lingkungan produksi

  NFR-02                  Autentikasi             Kata sandi disimpan
                                                  dalam bentuk hash yang
                                                  aman; jangan menyimpan
                                                  kata sandi asli

  NFR-03                  Otorisasi               Akses data dibatasi
                                                  berdasarkan peran,
                                                  wilayah, dan kebutuhan
                                                  kerja

  NFR-04                  Privasi                 Data pribadi
                                                  diminimalkan, dibatasi
                                                  tujuannya, dan tidak
                                                  ditampilkan ke publik

  NFR-05                  Audit                   Aktivitas penting
                                                  tercatat dan log
                                                  dilindungi dari
                                                  perubahan tidak sah

  NFR-06                  Ketersediaan            Target awal
                                                  ketersediaan pilot
                                                  ditetapkan bersama
                                                  pengelola; gangguan
                                                  harus tercatat

  NFR-07                  Kinerja                 Halaman utama dan
                                                  daftar data
                                                  dioptimalkan agar
                                                  responsif pada jaringan
                                                  umum

  NFR-08                  Usability               Formulir menggunakan
                                                  bahasa Indonesia yang
                                                  jelas dan validasi yang
                                                  mudah dipahami

  NFR-09                  Aksesibilitas           Antarmuka dapat
                                                  digunakan dengan
                                                  keyboard, kontras
                                                  memadai, dan label
                                                  formulir jelas

  NFR-10                  Kompatibilitas          Mendukung browser
                                                  modern pada desktop dan
                                                  perangkat mobile

  NFR-11                  Backup                  Backup berkala dan
                                                  prosedur pemulihan
                                                  diuji

  NFR-12                  Skalabilitas            Struktur data mendukung
                                                  penambahan wilayah dan
                                                  program tanpa mengubah
                                                  proses inti

  NFR-13                  Maintainability         Kriteria, bobot, dan
                                                  periode dapat dikelola
                                                  tanpa mengubah kode
                                                  inti

  NFR-14                  Integritas              Validasi sisi server
                                                  diterapkan untuk data
                                                  penting dan transaksi
                                                  status

  NFR-15                  Retensi                 Masa simpan dan
                                                  penghapusan data
                                                  mengikuti kebijakan
                                                  serta ketentuan yang
                                                  berlaku
  -----------------------------------------------------------------------

### 10.1 Privasi dan keamanan data

Karena sistem dapat memproses data pribadi dan informasi sosial-ekonomi,
implementasi harus: - Memiliki dasar pemrosesan dan kewenangan yang
jelas. - Mengumpulkan data seminimal mungkin. - Memisahkan data
identitas dari data analisis bila memungkinkan. - Menyamarkan identitas
pada dashboard agregat. - Membatasi unduhan dan pencetakan data
individu. - Menggunakan kontrol akses, enkripsi, backup, dan pengelolaan
sesi. - Memiliki prosedur penanganan insiden dan pencabutan akses. -
Menetapkan masa retensi serta prosedur pemusnahan data. - Melakukan
penilaian risiko privasi sebelum pilot.

Rancangan harus ditinjau terhadap peraturan perlindungan data pribadi,
kearsipan, keterbukaan informasi, dan aturan bantuan sosial yang berlaku
pada saat implementasi. Dokumen ini bukan pendapat hukum.

------------------------------------------------------------------------

## 11. Rancangan Menu dan Navigasi

### 11.1 Menu operator

-   Dashboard
-   Data Calon Penerima
-   Tambah Usulan
-   Pemeriksaan Kelengkapan
-   Status Usulan
-   Laporan Wilayah
-   Profil

### 11.2 Menu petugas verifikasi

-   Dashboard Tugas
-   Daftar Verifikasi
-   Detail Usulan
-   Form Hasil Verifikasi
-   Riwayat Verifikasi
-   Notifikasi

### 11.3 Menu validator

-   Dashboard Validasi
-   Usulan Menunggu Validasi
-   Detail dan Hasil Pemeriksaan
-   Rekomendasi Analisis
-   Keputusan dan Alasan
-   Riwayat Keputusan

### 11.4 Menu administrator

-   Dashboard
-   Pengguna dan Hak Akses
-   Wilayah
-   Program Bantuan
-   Periode
-   Kriteria dan Bobot
-   Aturan Validasi
-   Audit Log
-   Laporan
-   Pengaturan Sistem

### 11.5 Menu pimpinan

-   Ringkasan Dashboard
-   Statistik per Wilayah
-   Statistik per Program
-   Progres Verifikasi
-   Ringkasan Keputusan
-   Laporan Kinerja

------------------------------------------------------------------------

## 12. Kebutuhan Data dan Entitas Utama

Rancangan awal entitas basis data:

  -----------------------------------------------------------------------
  Entitas                 Fungsi                  Contoh atribut
  ----------------------- ----------------------- -----------------------
  users                   Akun pengguna           id, nama, username,
                                                  password_hash, status

  roles                   Peran pengguna          id, nama_role

  user_role_assignments   Hubungan akun dan       user_id, role_id,
                          peran/wilayah           wilayah_id

  regions                 Data wilayah            id, nama, tipe_wilayah,
                                                  parent_id

  assistance_programs     Program bantuan         id, nama_program,
                                                  deskripsi, status

  program_periods         Periode program         id, program_id,
                                                  tanggal_mulai,
                                                  tanggal_selesai

  applicants              Data minimal calon      id, kode_referensi,
                          penerima                wilayah_id, status

  household_members       Data anggota keluarga   id, applicant_id,
                          yang relevan            relasi, indikator yang
                                                  diperlukan

  submissions             Data pengajuan/usulan   id, applicant_id,
                                                  program_period_id,
                                                  tanggal, status

  documents               Dokumen pendukung       id, submission_id,
                                                  jenis, file_key,
                                                  status_verifikasi

  criteria                Kriteria program        id, program_id, nama,
                                                  deskripsi, bobot, versi

  criterion_values        Nilai kriteria dan      id, submission_id,
                          sumber                  criteria_id, nilai,
                                                  sumber,
                                                  status_verifikasi

  analysis_runs           Riwayat analisis        id, submission_id,
                                                  skor, versi_aturan,
                                                  waktu

  analysis_details        Rincian kontribusi skor id, analysis_run_id,
                                                  criteria_id, kontribusi

  verification_tasks      Penugasan verifikasi    id, submission_id,
                                                  petugas_id, status

  verification_results    Hasil verifikasi        id, task_id, hasil,
                                                  catatan, waktu

  decisions               Keputusan pihak         id, submission_id,
                          berwenang               keputusan, alasan,
                                                  approver_id

  notifications           Notifikasi              id, user_id, pesan,
                                                  status_baca

  audit_logs              Jejak aktivitas         id, user_id, aksi,
                                                  objek, waktu, metadata
  -----------------------------------------------------------------------

**Prinsip desain data:** - Gunakan kode referensi internal; jangan
tampilkan NIK sebagai ID aplikasi. - Simpan dokumen pada penyimpanan
privat, bukan folder publik. - Simpan versi kriteria dan bobot agar
analisis lama tetap dapat ditelusuri. - Terapkan batas akses hingga
tingkat wilayah bila dibutuhkan. - Hindari menyimpan atribut sensitif
yang tidak diperlukan untuk program. - Tetapkan kebijakan retensi untuk
setiap kategori data.

------------------------------------------------------------------------

## 13. Rancangan Dashboard dan Laporan

### 13.1 Dashboard operasional

Kartu ringkasan yang dapat ditampilkan: - Total usulan pada periode
aktif. - Usulan menunggu pemeriksaan. - Usulan dalam verifikasi. -
Usulan perlu perbaikan. - Usulan menunggu validasi. - Jumlah tugas
verifikasi yang belum selesai.

### 13.2 Visualisasi

-   Grafik jumlah usulan per wilayah.
-   Grafik status proses.
-   Tren usulan per periode.
-   Peta sebaran agregat berdasarkan wilayah, jika data lokasi memadai
    dan aman.
-   Grafik kelengkapan data.
-   Grafik durasi rata-rata tahapan proses.
-   Ringkasan koreksi dan potensi duplikasi yang telah ditinjau.

### 13.3 Laporan

-   Rekap usulan per program dan periode.
-   Rekap status berdasarkan wilayah.
-   Rekap hasil verifikasi.
-   Rekap keputusan dan alasan.
-   Rekap aktivitas petugas.
-   Rekap kualitas data.
-   Riwayat perubahan kriteria dan bobot.

Dashboard publik, jika kelak dibuat, hanya boleh menampilkan informasi
agregat yang telah ditinjau risiko identifikasinya. Jangan menampilkan
daftar nama atau status bantuan individu secara terbuka.

------------------------------------------------------------------------

## 14. User Stories dan Acceptance Criteria

  -----------------------------------------------------------------------
  ID                      User story              Kriteria penerimaan
  ----------------------- ----------------------- -----------------------
  US-01                   Sebagai operator, saya  Data valid tersimpan,
                          ingin memasukkan usulan memperoleh kode
                          agar data tercatat      referensi, dan status
                          terstruktur             awal tampil

  US-02                   Sebagai operator, saya  Sistem menandai
                          ingin mengetahui data   kolom/dokumen yang
                          yang belum lengkap      belum terpenuhi dan
                                                  memberi petunjuk

  US-03                   Sebagai petugas, saya   Daftar hanya
                          ingin melihat daftar    menampilkan tugas
                          tugas verifikasi        sesuai penugasan dan
                                                  kewenangan

  US-04                   Sebagai petugas, saya   Hasil, waktu, catatan,
                          ingin mencatat hasil    dan bukti tersimpan
                          verifikasi              serta memiliki riwayat

  US-05                   Sebagai validator, saya Skor, kriteria, bobot,
                          ingin melihat alasan    sumber, dan versi
                          rekomendasi             aturan dapat ditinjau

  US-06                   Sebagai validator, saya Sistem meminta
                          ingin mencatat          keputusan dan alasan
                          keputusan sendiri       serta merekam identitas
                                                  dan waktu

  US-07                   Sebagai admin, saya     Perubahan hanya dapat
                          ingin mengubah kriteria dilakukan peran
                          program                 berwenang dan
                                                  menghasilkan versi baru

  US-08                   Sebagai pimpinan, saya  Dashboard menampilkan
                          ingin melihat statistik agregat sesuai filter
                          proses                  dan hak akses

  US-09                   Sebagai auditor, saya   Aktivitas penting dapat
                          ingin memeriksa riwayat ditelusuri dan tidak
                          perubahan               dapat diubah oleh
                                                  pengguna biasa

  US-10                   Sebagai pengguna, saya  Pengguna tidak dapat
                          ingin data saya         membuka data di luar
                          terlindungi             kewenangannya
  -----------------------------------------------------------------------

### 14.1 Definition of Done untuk fitur kritis

Fitur dianggap selesai apabila: - Skenario normal dan skenario gagal
telah diuji. - Hak akses telah diuji menggunakan beberapa peran. -
Validasi sisi server berjalan. - Perubahan penting tercatat di audit
log. - Pesan kesalahan dapat dipahami. - Tidak ada data pribadi yang
tampil pada halaman tanpa otorisasi. - Dokumentasi singkat penggunaan
tersedia.

------------------------------------------------------------------------

## 15. Rancangan Teknologi (Usulan)

Teknologi berikut merupakan pilihan awal dan dapat disesuaikan dengan
kemampuan tim serta lingkungan kampus.

  -----------------------------------------------------------------------
  Lapisan                 Teknologi usulan        Kegunaan
  ----------------------- ----------------------- -----------------------
  Frontend                HTML, CSS, JavaScript,  Antarmuka web responsif
                          Bootstrap atau          
                          framework sejenis       

  Backend                 Laravel/PHP atau        Logika aplikasi dan API
                          framework yang dikuasai 
                          tim                     

  Database                MySQL atau PostgreSQL   Penyimpanan data
                                                  terstruktur

  Analisis                Python untuk prototipe  Perhitungan skor dan
                          analisis, atau modul    evaluasi
                          backend                 

  Visualisasi             Chart.js atau library   Grafik dashboard
                          sejenis                 

  Peta                    Leaflet dan sumber peta Pemetaan wilayah/lokasi
                          yang sesuai lisensi     

  Penyimpanan dokumen     Penyimpanan privat di   Dokumen dengan kontrol
                          server                  akses

  Version control         Git                     Kolaborasi dan riwayat
                                                  kode
  -----------------------------------------------------------------------

**Catatan arsitektur:** MVP sebaiknya menggunakan arsitektur sederhana
dan modular. Hindari microservices atau integrasi eksternal yang
kompleks sebelum kebutuhan dan akses instansi dipastikan.

------------------------------------------------------------------------

## 16. Roadmap Pengembangan

Contoh roadmap delapan minggu untuk proyek akademik. Jadwal dapat
disesuaikan dengan kalender perkuliahan.

  --------------------------------------------------------------------------
  Minggu            Tahap             Aktivitas            Hasil
  ----------------- ----------------- -------------------- -----------------
  1                 Discovery         Identifikasi         Rumusan masalah
                                      masalah,             dan ruang lingkup
                                      stakeholder, dan     
                                      proses berjalan      

  2                 Analisis          Wawancara/simulasi   Dokumen kebutuhan
                    kebutuhan         kebutuhan, user      
                                      story, kebutuhan     
                                      fungsional           

  3                 Desain            Use case, activity   Desain sistem
                                      diagram, ERD,        
                                      wireframe, alur      
                                      status               

  4                 Fondasi aplikasi  Login, role,         Kerangka aplikasi
                                      wilayah, program,    
                                      dan struktur         
                                      database             

  5                 Modul data        Data usulan,         Modul pendataan
                                      dokumen, validasi,   
                                      dan status           

  6                 Modul analisis    Kriteria, bobot,     Modul rekomendasi
                                      skor, penjelasan,    
                                      dan penugasan        

  7                 Modul verifikasi  Form verifikasi,     Modul operasional
                                      validasi keputusan,  
                                      dashboard, audit log 

  8                 Pengujian dan     UAT, uji hak akses,  Prototipe dan
                    dokumentasi       uji data sintetis,   laporan
                                      perbaikan,           
                                      dokumentasi          
  --------------------------------------------------------------------------

### 16.1 Tahapan rilis

-   **Prototype:** alur utama dan tampilan menggunakan data sintetis.
-   **MVP akademik:** modul inti berfungsi, termasuk analisis berbobot
    yang dapat dijelaskan.
-   **Pilot terbatas:** hanya setelah ada persetujuan instansi, tata
    kelola data, pengujian keamanan, dan SOP.
-   **Pengembangan lanjutan:** integrasi resmi, notifikasi, dan analitik
    tambahan setelah evaluasi.

------------------------------------------------------------------------

## 17. Strategi Pengujian

### 17.1 Pengujian fungsional

-   Login dan logout.
-   Pembatasan akses berdasarkan peran dan wilayah.
-   Tambah, ubah, lihat, dan arsip data.
-   Validasi kolom dan dokumen.
-   Perhitungan skor sesuai bobot.
-   Penanganan data kosong.
-   Penugasan dan hasil verifikasi.
-   Keputusan dan alasan.
-   Ekspor laporan.
-   Audit log.

### 17.2 Pengujian analisis

-   Pastikan jumlah bobot sesuai ketentuan konfigurasi.
-   Uji contoh data dengan perhitungan manual.
-   Uji perubahan bobot dan pastikan versi lama tetap tercatat.
-   Uji data tidak lengkap agar tidak menghasilkan kesimpulan palsu.
-   Uji perubahan nilai satu kriteria untuk memastikan kontribusi skor
    sesuai rumus.
-   Tinjau hasil bersama pihak yang memahami kriteria program.
-   Uji potensi bias dan dampak berbeda pada kelompok yang relevan
    secara sah.

### 17.3 Pengujian keamanan dan privasi

-   Pengguna tidak dapat melihat data di luar wilayah/perannya.
-   Dokumen privat tidak dapat dibuka hanya dengan menebak URL.
-   Kata sandi tidak tersimpan dalam teks biasa.
-   Input berbahaya ditangani dengan aman.
-   Ekspor data dibatasi dan tercatat.
-   Audit log tidak dapat dimodifikasi pengguna biasa.
-   Backup dan pemulihan diuji.
-   Data sintetis digunakan untuk demonstrasi akademik.

### 17.4 User Acceptance Test (UAT)

UAT dilakukan bersama perwakilan pengguna atau responden simulasi.
Skenario mencakup pencatatan usulan, pemeriksaan data, verifikasi,
tinjauan rekomendasi, pencatatan keputusan, dan pembuatan laporan.

------------------------------------------------------------------------

## 18. Risiko dan Mitigasi

  -----------------------------------------------------------------------
  Risiko                  Dampak                  Mitigasi
  ----------------------- ----------------------- -----------------------
  Data tidak lengkap atau Rekomendasi tidak dapat Validasi, penanda data
  tidak akurat            diandalkan              kosong, dan verifikasi
                                                  manusia

  Bias pada               Kelompok tertentu       Tinjauan kriteria, uji
  kriteria/bobot          dirugikan               dampak, dokumentasi,
                                                  dan evaluasi berkala

  Rekomendasi dianggap    Salah persepsi dan      Label yang jelas,
  keputusan final         potensi ketidakadilan   pelatihan, dan
                                                  keputusan manusia

  Kebocoran data pribadi  Kerugian warga dan      Minimasi data,
                          instansi                enkripsi, akses
                                                  berbasis peran, dan
                                                  audit

  Duplikasi data          Penghitungan ganda atau Penanda potensi
                          penolakan keliru        duplikasi dan
                                                  pemeriksaan manual

  Perubahan kebijakan     Kriteria sistem tidak   Versi aturan,
  program                 lagi sesuai             konfigurasi per
                                                  program, dan
                                                  persetujuan perubahan

  Tidak ada akses ke data Pengembangan terhambat  Gunakan data sintetis
  resmi                                           untuk akademik; jangan
                                                  melakukan scraping
                                                  tanpa izin

  Pengguna kurang         Adopsi rendah           Antarmuka sederhana,
  terbiasa dengan                                 panduan, dan pelatihan
  aplikasi                                        

  Integrasi sistem tidak  Proses manual tetap     Jadikan integrasi fitur
  tersedia                diperlukan              lanjutan dan sediakan
                                                  impor yang terkontrol

  Gangguan                Layanan terganggu       Backup, pemantauan, dan
  server/kehilangan data                          prosedur pemulihan
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 19. Asumsi dan Ketergantungan

### Asumsi

-   Terdapat instansi atau unit pemerintah daerah yang bersedia menjadi
    lokasi studi atau sumber validasi proses.
-   Alur dan kriteria program bantuan yang dipilih dapat diperoleh
    secara sah.
-   Pengembangan akademik dapat menggunakan data sintetis jika data
    nyata tidak tersedia.
-   Peran dan alur persetujuan dapat disederhanakan untuk prototipe
    tanpa mengklaim mewakili SOP resmi.

### Ketergantungan

-   Persetujuan instansi untuk observasi atau wawancara.
-   Dokumen persyaratan dan pedoman program yang menjadi objek.
-   Penetapan peran pengguna dan kewenangan akses.
-   Ketersediaan perangkat dan jaringan.
-   Persetujuan penggunaan data apabila melibatkan data nyata.
-   Peninjauan keamanan, privasi, dan tata kelola sebelum pilot.

------------------------------------------------------------------------

## 20. Pertanyaan yang Harus Diputuskan Sebelum Pengembangan

1.  Instansi mana yang menjadi objek penelitian: Dinas Sosial provinsi,
    dinas sosial kabupaten/kota, atau pemerintah desa/kelurahan?
2.  Program bantuan sosial apa yang menjadi fokus? Pilih satu program
    terlebih dahulu agar kriteria tidak tercampur.
3.  Apakah sistem hanya digunakan petugas atau juga menyediakan kanal
    pengajuan bagi masyarakat?
4.  Apakah data yang tersedia berupa data sintetis, data anonim, atau
    data resmi yang telah mendapat izin?
5.  Siapa yang berwenang mengatur bobot, memverifikasi, dan mencatat
    keputusan?
6.  Apakah analisis cukup menggunakan Weighted Scoring untuk MVP, atau
    ada kebutuhan dan data yang sah untuk menguji metode AI/ML?
7.  Bagaimana mekanisme koreksi data dan keberatan dari masyarakat?
8.  Apakah sistem hanya prototipe akademik atau akan diuji coba bersama
    instansi?

------------------------------------------------------------------------

## 21. Rekomendasi Fokus MVP untuk Proyek Akhir PPSI

Agar proyek tetap realistis, fokuskan MVP pada enam modul inti:

1.  **Manajemen pengguna dan hak akses** --- operator, petugas
    verifikasi, validator, admin, dan pimpinan.
2.  **Pendataan usulan bantuan** --- data minimal calon penerima,
    program, wilayah, dan dokumen.
3.  **Validasi dan pemeriksaan data** --- kelengkapan, konsistensi, dan
    penanda potensi duplikasi.
4.  **Analisis prioritas yang dapat dijelaskan** --- kriteria berbobot,
    skor, rincian kontribusi, dan versi aturan.
5.  **Verifikasi dan keputusan manusia** --- penugasan, hasil
    pemeriksaan, tinjauan, keputusan, serta alasan.
6.  **Dashboard, laporan, dan audit** --- statistik agregat dan riwayat
    proses.

### Definisi keberhasilan MVP

MVP dinilai berhasil apabila satu usulan dapat diproses dari pencatatan
hingga keputusan yang dicatat, setiap rekomendasi memiliki penjelasan,
pengguna hanya dapat mengakses data sesuai kewenangannya, dan seluruh
perubahan penting dapat ditelusuri.

------------------------------------------------------------------------

## 22. Penutup

BansosSmart AI dirancang sebagai sistem pendukung keputusan untuk
membantu pemerintah daerah mengelola proses bantuan sosial secara lebih
terstruktur, transparan, dan akuntabel. Nilai utama produk bukan pada
penggunaan AI semata, melainkan pada kualitas data, konsistensi proses,
keterjelasan rekomendasi, perlindungan privasi, dan pengawasan manusia.

Pengembangan harus dimulai dari satu instansi dan satu program bantuan
yang jelas. Kriteria analisis wajib divalidasi terhadap pedoman program
yang berlaku. Tanpa data yang sah dan proses validasi yang memadai,
fitur AI hanya boleh digunakan sebagai demonstrasi akademik menggunakan
data sintetis.

**Prinsip akhir produk: AI membantu petugas meninjau data dan menentukan
urutan pemeriksaan; AI tidak menggantikan kewenangan pemerintah dalam
menetapkan penerima bantuan sosial.**
