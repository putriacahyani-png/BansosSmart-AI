import { useEffect, useState } from 'react';
import { CommandPalette } from './components/common/CommandPalette';
import { ContextualChatbotWidget } from './components/common/ContextualChatbotWidget';
import { KpmDetailModal } from './components/common/KpmDetailModal';
import { LightboxGallery } from './components/common/LightboxGallery';
import { OnboardingTour } from './components/common/OnboardingTour';
import { SplashScreen } from './components/common/SplashScreen';
import { AppShell } from './components/layout/AppShell';
import {
  DEFAULT_WA_TEMPLATE,
  INITIAL_AI_WEIGHTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_FONNTE_CONFIG,
  INITIAL_KPM_RECORDS,
  INITIAL_OFFICERS,
  INITIAL_WA_LOGS,
} from './data/mockData';
import { AdminAnalisisAiPage } from './pages/AdminAnalisisAiPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLaporanPage } from './pages/AdminLaporanPage';
import { AdminLogPage } from './pages/AdminLogPage';
import { AdminPenerimaPage } from './pages/AdminPenerimaPage';
import { AdminPetugasPage } from './pages/AdminPetugasPage';
import { AdminWhatsappPage } from './pages/AdminWhatsappPage';
import { EdukasiPage } from './pages/EdukasiPage';
import { LoginPage } from './pages/LoginPage';
import { PetugasAsistenPage } from './pages/PetugasAsistenPage';
import { PetugasDashboardPage } from './pages/PetugasDashboardPage';
import { PetugasFormPage } from './pages/PetugasFormPage';
import { PetugasPenerimaPage } from './pages/PetugasPenerimaPage';
import { PetugasVerifikasiPage } from './pages/PetugasVerifikasiPage';
import {
  AccessibilitySettings,
  AiWeights,
  AuditLogEntry,
  FinalDecision,
  FonnteConfig,
  KpmPhoto,
  KpmRecord,
  Language,
  OfficerAccount,
  PageId,
  UserRole,
  WaLogEntry,
} from './types';
import { dispatchFonnteMessage, renderWaTemplate } from './utils/fonnteService';

export function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<UserRole>('ADMIN');
  const [activePage, setActivePage] = useState<PageId>('admin-dashboard');

  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('bansos_lang');
      if (saved === 'id' || saved === 'en' || saved === 'ko') return saved;
    } catch {
      // ignore
    }
    return 'id';
  });

  const [kpmList, setKpmList] = useState<KpmRecord[]>(INITIAL_KPM_RECORDS);
  const [officers, setOfficers] = useState<OfficerAccount[]>(INITIAL_OFFICERS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [weights, setWeights] = useState<AiWeights>(INITIAL_AI_WEIGHTS);

  const [fonnteConfig, setFonnteConfig] = useState<FonnteConfig>(INITIAL_FONNTE_CONFIG);
  const [waTemplate, setWaTemplate] = useState<string>(DEFAULT_WA_TEMPLATE);
  const [waLogs, setWaLogs] = useState<WaLogEntry[]>(INITIAL_WA_LOGS);

  const [selectedKpmDetail, setSelectedKpmDetail] = useState<KpmRecord | null>(null);
  const [verifyKpmId, setVerifyKpmId] = useState<string>('kpm-004');

  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [lightbox, setLightbox] = useState<{
    isOpen: boolean;
    photos: KpmPhoto[];
    index: number;
    kpmName?: string;
  }>({ isOpen: false, photos: [], index: 0 });

  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(() => {
    try {
      const saved = localStorage.getItem('bansos_a11y');
      if (saved) return JSON.parse(saved) as AccessibilitySettings;
    } catch {
      // ignore
    }
    return { elderlyText: false, highContrast: false };
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('elderly-text', accessibility.elderlyText);
    root.classList.toggle('high-contrast', accessibility.highContrast);
    try {
      localStorage.setItem('bansos_a11y', JSON.stringify(accessibility));
    } catch {
      // ignore
    }
  }, [accessibility]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem('bansos_lang', language);
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isAuthenticated) setCmdkOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAuthenticated]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const appendAuditLog = (
    activity: AuditLogEntry['activity'],
    target: string,
    description: string
  ) => {
    const entry: AuditLogEntry = {
      id: `LOG-2026-${String(843 + auditLogs.length).padStart(4, '0')}`,
      timestamp: '10 Des 2026, Baru saja',
      actor: role === 'ADMIN' ? 'Andi Pratama (Kasi Kesos)' : 'Siti Aminah',
      role,
      activity,
      target,
      description,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const handleLogin = (chosenRole: UserRole) => {
    setRole(chosenRole);
    setActivePage(chosenRole === 'ADMIN' ? 'admin-dashboard' : 'petugas-dashboard');
    setIsAuthenticated(true);
    try {
      const seen = localStorage.getItem('bansos_tour_done');
      if (!seen) {
        setTimeout(() => setTourOpen(true), 350);
      }
    } catch {
      setTimeout(() => setTourOpen(true), 350);
    }
  };

  const handleCloseTour = () => {
    setTourOpen(false);
    try {
      localStorage.setItem('bansos_tour_done', '1');
    } catch {
      // ignore
    }
  };

  const handleSwitchRole = () => {
    const nextRole: UserRole = role === 'ADMIN' ? 'PETUGAS' : 'ADMIN';
    setRole(nextRole);
    setActivePage(nextRole === 'ADMIN' ? 'admin-dashboard' : 'petugas-dashboard');
    showToast(`Portal: ${nextRole === 'ADMIN' ? 'Admin Kec. Bangkunat' : 'Petugas Lapangan'}`);
  };

  const handleUnmaskNik = (kpm: KpmRecord) => {
    appendAuditLog(
      'UNMASK_NIK',
      kpm.krtCode,
      `Membuka sensor NIK/KK ${kpm.name} (${kpm.krtCode} • ${kpm.pekon}) untuk audit kesesuaian data.`
    );
    showToast(`Audit NIK ${kpm.krtCode} tercatat`);
  };

  const handleMuskelAction = (kpmId: string, decision: 'DISETUJUI' | 'DITOLAK') => {
    const target = kpmList.find((k) => k.id === kpmId);
    setKpmList((prev) =>
      prev.map((k) =>
        k.id === kpmId
          ? {
              ...k,
              muskelStatus: decision,
              finalDecision: decision === 'DISETUJUI' ? 'LAYAK' : 'TIDAK_LAYAK',
              verificationStatus: 'SELESAI',
            }
          : k
      )
    );
    if (target) {
      appendAuditLog(
        'MUSKEL_APPROVE',
        target.krtCode,
        `Status Muskel ${target.name} (${target.pekon}) ditetapkan menjadi ${decision}.`
      );
      showToast(`${target.krtCode} (${target.name}) -> ${decision}`);
    }
  };

  const handleSendSingleWa = async (kpm: KpmRecord, customMessage?: string) => {
    const msg = customMessage ?? renderWaTemplate(waTemplate, kpm, fonnteConfig.defaultSchedule);
    const entry = await dispatchFonnteMessage(fonnteConfig, kpm, msg, 'SINGLE');
    setWaLogs((prev) => [entry, ...prev]);
    appendAuditLog(
      'WHATSAPP_SEND',
      kpm.krtCode,
      `Mengirim notifikasi WhatsApp (${entry.status}) via Fonnte ke ${kpm.phone} (${kpm.pekon}).`
    );
    showToast(`WhatsApp -> ${kpm.name} (${entry.status})`);
  };

  const handleBlastWa = async (targets: KpmRecord[], customTemplate?: string) => {
    const tpl = customTemplate ?? waTemplate;
    const newEntries: WaLogEntry[] = [];
    for (const kpm of targets) {
      const msg = renderWaTemplate(tpl, kpm, fonnteConfig.defaultSchedule);
      const entry = await dispatchFonnteMessage(fonnteConfig, kpm, msg, 'BLAST');
      newEntries.push(entry);
    }
    setWaLogs((prev) => [...newEntries.reverse(), ...prev]);
    appendAuditLog(
      'WHATSAPP_SEND',
      `Blast ${targets.length} KPM`,
      `Mengirim Blast WA Massal via Fonnte API ke ${targets.length} KPM Kecamatan Bangkunat.`
    );
    showToast(`Blast WA Massal: ${targets.length} KPM`);
  };

  const handleSaveWeights = (next: AiWeights) => {
    setWeights(next);
    appendAuditLog(
      'AI_WEIGHT_UPDATE',
      'Model RF-v1.2',
      `Bobot AI dikalibrasi: Ekonomi ${next.ekonomi}%, Rumah ${next.kondisiRumah}%, Tanggungan ${next.tanggungan}%, Kesehatan ${next.kesehatan}% (Threshold ${next.threshold}).`
    );
  };

  const handleRunBatchAnalysis = () => {
    setKpmList((prev) =>
      prev.map((k) => ({
        ...k,
        analysisStatus: 'ACTIVE',
      }))
    );
    appendAuditLog(
      'AI_WEIGHT_UPDATE',
      'Batch Q2 2025',
      'Menjalankan analisis ulang Machine Learning & SHAP untuk 8 Pekon Kec. Bangkunat.'
    );
    showToast('Batch AI Analysis: ACTIVE');
  };

  const handleCreateKpm = (newKpm: KpmRecord) => {
    setKpmList((prev) => [newKpm, ...prev]);
    appendAuditLog(
      'CREATE_DATA',
      newKpm.krtCode,
      `Menambahkan usulan KPM baru ${newKpm.name} di ${newKpm.pekon} beserta bukti foto.`
    );
    showToast(`${newKpm.krtCode} (${newKpm.name}) tersimpan`);
    setVerifyKpmId(newKpm.id);
    setActivePage('petugas-verifikasi');
  };

  const handleSaveVerification = (
    kpmId: string,
    payload: { decision: FinalDecision; notes: string; decisionReason: string; isDraft: boolean }
  ) => {
    const target = kpmList.find((k) => k.id === kpmId);
    setKpmList((prev) =>
      prev.map((k) =>
        k.id === kpmId
          ? {
              ...k,
              finalDecision: payload.decision,
              verificationNotes: payload.notes,
              decisionReason: payload.decisionReason,
              verificationStatus: payload.isDraft ? 'SEDANG_DIVERIFIKASI' : 'SELESAI',
            }
          : k
      )
    );
    if (target && !payload.isDraft) {
      appendAuditLog(
        'VERIFY_FIELD',
        target.krtCode,
        `Mengesahkan verifikasi lapangan ${target.name} (${target.pekon}) dengan keputusan ${payload.decision}.`
      );
      showToast(`Verifikasi ${target.krtCode} disahkan`);
    }
  };

  const handleOpenLightbox = (photos: KpmPhoto[], index: number, kpmName: string) => {
    setLightbox({ isOpen: true, photos, index, kpmName });
  };

  const handleStartVerify = (kpmId: string) => {
    setVerifyKpmId(kpmId);
    setActivePage('petugas-verifikasi');
  };

  const activeVerifyKpm = kpmList.find((k) => k.id === verifyKpmId);

  return (
    <>
      {showSplash && <SplashScreen language={language} onFinish={() => setShowSplash(false)} />}

      {!isAuthenticated ? (
        <LoginPage
          language={language}
          onChangeLanguage={setLanguage}
          onLogin={handleLogin}
          accessibility={accessibility}
          onUpdateAccessibility={setAccessibility}
        />
      ) : (
        <>
          <AppShell
            language={language}
            onChangeLanguage={setLanguage}
            role={role}
            activePage={activePage}
            onNavigate={setActivePage}
            onSwitchRole={handleSwitchRole}
            onLogout={() => setIsAuthenticated(false)}
            accessibility={accessibility}
            onUpdateAccessibility={setAccessibility}
            onOpenCmdK={() => setCmdkOpen(true)}
            onStartTour={() => setTourOpen(true)}
          >
            {activePage === 'admin-dashboard' && (
              <AdminDashboardPage
                language={language}
                kpmList={kpmList}
                onNavigate={setActivePage}
                onSelectKpm={setSelectedKpmDetail}
                onMuskelAction={handleMuskelAction}
                onSendWa={(kpm) => void handleSendSingleWa(kpm)}
                onBlastWaMuskel={(targets) => void handleBlastWa(targets)}
              />
            )}
            {activePage === 'admin-penerima' && (
              <AdminPenerimaPage
                language={language}
                kpmList={kpmList}
                onSelectKpm={setSelectedKpmDetail}
                onOpenLightbox={handleOpenLightbox}
                onMuskelAction={handleMuskelAction}
                onSendWa={(kpm) => void handleSendSingleWa(kpm)}
                onBlastWa={(targets) => void handleBlastWa(targets)}
              />
            )}
            {activePage === 'admin-analisis-ai' && (
              <AdminAnalisisAiPage
                language={language}
                kpmList={kpmList}
                weights={weights}
                onSaveWeights={handleSaveWeights}
                onRunBatchAnalysis={handleRunBatchAnalysis}
                onSelectKpm={setSelectedKpmDetail}
              />
            )}
            {activePage === 'admin-petugas' && (
              <AdminPetugasPage
                language={language}
                officers={officers}
                onToggleActive={(id) => {
                  setOfficers((prev) =>
                    prev.map((o) => (o.id === id ? { ...o, isActive: !o.isActive } : o))
                  );
                  showToast('Status petugas diperbarui');
                }}
                onAddOfficer={(data) => {
                  setOfficers((prev) => [
                    ...prev,
                    {
                      ...data,
                      id: `off-${Date.now()}`,
                      completedSurveys: 0,
                      lastActive: 'Baru ditambahkan',
                    },
                  ]);
                  showToast(`Petugas ${data.name} ditambahkan`);
                }}
              />
            )}
            {activePage === 'admin-laporan' && (
              <AdminLaporanPage
                language={language}
                kpmList={kpmList}
                onExportLogged={(format) => {
                  appendAuditLog(
                    'EXPORT_REPORT',
                    format === 'CSV' ? 'SIKS-NG CSV' : 'Berita Acara Muskel PDF',
                    `Mengekspor rekapitulasi 8 Pekon Kec. Bangkunat dalam format ${format}.`
                  );
                  showToast(`Export ${format} -> Audit Log`);
                }}
              />
            )}
            {activePage === 'admin-whatsapp' && (
              <AdminWhatsappPage
                language={language}
                config={fonnteConfig}
                onUpdateConfig={(next) => {
                  setFonnteConfig(next);
                  showToast('Fonnte Config Updated');
                }}
                template={waTemplate}
                onUpdateTemplate={setWaTemplate}
                kpmList={kpmList}
                waLogs={waLogs}
                onSendSingle={handleSendSingleWa}
                onBlastMass={handleBlastWa}
              />
            )}
            {activePage === 'admin-log' && <AdminLogPage language={language} logs={auditLogs} />}

            {activePage === 'petugas-dashboard' && (
              <PetugasDashboardPage
                language={language}
                kpmList={kpmList}
                onNavigate={setActivePage}
                onStartVerify={handleStartVerify}
                onSelectKpm={setSelectedKpmDetail}
              />
            )}
            {activePage === 'petugas-penerima' && (
              <PetugasPenerimaPage
                language={language}
                kpmList={kpmList}
                onSelectKpm={setSelectedKpmDetail}
                onStartVerify={handleStartVerify}
                onOpenLightbox={handleOpenLightbox}
                onNavigate={setActivePage}
              />
            )}
            {activePage === 'petugas-form' && (
              <PetugasFormPage
                language={language}
                existingKpm={kpmList}
                onCreateKpm={handleCreateKpm}
                onCancel={() => setActivePage('petugas-penerima')}
              />
            )}
            {activePage === 'petugas-verifikasi' && (
              <PetugasVerifikasiPage
                language={language}
                kpmList={kpmList}
                selectedKpmId={verifyKpmId}
                onSelectKpmId={setVerifyKpmId}
                onUnmaskNik={handleUnmaskNik}
                onOpenLightbox={handleOpenLightbox}
                onSaveVerification={handleSaveVerification}
              />
            )}
            {activePage === 'petugas-asisten' && (
              <PetugasAsistenPage language={language} kpmList={kpmList} />
            )}
            {activePage === 'edukasi' && <EdukasiPage language={language} />}
          </AppShell>

          {activePage !== 'petugas-asisten' && (
            <ContextualChatbotWidget
              language={language}
              kpmList={kpmList}
              activeKpm={
                selectedKpmDetail ?? (activePage === 'petugas-verifikasi' ? activeVerifyKpm : undefined)
              }
              onOpenFullAsisten={role === 'PETUGAS' ? () => setActivePage('petugas-asisten') : undefined}
            />
          )}

          <KpmDetailModal
            language={language}
            kpm={selectedKpmDetail}
            role={role}
            onClose={() => setSelectedKpmDetail(null)}
            onUnmaskNik={handleUnmaskNik}
            onOpenLightbox={handleOpenLightbox}
            onMuskelAction={handleMuskelAction}
            onSendWa={(kpm) => void handleSendSingleWa(kpm)}
            onGoToVerify={handleStartVerify}
          />

          <LightboxGallery
            photos={lightbox.photos}
            initialIndex={lightbox.index}
            isOpen={lightbox.isOpen}
            kpmName={lightbox.kpmName}
            onClose={() => setLightbox((prev) => ({ ...prev, isOpen: false }))}
          />

          <CommandPalette
            language={language}
            isOpen={cmdkOpen}
            onClose={() => setCmdkOpen(false)}
            role={role}
            kpmList={kpmList}
            onNavigate={setActivePage}
            onSelectKpm={(k) => {
              if (role === 'PETUGAS') {
                setVerifyKpmId(k.id);
                setActivePage('petugas-verifikasi');
              } else {
                setSelectedKpmDetail(k);
              }
            }}
            onToggleRole={handleSwitchRole}
            accessibility={accessibility}
            onUpdateAccessibility={setAccessibility}
            onStartTour={() => setTourOpen(true)}
          />

          <OnboardingTour
            language={language}
            isOpen={tourOpen}
            onClose={handleCloseTour}
            role={role}
          />
        </>
      )}

      {toast && (
        <div className="fixed top-20 right-4 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-elevated flex items-center gap-2 animate-fade-up">
          <span className="material-symbols-outlined text-secondary-container text-[18px]">check_circle</span>
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}

export default App;
