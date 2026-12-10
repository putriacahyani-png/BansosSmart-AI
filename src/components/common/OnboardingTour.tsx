import React, { useEffect, useState } from 'react';
import { Language, UserRole } from '../../types';

interface OnboardingTourProps {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
  role: UserRole;
}

interface TourStep {
  targetAttr: string;
  title: string;
  description: string;
  badge: string;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  language,
  isOpen,
  onClose,
  role,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const steps: TourStep[] =
    language === 'en'
      ? [
          {
            targetAttr: 'welcome-banner',
            badge: 'Step 1 of 4',
            title: role === 'ADMIN' ? 'Welcome to Bangkunat Admin Portal' : 'Welcome to Field Officer Portal',
            description:
              role === 'ADMIN'
                ? 'Monitor 1,240 KPM across 8 Pekon in Pesisir Barat, inspect AI rankings, and dispatch Fonnte WhatsApp alerts.'
                : 'Review priority households in Pekon Kota Jawa & Tanjung Kemala awaiting house condition validation.',
          },
          {
            targetAttr: 'cmdk-btn',
            badge: 'Step 2 of 4',
            title: 'Quick Search (Ctrl + K)',
            description: 'Press Ctrl+K anytime to jump across pages, search KRT-004, or toggle quick actions.',
          },
          {
            targetAttr: 'accessibility-btn',
            badge: 'Step 3 of 4',
            title: 'Elderly-Friendly Mode & High Contrast',
            description: 'Enlarge text and enable high-contrast borders in one click for maximum readability.',
          },
          {
            targetAttr: 'quick-action',
            badge: 'Step 4 of 4',
            title: 'House Photo Lightbox & Approval',
            description: 'Inspect house photos with zoom-in Lightbox before approving deliberation or sending WA alerts.',
          },
        ]
      : language === 'ko'
      ? [
          {
            targetAttr: 'welcome-banner',
            badge: '1 / 4 단계',
            title: role === 'ADMIN' ? '방쿠낫 관리자 포털에 오신 것을 환영합니다' : '현장 조사원 포털에 오신 것을 환영합니다',
            description:
              role === 'ADMIN'
                ? '프시시르 바라트 8개 마을 1,240가구 현황과 AI 우선순위를 확인하고 Fonnte WhatsApp 알림을 보내세요.'
                : '코타 자와 및 탄중 크말라 마을의 현장 방문 우선 가구를 확인하세요.',
          },
          {
            targetAttr: 'cmdk-btn',
            badge: '2 / 4 단계',
            title: '빠른 검색 (Ctrl + K)',
            description: '언제든 Ctrl+K를 눌러 페이지 이동, 대상자(KRT-004) 검색 또는 빠른 작업을 실행하세요.',
          },
          {
            targetAttr: 'accessibility-btn',
            badge: '3 / 4 단계',
            title: '고령자 모드 및 고대비 설정',
            description: '한 번의 클릭으로 글자 크기를 키우고 고대비 화면을 활성화할 수 있습니다.',
          },
          {
            targetAttr: 'quick-action',
            badge: '4 / 4 단계',
            title: '주택 사진 확대(Lightbox) 및 승인',
            description: '심의 승인이나 WhatsApp 발송 전에 주택 상태 사진을 확대하여 꼼꼼히 확인하세요.',
          },
        ]
      : [
          {
            targetAttr: 'welcome-banner',
            badge: 'Langkah 1 dari 4',
            title:
              role === 'ADMIN'
                ? 'Selamat Datang di Portal Admin Kec. Bangkunat'
                : 'Selamat Datang di Portal Petugas Pekon',
            description:
              role === 'ADMIN'
                ? 'Pantau ringkasan 1.240 KPM di 8 Pekon Kabupaten Pesisir Barat, distribusi PKH/BPNT/BLT-DD, dan integrasi WhatsApp Fonnte.'
                : 'Lihat antrean prioritas warga yang ditandai AI di Pekon Kota Jawa & Pekon Tanjung Kemala agar survei lapangan lebih terarah.',
          },
          {
            targetAttr: 'cmdk-btn',
            badge: 'Langkah 2 dari 4',
            title: 'Pencarian Cepat (Ctrl + K)',
            description:
              'Tekan Ctrl+K kapan saja untuk langsung mencari nama warga, kode KRT (misal KRT-004), berpindah halaman, atau aksi cepat.',
          },
          {
            targetAttr: 'accessibility-btn',
            badge: 'Langkah 3 dari 4',
            title: 'Mode Ramah Lansia & Kontras Tinggi',
            description:
              'Perbesar ukuran teks dan aktifkan kontras tinggi hanya dengan satu klik agar nyaman digunakan oleh seluruh perangkat pekon.',
          },
          {
            targetAttr: 'quick-action',
            badge: 'Langkah 4 dari 4',
            title: 'Inspeksi Foto Rumah & Notifikasi WA',
            description:
              'Periksa galeri foto kondisi rumah (Lightbox Zoom) sebelum mengesahkan Muskel atau mengirim notifikasi WhatsApp.',
          },
        ];

  useEffect(() => {
    if (!isOpen) {
      setStepIndex(0);
      return;
    }
    const updateHighlight = () => {
      const target = document.querySelector(`[data-tour="${steps[stepIndex]?.targetAttr}"]`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setRect(target.getBoundingClientRect());
      } else {
        setRect(null);
      }
    };
    const timer = setTimeout(updateHighlight, 120);
    window.addEventListener('resize', updateHighlight);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateHighlight);
    };
  }, [isOpen, stepIndex]);

  if (!isOpen) return null;

  const current = steps[stepIndex];
  const isLast = stepIndex === steps.length - 1;

  const btnSkip = language === 'en' ? 'Skip Tour' : language === 'ko' ? '건너뛰기' : 'Lewati Tur';
  const btnPrev = language === 'en' ? 'Back' : language === 'ko' ? '이전' : 'Kembali';
  const btnNext = language === 'en' ? 'Next' : language === 'ko' ? '다음' : 'Lanjut';
  const btnDone = language === 'en' ? 'Finish' : language === 'ko' ? '완료' : 'Selesai & Mulai';

  return (
    <div className="fixed inset-0 z-50 pointer-events-auto" role="dialog" aria-modal="true" aria-label="Tour">
      <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-[1px]" onClick={onClose} />

      {rect && (
        <div
          className="fixed rounded-2xl border-2 border-secondary-container shadow-[0_0_0_9999px_rgba(2,6,23,0.42)] pointer-events-none transition-all duration-300"
          style={{
            top: Math.max(8, rect.top - 6),
            left: Math.max(8, rect.left - 6),
            width: Math.min(window.innerWidth - 16, rect.width + 12),
            height: rect.height + 12,
          }}
        />
      )}

      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 sm:bottom-8 w-[calc(100%-24px)] max-w-md bg-white rounded-2xl border border-outline-variant shadow-elevated p-5 animate-fade-up z-10">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-bold">
            <span className="material-symbols-outlined text-[14px]">explore</span>
            {current.badge}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-2 py-1 rounded-lg hover:bg-surface-low"
          >
            {btnSkip}
          </button>
        </div>

        <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">{current.title}</h3>
        <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">{current.description}</p>

        <div className="mt-4 pt-3 border-t border-outline-variant/50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {steps.map((_, idx) => (
              <span
                key={idx}
                className={`h-2 rounded-full transition-all ${
                  idx === stepIndex ? 'w-6 bg-primary' : 'w-2 bg-outline-variant'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => i - 1)}
                className="px-3 py-2 rounded-xl border border-outline-variant text-xs font-semibold text-slate-700 hover:bg-surface-low"
              >
                {btnPrev}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) onClose();
                else setStepIndex((i) => i + 1);
              }}
              className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container transition"
            >
              {isLast ? btnDone : btnNext}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
