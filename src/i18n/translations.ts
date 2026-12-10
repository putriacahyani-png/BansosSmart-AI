import { Language, PageId } from '../types';

export interface TranslationBundle {
  tagline: string;
  splashSub: string;
  agencyShort: string;
  agencyFooter: string;
  regionLabel: string;
  a11y: {
    largeText: string;
    highContrast: string;
    elderlyMode: string;
    elderlyTitle: string;
    elderlyDesc: string;
    largeTextTitle: string;
    largeTextSub: string;
    contrastTitle: string;
    contrastSub: string;
  };
  login: {
    badge: string;
    heroTitlePre: string;
    heroTitleHighlight: string;
    heroTitlePost: string;
    heroDesc: string;
    cardTitle: string;
    cardSubtitle: string;
    roleAdmin: string;
    roleAdminSub: string;
    rolePetugas: string;
    rolePetugasSub: string;
    emailLabel: string;
    passwordLabel: string;
    submitAdmin: string;
    submitPetugas: string;
    securityNote: string;
  };
  nav: Record<PageId, { label: string; short: string }>;
  shell: {
    portalAdmin: string;
    portalPetugas: string;
    quickSearch: string;
    tourBtn: string;
    switchToPetugas: string;
    switchToAdmin: string;
    logout: string;
    menu: string;
    notifications: string;
    newBadge: string;
    roleDescAdmin: string;
    roleDescPetugas: string;
  };
  kpi: {
    totalTitle: string;
    totalSub: string;
    layakTitle: string;
    layakSub: string;
    verifTitle: string;
    verifSub: string;
    gradTitle: string;
    gradSub: string;
  };
  dashboard: {
    welcomeAdmin: string;
    welcomeAdminDesc: string;
    welcomePetugas: string;
    welcomePetugasDesc: string;
    btnManageKpm: string;
    btnWhatsapp: string;
    btnVerifyNow: string;
    btnAddKpm: string;
    distTitle: string;
    distSub: string;
    pekonTitle: string;
    pekonSub: string;
    fullRecap: string;
    muskelTitle: string;
    muskelSub: string;
    blastApproved: string;
    viewAllKpm: string;
    approve: string;
    reject: string;
    detail: string;
    sendWa: string;
    photos: string;
  };
  penerima: {
    titleAdmin: string;
    subtitleAdmin: string;
    titlePetugas: string;
    subtitlePetugas: string;
    searchPlaceholder: string;
    allPekon: string;
    allStatus: string;
    allPrograms: string;
    emptyTitle: string;
    emptyDesc: string;
    resetFilter: string;
    uuPdpBadge: string;
  };
  aiPage: {
    title: string;
    subtitle: string;
    runBatch: string;
    calibrationTitle: string;
    applyWeights: string;
    reset: string;
    savedNotice: string;
    rankingTitle: string;
  };
  petugasPage: {
    title: string;
    subtitle: string;
    addOfficer: string;
    active: string;
    inactive: string;
    deactivate: string;
    activate: string;
  };
  laporanPage: {
    title: string;
    subtitle: string;
    exportCsv: string;
    previewPdf: string;
    printPdf: string;
  };
  whatsappPage: {
    title: string;
    subtitle: string;
    connected: string;
    disconnected: string;
    tokenConfigTitle: string;
    saveConfig: string;
    templateTitle: string;
    insertVar: string;
    blastBtn: string;
    previewTitle: string;
    sendSingleBtn: string;
    historyTitle: string;
  };
  logPage: {
    title: string;
    subtitle: string;
    allActivities: string;
  };
  formPage: {
    title: string;
    subtitle: string;
    step1: string;
    step2: string;
    step3: string;
    autoAnalyzeAi: string;
    captureGps: string;
    saveSubmit: string;
    nextStep: string;
    prevStep: string;
    cancel: string;
  };
  verifPage: {
    selectKpm: string;
    aiTitle: string;
    photoTitle: string;
    clickZoom: string;
    decisionLabel: string;
    optLayak: string;
    optRevisi: string;
    optTolak: string;
    notesLabel: string;
    saveDraft: string;
    approveVerify: string;
    unmaskNik: string;
    maskNik: string;
  };
  edukasiPage: {
    badge: string;
    title: string;
    subtitle: string;
    faqTitle: string;
  };
  chatbot: {
    title: string;
    greeting: string;
    placeholder: string;
    quickPrompts: string[];
  };
  modal: {
    close: string;
    galleryTitle: string;
    profileTitle: string;
    shapTitle: string;
    approveMuskel: string;
    rejectMuskel: string;
    openVerify: string;
  };
  cmdk: {
    placeholder: string;
    noResults: string;
    footerHint: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  id: {
    tagline: '“Rekomendasi Cerdas, Bansos Tepat Sasaran”',
    splashSub: 'Sistem Pendukung Keputusan Bantuan Sosial • Kecamatan Bangkunat, Kab. Pesisir Barat, Lampung',
    agencyShort: 'Kemensos RI • Pemkab Pesisir Barat',
    agencyFooter: 'Kementerian Sosial RI • Pemerintah Kabupaten Pesisir Barat',
    regionLabel: 'Kecamatan Bangkunat, Kabupaten Pesisir Barat, Provinsi Lampung',
    a11y: {
      largeText: 'Teks Besar',
      highContrast: 'Kontras Tinggi',
      elderlyMode: 'Ramah Lansia',
      elderlyTitle: 'Mode Ramah Lansia',
      elderlyDesc: 'Sesuaikan ukuran teks dan kontras warna agar nyaman dibaca oleh seluruh perangkat pekon.',
      largeTextTitle: 'Perbesar Ukuran Teks',
      largeTextSub: 'Font 19px & tombol lega',
      contrastTitle: 'Kontras Tinggi',
      contrastSub: 'Garis tegas & teks pekat',
    },
    login: {
      badge: 'Rekomendasi Cerdas, Bansos Tepat Sasaran',
      heroTitlePre: 'Penyaluran Bantuan Sosial ',
      heroTitleHighlight: 'Kecamatan Bangkunat',
      heroTitlePost: ' Lebih Transparan',
      heroDesc:
        'Terintegrasi untuk 8 Pekon di Kabupaten Pesisir Barat: kelola data calon penerima, pahami alasan skor AI (SHAP), validasi foto rumah di lapangan, dan kirim notifikasi WhatsApp otomatis.',
      cardTitle: 'Masuk ke Portal Kerja',
      cardSubtitle: 'Pilih peran akses Pemerintah Kecamatan Bangkunat.',
      roleAdmin: 'Admin Kecamatan',
      roleAdminSub: 'Kasi Kesos • Seluruh 8 Pekon',
      rolePetugas: 'Petugas Lapangan',
      rolePetugasSub: 'Pendata Pekon Kota Jawa & Tj. Kemala',
      emailLabel: 'NIP / Email Resmi Instansi',
      passwordLabel: 'Kata Sandi',
      submitAdmin: 'Masuk sebagai Admin Kec. Bangkunat',
      submitPetugas: 'Masuk sebagai Petugas Lapangan',
      securityNote: 'Enkripsi & Kepatuhan UU PDP',
    },
    nav: {
      'admin-dashboard': { label: 'Ringkasan Dashboard', short: 'Dashboard' },
      'admin-penerima': { label: 'Data Calon Penerima', short: 'Data KPM' },
      'admin-analisis-ai': { label: 'Analisis AI & Bobot', short: 'Analisis AI' },
      'admin-petugas': { label: 'Kelola Akun Petugas', short: 'Petugas' },
      'admin-laporan': { label: 'Laporan & Berita Acara', short: 'Laporan' },
      'admin-whatsapp': { label: 'Integrasi WhatsApp (Fonnte)', short: 'WhatsApp' },
      'admin-log': { label: 'Log Aktivitas Audit', short: 'Log Audit' },
      'petugas-dashboard': { label: 'Ringkasan Tugas', short: 'Tugas' },
      'petugas-penerima': { label: 'Data Calon Penerima', short: 'Data KPM' },
      'petugas-verifikasi': { label: 'Verifikasi Lapangan', short: 'Verifikasi' },
      'petugas-form': { label: 'Input Usulan Baru', short: 'Tambah' },
      'petugas-asisten': { label: 'Asisten Kebijakan AI', short: 'Asisten' },
      edukasi: { label: 'Edukasi & Panduan', short: 'Edukasi' },
    },
    shell: {
      portalAdmin: 'Portal Admin',
      portalPetugas: 'Portal Petugas',
      quickSearch: 'Cari cepat...',
      tourBtn: 'Tur Panduan Interaktif',
      switchToPetugas: 'Ganti Peran (Petugas)',
      switchToAdmin: 'Ganti Peran (Admin)',
      logout: 'Keluar Sistem',
      menu: 'Menu',
      notifications: 'Notifikasi Sistem',
      newBadge: '2 Baru',
      roleDescAdmin: 'Kasi Kesos • 8 Pekon',
      roleDescPetugas: 'Pendata • Kota Jawa & Tj. Kemala',
    },
    kpi: {
      totalTitle: 'Total Calon Penerima',
      totalSub: 'Tersebar di 8 Pekon Kec. Bangkunat',
      layakTitle: 'Layak Rekomendasi AI',
      layakSub: '67,9% memenuhi ambang batas skor',
      verifTitle: 'Perlu Verifikasi Lapangan',
      verifSub: 'Termasuk anomali daya listrik & data baru',
      gradTitle: 'Tidak Layak / Graduasi',
      gradSub: 'Graduasi mandiri & perbaikan ekonomi',
    },
    dashboard: {
      welcomeAdmin: 'Selamat Datang, Andi Pratama (Kasi Kesos)',
      welcomeAdminDesc:
        'Pantau rekapitulasi 8 Pekon di Kecamatan Bangkunat, hasil pemeringkatan Explainable AI, dan kirim notifikasi WhatsApp otomatis setelah pengesahan Musyawarah.',
      welcomePetugas: 'Halo, Siti Aminah — Siap Survei Lapangan Hari Ini?',
      welcomePetugasDesc:
        'Terdapat antrean warga prioritas di Pekon Kota Jawa & Tanjung Kemala yang perlu divalidasi foto kondisi rumahnya.',
      btnManageKpm: 'Kelola Data KPM',
      btnWhatsapp: 'Integrasi WhatsApp (Fonnte)',
      btnVerifyNow: 'Verifikasi KRT-004 Sekarang',
      btnAddKpm: 'Input Usulan KPM Baru',
      distTitle: 'Distribusi Jenis Bantuan',
      distSub: 'Proporsi usulan aktif Batch Q2 2025',
      pekonTitle: 'Progres Survei Lapangan per Pekon (8 Pekon Bangkunat)',
      pekonSub: 'Sinkronisasi real-time dari petugas pendata pekon',
      fullRecap: 'Rekap Lengkap →',
      muskelTitle: 'Persetujuan Cepat Musyawarah & Notifikasi WA (Fonnte)',
      muskelSub: 'Periksa bukti foto kondisi rumah, sahkan Muskel, atau kirim notifikasi WhatsApp otomatis ke KPM.',
      blastApproved: 'Blast WA Massal',
      viewAllKpm: 'Lihat Semua KPM',
      approve: 'Setujui',
      reject: 'Tolak',
      detail: 'Detail',
      sendWa: 'Kirim WA',
      photos: 'Foto',
    },
    penerima: {
      titleAdmin: 'Data Master Calon Penerima (KPM) — Kecamatan Bangkunat',
      subtitleAdmin: 'Kelola daftar KPM di 8 Pekon Kabupaten Pesisir Barat dengan perlindungan privasi NIK UU PDP.',
      titlePetugas: 'Data Calon Penerima Wilayah Tugas (Kec. Bangkunat)',
      subtitlePetugas: 'Pantau kelengkapan foto bukti rumah dan status verifikasi lapangan di pekon binaan Anda.',
      searchPlaceholder: 'Cari nama / KRT-004 / pekon...',
      allPekon: 'Semua Wilayah (8 Pekon)',
      allStatus: 'Semua Status Verifikasi',
      allPrograms: 'Semua Program Bansos',
      emptyTitle: 'Data KPM Tidak Ditemukan',
      emptyDesc: 'Tidak ada warga yang sesuai dengan kombinasi filter Pekon, program, atau kata kunci pencarian saat ini.',
      resetFilter: 'Reset Semua Filter',
      uuPdpBadge: 'Sensor NIK UU PDP',
    },
    aiPage: {
      title: 'Hasil Analisis AI (SHAP) & Kalibrasi Bobot Prioritas',
      subtitle: 'Simulasikan bobot indikator dan ambang batas kelayakan sebelum disahkan pada rapat Muskel.',
      runBatch: 'Jalankan Analisis Batch AI',
      calibrationTitle: 'Panel Simulasi & Kalibrasi Bobot',
      applyWeights: 'Terapkan Bobot Model',
      reset: 'Reset',
      savedNotice: 'Bobot model AI berhasil disimpan & dicatat ke Log Audit.',
      rankingTitle: 'Urutan Prioritas Verifikasi (Klik untuk Lihat Faktor SHAP)',
    },
    petugasPage: {
      title: 'Kelola Akun Petugas Lapangan (8 Pekon Kecamatan Bangkunat)',
      subtitle: 'Atur pembagian wilayah tugas pekon dan pantau progres survei lapangan masing-masing petugas.',
      addOfficer: 'Tambah Petugas',
      active: 'Aktif',
      inactive: 'Nonaktif',
      deactivate: 'Nonaktifkan Akun',
      activate: 'Aktifkan Akun',
    },
    laporanPage: {
      title: 'Laporan & Berita Acara Musyawarah — Kecamatan Bangkunat',
      subtitle: 'Rekapitulasi lengkap 8 Pekon di Kabupaten Pesisir Barat sinkron dengan 1.240 KPM (Batch Q2 2025).',
      exportCsv: 'Ekspor CSV (SIKS-NG)',
      previewPdf: 'Pratinjau / Cetak Berita Acara PDF',
      printPdf: 'Cetak / Simpan PDF',
    },
    whatsappPage: {
      title: 'Integrasi WhatsApp Gateway (Fonnte) — Kecamatan Bangkunat',
      subtitle: 'Kirim notifikasi status kelayakan dan jadwal penyaluran bantuan sosial langsung ke nomor WhatsApp KPM di 8 Pekon.',
      connected: 'Perangkat WA Terhubung',
      disconnected: 'Perangkat WA Terputus',
      tokenConfigTitle: 'Pengaturan Token & Perangkat Fonnte',
      saveConfig: 'Simpan Konfigurasi',
      templateTitle: 'Editor Template Pesan Dinamis',
      insertVar: 'Sisipkan Variabel:',
      blastBtn: 'Blast WA Massal',
      previewTitle: 'Preview Chat WhatsApp',
      sendSingleBtn: 'Kirim Notif WA ke',
      historyTitle: 'Log Riwayat Pengiriman WhatsApp',
    },
    logPage: {
      title: 'Log Aktivitas & Audit Trail (Immutable)',
      subtitle: 'Rekaman kronologis permanen untuk pembukaan sensor NIK (UU PDP), pengesahan Muskel, notifikasi WA, dan perubahan model AI.',
      allActivities: 'Semua Aktivitas',
    },
    formPage: {
      title: 'Form Tambah Usulan KPM Baru — Kecamatan Bangkunat',
      subtitle: 'Input data terstandarisasi untuk 8 Pekon dengan fitur Analisis Otomatis AI & geotagging lapangan.',
      step1: '1. Identitas & Pekon',
      step2: '2. Ekonomi & AI',
      step3: '3. Foto & Geotag',
      autoAnalyzeAi: 'Analisis Otomatis dengan AI',
      captureGps: 'Ambil Koordinat GPS Otomatis',
      saveSubmit: 'Simpan & Analisis AI Otomatis',
      nextStep: 'Lanjut ke Langkah Berikutnya →',
      prevStep: '← Kembali',
      cancel: 'Batal',
    },
    verifPage: {
      selectKpm: 'Pilih KPM untuk Diverifikasi:',
      aiTitle: 'Rekomendasi & Alasan AI (SHAP)',
      photoTitle: 'Galeri Foto Kondisi Rumah & Validasi Petugas',
      clickZoom: 'Klik foto untuk Zoom-in Lightbox',
      decisionLabel: 'Keputusan Hasil Survei Lapangan',
      optLayak: 'Layak Direkomendasikan',
      optRevisi: 'Perlu Revisi Komponen',
      optTolak: 'Tidak Layak / Graduasi',
      notesLabel: 'Catatan Faktual Petugas (Wajib untuk Berita Acara Muskel)',
      saveDraft: 'Simpan Draf',
      approveVerify: 'Sahkan Hasil Verifikasi',
      unmaskNik: 'Buka Sensor NIK (Audit)',
      maskNik: 'Tutup Sensor NIK',
    },
    edukasiPage: {
      badge: 'Pusat Edukasi & Panduan Visual',
      title: 'Panduan Lengkap BansosSmart AI & SOP Verifikasi Lapangan',
      subtitle: 'Pelajari kriteria program bansos, cara membaca grafik Explainable AI (SHAP), dan standar foto kondisi rumah yang jelas.',
      faqTitle: 'Pertanyaan yang Sering Diajukan (FAQ)',
    },
    chatbot: {
      title: 'BansosSmart AI Assistant',
      greeting:
        'Halo! Saya BansosSmart AI Assistant untuk Kecamatan Bangkunat. Tanyakan status penerima, syarat Desil 1–4, atau ringkasan 8 Pekon di Pesisir Barat.',
      placeholder: 'Tanya status KPM, desil, atau laporan pekon...',
      quickPrompts: [
        'Status KRT-004 Ibu Ratna Juwita?',
        'Syarat Desil PKH & BPNT?',
        'Ringkasan Laporan Kec. Bangkunat',
        'Bagaimana cara foto meteran & lantai?',
      ],
    },
    modal: {
      close: 'Tutup',
      galleryTitle: 'Galeri Foto Kondisi Rumah & Berkas',
      profileTitle: 'Profil Sosial-Ekonomi & Fisik Rumah',
      shapTitle: 'Analisis Faktor AI (SHAP)',
      approveMuskel: 'Setujui Muskel',
      rejectMuskel: 'Tolak / Graduasi',
      openVerify: 'Buka Modul Verifikasi Lapangan',
    },
    cmdk: {
      placeholder: 'Cari KPM (KRT-004, Ratna), halaman, pekon, atau aksi cepat...',
      noResults: 'Tidak ditemukan hasil untuk',
      footerHint: 'Ctrl + K • BansosSmart AI Kec. Bangkunat',
    },
  },

  en: {
    tagline: '“Smart Recommendations, Accurate Social Aid”',
    splashSub: 'Social Assistance Decision Support System • Bangkunat District, Pesisir Barat, Lampung',
    agencyShort: 'Ministry of Social Affairs • Pesisir Barat Gov.',
    agencyFooter: 'Ministry of Social Affairs RI • Government of Pesisir Barat Regency',
    regionLabel: 'Bangkunat District, Pesisir Barat Regency, Lampung Province',
    a11y: {
      largeText: 'Large Text',
      highContrast: 'High Contrast',
      elderlyMode: 'Elderly Mode',
      elderlyTitle: 'Elderly-Friendly Mode',
      elderlyDesc: 'Adjust text scale and color contrast for comfortable reading by all village staff.',
      largeTextTitle: 'Enlarge Text Size',
      largeTextSub: '19px font & spacious buttons',
      contrastTitle: 'High Contrast',
      contrastSub: 'Sharp borders & deep text',
    },
    login: {
      badge: 'Smart Recommendations, Accurate Social Aid',
      heroTitlePre: 'Social Aid Distribution in ',
      heroTitleHighlight: 'Bangkunat District',
      heroTitlePost: ' Made Transparent',
      heroDesc:
        'Integrated across 8 Pekon (Villages) in Pesisir Barat Regency: manage beneficiary data, inspect Explainable AI (SHAP) scores, verify house photos in the field, and send automated WhatsApp alerts.',
      cardTitle: 'Sign In to Work Portal',
      cardSubtitle: 'Select an access role for Bangkunat District Administration.',
      roleAdmin: 'District Admin',
      roleAdminSub: 'Social Welfare • All 8 Pekon',
      rolePetugas: 'Field Officer',
      rolePetugasSub: 'Enumerator • Kota Jawa & Tj. Kemala',
      emailLabel: 'Official Employee ID / Email',
      passwordLabel: 'Password',
      submitAdmin: 'Sign In as Bangkunat Admin',
      submitPetugas: 'Sign In as Field Officer',
      securityNote: 'Encrypted & Personal Data Law Compliant',
    },
    nav: {
      'admin-dashboard': { label: 'Dashboard Overview', short: 'Dashboard' },
      'admin-penerima': { label: 'Beneficiary Master Data', short: 'KPM Data' },
      'admin-analisis-ai': { label: 'AI Analysis & Weights', short: 'AI Analysis' },
      'admin-petugas': { label: 'Manage Field Officers', short: 'Officers' },
      'admin-laporan': { label: 'Reports & Minutes', short: 'Reports' },
      'admin-whatsapp': { label: 'WhatsApp Gateway (Fonnte)', short: 'WhatsApp' },
      'admin-log': { label: 'Audit Activity Log', short: 'Audit Log' },
      'petugas-dashboard': { label: 'Task Summary', short: 'Tasks' },
      'petugas-penerima': { label: 'Area Beneficiaries', short: 'KPM Data' },
      'petugas-verifikasi': { label: 'Field Verification', short: 'Verify' },
      'petugas-form': { label: 'New KPM Proposal', short: 'Add New' },
      'petugas-asisten': { label: 'AI Policy Assistant', short: 'Assistant' },
      edukasi: { label: 'Education & Guide', short: 'Guide' },
    },
    shell: {
      portalAdmin: 'Admin Portal',
      portalPetugas: 'Officer Portal',
      quickSearch: 'Quick search...',
      tourBtn: 'Interactive Guided Tour',
      switchToPetugas: 'Switch Role (Officer)',
      switchToAdmin: 'Switch Role (Admin)',
      logout: 'Sign Out',
      menu: 'Menu',
      notifications: 'System Notifications',
      newBadge: '2 New',
      roleDescAdmin: 'Social Welfare • 8 Pekon',
      roleDescPetugas: 'Field Officer • Kota Jawa & Tj. Kemala',
    },
    kpi: {
      totalTitle: 'Total Candidates',
      totalSub: 'Distributed across 8 Pekon in Bangkunat',
      layakTitle: 'AI Recommended Eligible',
      layakSub: '67.9% meet priority score threshold',
      verifTitle: 'Needs Field Verification',
      verifSub: 'Includes power meter anomalies & new entries',
      gradTitle: 'Ineligible / Graduated',
      gradSub: 'Self-graduated & improved household economy',
    },
    dashboard: {
      welcomeAdmin: 'Welcome, Andi Pratama (Head of Social Welfare)',
      welcomeAdminDesc:
        'Monitor 8 Pekon in Bangkunat District, review Explainable AI rankings, and send automated WhatsApp notifications after deliberation approval.',
      welcomePetugas: 'Hello, Siti Aminah — Ready for Field Survey Today?',
      welcomePetugasDesc:
        'You have priority households in Pekon Kota Jawa & Tanjung Kemala awaiting house condition photo verification.',
      btnManageKpm: 'Manage KPM Data',
      btnWhatsapp: 'WhatsApp Gateway (Fonnte)',
      btnVerifyNow: 'Verify KRT-004 Now',
      btnAddKpm: 'Add New KPM Proposal',
      distTitle: 'Aid Program Distribution',
      distSub: 'Active proposals in Batch Q2 2025',
      pekonTitle: 'Field Survey Progress per Pekon (8 Pekon Bangkunat)',
      pekonSub: 'Real-time synchronization from village field officers',
      fullRecap: 'Full Report →',
      muskelTitle: 'Quick Deliberation Approval & WhatsApp Alerts',
      muskelSub: 'Inspect house photo evidence, approve deliberation, or dispatch automated WhatsApp alerts.',
      blastApproved: 'Mass WA Blast',
      viewAllKpm: 'View All KPM',
      approve: 'Approve',
      reject: 'Reject',
      detail: 'Details',
      sendWa: 'Send WA',
      photos: 'Photos',
    },
    penerima: {
      titleAdmin: 'Master Beneficiary Data (KPM) — Bangkunat District',
      subtitleAdmin: 'Manage KPM records across 8 Pekon in Pesisir Barat with UU PDP identity masking.',
      titlePetugas: 'Assigned Area Beneficiaries (Bangkunat District)',
      subtitlePetugas: 'Monitor house photo completeness and field verification status in your assigned villages.',
      searchPlaceholder: 'Search name / KRT-004 / pekon...',
      allPekon: 'All Areas (8 Pekon)',
      allStatus: 'All Verification Statuses',
      allPrograms: 'All Aid Programs',
      emptyTitle: 'No Beneficiary Records Found',
      emptyDesc: 'No households match the selected Pekon, aid program, or search query.',
      resetFilter: 'Reset All Filters',
      uuPdpBadge: 'UU PDP Masking Active',
    },
    aiPage: {
      title: 'AI Priority Analysis (SHAP) & Weight Calibration',
      subtitle: 'Simulate indicator weights and eligibility thresholds before official deliberation approval.',
      runBatch: 'Run Batch AI Analysis',
      calibrationTitle: 'Weight Simulation & Calibration Panel',
      applyWeights: 'Apply Model Weights',
      reset: 'Reset',
      savedNotice: 'AI model weights saved and recorded in the Audit Trail.',
      rankingTitle: 'Verification Priority Ranking (Click to Inspect SHAP)',
    },
    petugasPage: {
      title: 'Manage Field Officer Accounts (8 Pekon Bangkunat)',
      subtitle: 'Assign Pekon coverage areas and track field survey completion metrics per officer.',
      addOfficer: 'Add Officer',
      active: 'Active',
      inactive: 'Inactive',
      deactivate: 'Deactivate Account',
      activate: 'Activate Account',
    },
    laporanPage: {
      title: 'Reports & Official Deliberation Minutes — Bangkunat District',
      subtitle: 'Complete recapitulation of 8 Pekon in Pesisir Barat synced with 1,240 KPM (Batch Q2 2025).',
      exportCsv: 'Export CSV (SIKS-NG)',
      previewPdf: 'Preview / Print Official Minutes PDF',
      printPdf: 'Print / Save PDF',
    },
    whatsappPage: {
      title: 'WhatsApp Gateway Integration (Fonnte) — Bangkunat District',
      subtitle: 'Send aid eligibility notifications and disbursement schedules directly to KPM WhatsApp numbers across 8 Pekon.',
      connected: 'WA Device Connected',
      disconnected: 'WA Device Disconnected',
      tokenConfigTitle: 'Fonnte Token & Device Settings',
      saveConfig: 'Save Configuration',
      templateTitle: 'Dynamic Message Template Editor',
      insertVar: 'Insert Variable:',
      blastBtn: 'Mass WA Blast',
      previewTitle: 'WhatsApp Chat Preview',
      sendSingleBtn: 'Send WA Alert to',
      historyTitle: 'WhatsApp Delivery History Log',
    },
    logPage: {
      title: 'Immutable Activity & Audit Trail Log',
      subtitle: 'Permanent chronological record for NIK unmasking, Muskel approvals, WhatsApp dispatches, and AI weight updates.',
      allActivities: 'All Activities',
    },
    formPage: {
      title: 'New KPM Proposal Form — Bangkunat District',
      subtitle: 'Standardized household data entry across 8 Pekon with Auto-AI Analysis & GPS geotagging.',
      step1: '1. Identity & Pekon',
      step2: '2. Economy & AI',
      step3: '3. Photos & GPS',
      autoAnalyzeAi: 'Auto-Analyze with AI',
      captureGps: 'Capture GPS Coordinates',
      saveSubmit: 'Save & Run Auto AI Analysis',
      nextStep: 'Continue to Next Step →',
      prevStep: '← Back',
      cancel: 'Cancel',
    },
    verifPage: {
      selectKpm: 'Select KPM to Verify:',
      aiTitle: 'AI Recommendation & SHAP Reasoning',
      photoTitle: 'House Condition Photo Gallery & Officer Validation',
      clickZoom: 'Click photo for Lightbox Zoom',
      decisionLabel: 'Field Survey Decision',
      optLayak: 'Eligible / Recommended',
      optRevisi: 'Needs Component Revision',
      optTolak: 'Ineligible / Graduated',
      notesLabel: 'Factual Officer Notes (Required for Official Minutes)',
      saveDraft: 'Save Draft',
      approveVerify: 'Approve Verification Result',
      unmaskNik: 'Unmask NIK (Audit)',
      maskNik: 'Mask NIK',
    },
    edukasiPage: {
      badge: 'Education & Visual Guide Center',
      title: 'BansosSmart AI Guide & Field Verification SOP',
      subtitle: 'Learn aid program criteria, how to read Explainable AI (SHAP) charts, and standard house photography guidelines.',
      faqTitle: 'Frequently Asked Questions (FAQ)',
    },
    chatbot: {
      title: 'BansosSmart AI Assistant',
      greeting:
        'Hello! I am the BansosSmart AI Assistant for Bangkunat District. Ask about beneficiary status, Desil 1–4 rules, or summaries across all 8 Pekon.',
      placeholder: 'Ask KPM status, desil rules, or Pekon report...',
      quickPrompts: [
        'Status of KRT-004 Ibu Ratna Juwita?',
        'PKH & BPNT Desil requirements?',
        'Bangkunat District Report Summary',
        'How to photograph power meters & floors?',
      ],
    },
    modal: {
      close: 'Close',
      galleryTitle: 'House Condition & Document Gallery',
      profileTitle: 'Socioeconomic & Physical House Profile',
      shapTitle: 'AI Factor Analysis (SHAP)',
      approveMuskel: 'Approve Deliberation',
      rejectMuskel: 'Reject / Graduate',
      openVerify: 'Open Field Verification Module',
    },
    cmdk: {
      placeholder: 'Search KPM (KRT-004, Ratna), pages, Pekon, or quick actions...',
      noResults: 'No results found for',
      footerHint: 'Ctrl + K • BansosSmart AI Bangkunat',
    },
  },

  ko: {
    tagline: '“스마트 추천, 정확한 복지 지원”',
    splashSub: '사회보장 지원 의사결정 지원 시스템 • 람풍 프시시르 바라트 방쿠낫 군',
    agencyShort: '인도네시아 사회부 • 프시시르 바라트 군청',
    agencyFooter: '인도네시아 사회부 • 프시시르 바라트 군청',
    regionLabel: '람풍 주 프시시르 바라트 군 방쿠낫(Bangkunat) 면',
    a11y: {
      largeText: '큰 글씨',
      highContrast: '고대비',
      elderlyMode: '고령자 모드',
      elderlyTitle: '고령자 친화 모드',
      elderlyDesc: '모든 담당자가 편안하게 읽을 수 있도록 글자 크기와 색상 대비를 조절합니다.',
      largeTextTitle: '글자 크기 확대',
      largeTextSub: '19px 글꼴 및 넓은 버튼',
      contrastTitle: '고대비 모드',
      contrastSub: '선명한 테두리 및 진한 글씨',
    },
    login: {
      badge: '스마트 추천, 정확한 복지 지원',
      heroTitlePre: '투명하고 공정한 ',
      heroTitleHighlight: '방쿠낫(Bangkunat) 면',
      heroTitlePost: ' 사회보장 지원',
      heroDesc:
        '프시시르 바라트 군 8개 마을(Pekon) 통합 관리: 수급 대상자 데이터 관리, 설명 가능한 AI(SHAP) 점수 확인, 현장 주택 사진 검증 및 WhatsApp 자동 알림을 지원합니다.',
      cardTitle: '업무 포털 로그인',
      cardSubtitle: '방쿠낫 면 행정 포털의 접근 역할을 선택하세요.',
      roleAdmin: '행정 관리자',
      roleAdminSub: '사회복지과 • 8개 마을 전체',
      rolePetugas: '현장 조사원',
      rolePetugasSub: '코타 자와 & 탄중 크말라 담당',
      emailLabel: '공식 사번 / 기관 이메일',
      passwordLabel: '비밀번호',
      submitAdmin: '방쿠낫 관리자로 로그인',
      submitPetugas: '현장 조사원으로 로그인',
      securityNote: '암호화 및 개인정보보호법 준수',
    },
    nav: {
      'admin-dashboard': { label: '대시보드 요약', short: '대시보드' },
      'admin-penerima': { label: '수급 후보자 명단', short: '대상자' },
      'admin-analisis-ai': { label: 'AI 분석 및 가중치', short: 'AI 분석' },
      'admin-petugas': { label: '조사원 계정 관리', short: '조사원' },
      'admin-laporan': { label: '보고서 및 회의록', short: '보고서' },
      'admin-whatsapp': { label: 'WhatsApp 연동 (Fonnte)', short: 'WhatsApp' },
      'admin-log': { label: '감사 활동 로그', short: '감사 로그' },
      'petugas-dashboard': { label: '현장 업무 요약', short: '업무 요약' },
      'petugas-penerima': { label: '담당 지역 대상자', short: '대상자' },
      'petugas-verifikasi': { label: '현장 검증 모듈', short: '현장 검증' },
      'petugas-form': { label: '신규 대상자 등록', short: '신규 등록' },
      'petugas-asisten': { label: 'AI 정책 어시스턴트', short: 'AI 비서' },
      edukasi: { label: '교육 및 현장 가이드', short: '가이드' },
    },
    shell: {
      portalAdmin: '관리자 포털',
      portalPetugas: '조사원 포털',
      quickSearch: '빠른 검색...',
      tourBtn: '대화형 가이드 투어',
      switchToPetugas: '역할 전환 (조사원)',
      switchToAdmin: '역할 전환 (관리자)',
      logout: '로그아웃',
      menu: '메뉴',
      notifications: '시스템 알림',
      newBadge: '새 알림 2',
      roleDescAdmin: '사회복지과 • 8개 마을',
      roleDescPetugas: '조사원 • 코타 자와 & 탄중 크말라',
    },
    kpi: {
      totalTitle: '총 수급 후보 가구',
      totalSub: '방쿠낫 8개 마을 전체 분포',
      layakTitle: 'AI 적격 추천 가구',
      layakSub: '67.9%가 우선순위 기준 충족',
      verifTitle: '현장 실사 필요',
      verifSub: '전력 계량기 이상 및 신규 데이터 포함',
      gradTitle: '부적격 / 자립 졸업',
      gradSub: '소득 개선 및 자립 가구',
    },
    dashboard: {
      welcomeAdmin: '환영합니다, 안디 프라타마 (사회복지과장)',
      welcomeAdminDesc:
        '방쿠낫 면 8개 마을 현황과 설명 가능한 AI(SHAP) 우선순위를 확인하고, 심의 승인 후 WhatsApp 알림을 즉시 발송하세요.',
      welcomePetugas: '안녕하세요, 시티 아미나 조사원님 — 오늘 현장 조사를 시작할까요?',
      welcomePetugasDesc:
        '코타 자와 및 탄중 크말라 마을에 주택 상태 사진 확인이 필요한 우선 대상자가 대기 중입니다.',
      btnManageKpm: '대상자 데이터 관리',
      btnWhatsapp: 'WhatsApp 연동 (Fonnte)',
      btnVerifyNow: 'KRT-004 즉시 검증',
      btnAddKpm: '신규 대상자 등록',
      distTitle: '지원 프로그램별 분포',
      distSub: 'Batch Q2 2025 활성 신청 비율',
      pekonTitle: '마을별 현장 조사 진행률 (방쿠낫 8개 마을)',
      pekonSub: '마을 현장 조사원 실시간 동기화 현황',
      fullRecap: '전체 보고서 →',
      muskelTitle: '빠른 심의 승인 및 WhatsApp 알림 (Fonnte)',
      muskelSub: '주택 사진 증거를 확인한 뒤 심의를 승인하거나 대상자에게 WhatsApp 알림을 보내세요.',
      blastApproved: '대량 WA 발송',
      viewAllKpm: '전체 보기',
      approve: '승인',
      reject: '반려',
      detail: '상세',
      sendWa: 'WA 발송',
      photos: '사진',
    },
    penerima: {
      titleAdmin: '수급 후보자 통합 명단 (KPM) — 방쿠낫 면',
      subtitleAdmin: '프시시르 바라트 군 8개 마을 대상자를 개인정보보호법 마스킹과 함께 관리합니다.',
      titlePetugas: '담당 지역 수급 후보자 (방쿠낫 면)',
      subtitlePetugas: '담당 마을의 주택 사진 첨부 상태와 현장 검증 진행 현황을 확인하세요.',
      searchPlaceholder: '이름 / KRT-004 / 마을 검색...',
      allPekon: '전체 지역 (8개 마을)',
      allStatus: '전체 검증 상태',
      allPrograms: '전체 지원 프로그램',
      emptyTitle: '검색된 대상자가 없습니다',
      emptyDesc: '선택한 마을, 프로그램 또는 검색어와 일치하는 가구가 없습니다.',
      resetFilter: '필터 초기화',
      uuPdpBadge: '개인정보 마스킹 적용',
    },
    aiPage: {
      title: 'AI 우선순위 분석 (SHAP) 및 가중치 보정',
      subtitle: '최종 심의 승인 전에 지표별 가중치와 적격 기준점(Threshold)을 시뮬레이션합니다.',
      runBatch: '일괄 AI 분석 실행',
      calibrationTitle: '가중치 시뮬레이션 및 보정 패널',
      applyWeights: '모델 가중치 적용',
      reset: '초기화',
      savedNotice: 'AI 모델 가중치가 저장되어 감사 로그에 기록되었습니다.',
      rankingTitle: '검증 우선순위 목록 (클릭하여 SHAP 요인 보기)',
    },
    petugasPage: {
      title: '현장 조사원 계정 관리 (방쿠낫 8개 마을)',
      subtitle: '마을별 담당 구역을 배정하고 조사원별 현장 실사 달성률을 관리합니다.',
      addOfficer: '조사원 추가',
      active: '활성',
      inactive: '비활성',
      deactivate: '계정 비활성화',
      activate: '계정 활성화',
    },
    laporanPage: {
      title: '보고서 및 공식 심의 회의록 — 방쿠낫 면',
      subtitle: '프시시르 바라트 군 8개 마을의 1,240가구(Batch Q2 2025) 통계와 동기화된 보고서입니다.',
      exportCsv: 'CSV 내보내기 (SIKS-NG)',
      previewPdf: '공식 회의록 PDF 미리보기/인쇄',
      printPdf: '인쇄 / PDF 저장',
    },
    whatsappPage: {
      title: 'WhatsApp 게이트웨이 연동 (Fonnte) — 방쿠낫 면',
      subtitle: '8개 마을 수급 대상자의 WhatsApp으로 적격 결과 및 지급 일정을 직접 전송합니다.',
      connected: 'WA 기기 연결됨',
      disconnected: 'WA 기기 연결 끊김',
      tokenConfigTitle: 'Fonnte 토큰 및 기기 설정',
      saveConfig: '설정 저장',
      templateTitle: '동적 메시지 템플릿 편집기',
      insertVar: '변수 삽입:',
      blastBtn: '대량 WA 발송',
      previewTitle: 'WhatsApp 채팅 미리보기',
      sendSingleBtn: 'WA 알림 보내기:',
      historyTitle: 'WhatsApp 발송 이력 로그',
    },
    logPage: {
      title: '불변 활동 및 감사 추적 로그',
      subtitle: '주민번호 마스킹 해제, 심의 승인, WhatsApp 발송, AI 가중치 변경 내역이 영구 기록됩니다.',
      allActivities: '전체 활동',
    },
    formPage: {
      title: '신규 수급 후보자 등록 — 방쿠낫 면',
      subtitle: '8개 마을 표준 입력 양식, AI 자동 분석 및 GPS 위치 태그 기능을 지원합니다.',
      step1: '1. 인적사항 및 마을',
      step2: '2. 경제 및 AI 분석',
      step3: '3. 사진 및 GPS',
      autoAnalyzeAi: 'AI로 자동 분석',
      captureGps: 'GPS 좌표 자동 수집',
      saveSubmit: '저장 및 AI 자동 분석 실행',
      nextStep: '다음 단계로 →',
      prevStep: '← 이전',
      cancel: '취소',
    },
    verifPage: {
      selectKpm: '검증할 가구 선택:',
      aiTitle: 'AI 추천 및 SHAP 판단 근거',
      photoTitle: '주택 상태 사진 갤러리 및 현장 검증',
      clickZoom: '사진을 클릭하여 확대(Lightbox)',
      decisionLabel: '현장 실사 최종 판정',
      optLayak: '적격 추천 (Layak)',
      optRevisi: '구성 요소 수정 필요',
      optTolak: '부적격 / 자립 졸업',
      notesLabel: '조사원 현장 소견 (회의록 필수 항목)',
      saveDraft: '임시 저장',
      approveVerify: '검증 결과 확정 승인',
      unmaskNik: '주민번호 마스킹 해제 (감사)',
      maskNik: '주민번호 가리기',
    },
    edukasiPage: {
      badge: '교육 및 시각 가이드 센터',
      title: 'BansosSmart AI 활용 안내 및 현장 촬영 표준 지침',
      subtitle: '지원 프로그램 기준, 설명 가능한 AI(SHAP) 그래프 해석 방법, 주택 사진 촬영 기준을 확인하세요.',
      faqTitle: '자주 묻는 질문 (FAQ)',
    },
    chatbot: {
      title: 'BansosSmart AI 어시스턴트',
      greeting:
        '안녕하세요! 방쿠낫(Bangkunat) 면 전용 BansosSmart AI 어시스턴트입니다. 대상자 상태, 소득 분위(Desil 1–4) 조건, 8개 마을 요약을 질문해 보세요.',
      placeholder: '대상자 상태, Desil 기준, 마을 보고서 질문...',
      quickPrompts: [
        'KRT-004 Ratna Juwita 상태는?',
        'PKH & BPNT Desil 조건 안내',
        '방쿠낫 면 보고서 요약',
        '계량기 및 바닥 사진 촬영법',
      ],
    },
    modal: {
      close: '닫기',
      galleryTitle: '주택 상태 및 증빙 서류 갤러리',
      profileTitle: '사회경제 및 주택 물리적 상태',
      shapTitle: 'AI 요인 분석 (SHAP)',
      approveMuskel: '심의 승인',
      rejectMuskel: '반려 / 졸업',
      openVerify: '현장 검증 모듈 열기',
    },
    cmdk: {
      placeholder: '대상자(KRT-004, Ratna), 페이지, 마을 또는 빠른 작업 검색...',
      noResults: '검색 결과가 없습니다:',
      footerHint: 'Ctrl + K • BansosSmart AI 방쿠낫',
    },
  },
};

export function getTranslations(lang: Language): TranslationBundle {
  return TRANSLATIONS[lang];
}
