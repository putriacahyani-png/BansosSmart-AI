import React, { useEffect, useState } from 'react';
import { ADMIN_KPI_TOTALS, PEKON_SUMMARIES, REGION_NAME } from '../../data/mockData';
import { getTranslations } from '../../i18n/translations';
import { KpmRecord, Language } from '../../types';

interface ContextualChatbotWidgetProps {
  language: Language;
  kpmList: KpmRecord[];
  activeKpm?: KpmRecord;
  onOpenFullAsisten?: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
}

export const ContextualChatbotWidget: React.FC<ContextualChatbotWidgetProps> = ({
  language,
  kpmList,
  activeKpm,
  onOpenFullAsisten,
}) => {
  const t = getTranslations(language);
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'm1', sender: 'bot', text: t.chatbot.greeting },
  ]);

  // Reset/update initial greeting smoothly when language changes and user hasn't chatted yet
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'm1') {
        return [{ id: 'm1', sender: 'bot', text: t.chatbot.greeting }];
      }
      return prev;
    });
  }, [language, t.chatbot.greeting]);

  const buildReply = (question: string) => {
    const q = question.toLowerCase();

    const foundKpm = kpmList.find(
      (k) =>
        q.includes(k.krtCode.toLowerCase()) ||
        q.includes(k.name.toLowerCase().replace(/^(ibu|bapak)\s+/i, '').split(' ')[0])
    );
    const targetKpm = foundKpm ?? (q.includes('kpm') || q.includes('skor') || q.includes('score') ? activeKpm : undefined);

    if (targetKpm) {
      if (language === 'en') {
        return `Status ${targetKpm.krtCode} (${targetKpm.pekon}):\n• Name: ${targetKpm.name}\n• AI Score: ${targetKpm.aiScore}/100 (${targetKpm.aiCategory})\n• Program: ${targetKpm.programs.join(' + ')}\n• Verification: ${targetKpm.verificationStatus} • Deliberation: ${targetKpm.muskelStatus}`;
      }
      if (language === 'ko') {
        return `${targetKpm.krtCode} 상태 (${targetKpm.pekon}):\n• 성명: ${targetKpm.name}\n• AI 점수: ${targetKpm.aiScore}/100 (${targetKpm.aiCategory})\n• 프로그램: ${targetKpm.programs.join(' + ')}\n• 검증 상태: ${targetKpm.verificationStatus} • 심의: ${targetKpm.muskelStatus}`;
      }
      return `Status ${targetKpm.krtCode} (${targetKpm.pekon}):\n• Nama: ${targetKpm.name}\n• Skor AI: ${targetKpm.aiScore}/100 (${targetKpm.aiCategory})\n• Program: ${targetKpm.programs.join(' + ')}\n• Verifikasi: ${targetKpm.verificationStatus.replace(/_/g, ' ')} • Muskel: ${targetKpm.muskelStatus}\n${
        targetKpm.anomalyFlag ? `• Catatan AI: ${targetKpm.anomalyFlag}` : ''
      }`;
    }

    if (
      q.includes('ringkasan') ||
      q.includes('laporan') ||
      q.includes('bangkunat') ||
      q.includes('pekon') ||
      q.includes('summary') ||
      q.includes('report') ||
      q.includes('요약') ||
      q.includes('보고서')
    ) {
      const topPekon = PEKON_SUMMARIES[0];
      if (language === 'en') {
        return `Bangkunat District Summary (8 Pekon):\n• Total KPM: ${ADMIN_KPI_TOTALS.totalKpm.toLocaleString('en-US')}\n• AI Eligible: ${ADMIN_KPI_TOTALS.layakAi} KPM\n• Needs Field Verification: ${ADMIN_KPI_TOTALS.perluVerifikasi} KPM\n• Graduated: ${ADMIN_KPI_TOTALS.tidakLayakGraduasi} KPM\n• Largest Pekon: ${topPekon.pekon} (${topPekon.totalKpm} KPM, ${topPekon.surveyProgress}% surveyed).`;
      }
      if (language === 'ko') {
        return `방쿠낫(Bangkunat) 면 8개 마을 요약:\n• 총 후보 가구: ${ADMIN_KPI_TOTALS.totalKpm.toLocaleString('ko-KR')}가구\n• AI 적격 추천: ${ADMIN_KPI_TOTALS.layakAi}가구\n• 현장 실사 필요: ${ADMIN_KPI_TOTALS.perluVerifikasi}가구\n• 자립 졸업: ${ADMIN_KPI_TOTALS.tidakLayakGraduasi}가구\n• 최다 대상 마을: ${topPekon.pekon} (${topPekon.totalKpm}가구, 진행률 ${topPekon.surveyProgress}%).`;
      }
      return `Ringkasan ${REGION_NAME} (8 Pekon):\n• Total KPM Terdata: ${ADMIN_KPI_TOTALS.totalKpm.toLocaleString('id-ID')} KPM\n• Layak Rekomendasi AI: ${ADMIN_KPI_TOTALS.layakAi} KPM\n• Perlu Verifikasi Lapangan: ${ADMIN_KPI_TOTALS.perluVerifikasi} KPM\n• Graduasi / Tidak Layak: ${ADMIN_KPI_TOTALS.tidakLayakGraduasi} KPM\n• Pekon terbanyak: ${topPekon.pekon} (${topPekon.totalKpm} KPM, progres survei ${topPekon.surveyProgress}%).`;
    }

    if (q.includes('desil') || q.includes('syarat') || q.includes('pkh') || q.includes('bpnt') || q.includes('조건')) {
      if (language === 'en') {
        return 'Desil & Aid Eligibility Rules:\n• Desil 1–2 (Extreme & Poor): Priority for PKH (pregnant/toddler/school children/elderly/disabled) & Village BLT-DD.\n• Desil 1–4: Eligible for BPNT Food Assistance & PBI-JK health insurance.\n• Note: AI only ranks priority; final eligibility is decided by field officers & Muskel.';
      }
      if (language === 'ko') {
        return '소득 분위(Desil) 및 지원 조건:\n• Desil 1–2 (극빈·빈곤층): PKH(임산부, 영유아, 학령기 자녀, 고령자, 중증장애인 포함 가구) 및 마을 BLT-DD 우선 지원.\n• Desil 1–4: BPNT 식료품 지원 및 PBI-JK 건강보험 지원 대상.\n• 참고: AI는 조사 우선순위만 제안하며 최종 결정은 현장 실사와 심의를 통해 확정됩니다.';
      }
      return 'Syarat Desil & Kriteria Bansos:\n• Desil 1–2 (Miskin Ekstrem & Miskin): Prioritas PKH (komponen ibu hamil, balita, anak sekolah, lansia ≥60 thn, atau disabilitas berat) & BLT-DD Pekon.\n• Desil 1–4 (Rentan Miskin): Berhak diusulkan BPNT Sembako & PBI-JK.\n• Catatan: AI hanya menyusun prioritas, keputusan final tetap lewat verifikasi lapangan & Muskel.';
    }

    if (q.includes('foto') || q.includes('meter') || q.includes('floor') || q.includes('사진') || q.includes('계량기')) {
      if (language === 'en') {
        return 'Field Photo SOP: Capture 4 required angles (Front Exterior, Living Room/Floor Material, PLN Power Meter label 450VA/900VA, and ID/Family Card). All photos support Lightbox Zoom.';
      }
      if (language === 'ko') {
        return '현장 사진 촬영 기준: 4가지 필수 구도(주택 전면, 거실 및 바닥 재질, 450VA/900VA 전력 계량기 라벨, 신분증/가족카드)를 선명하게 촬영하세요. 모든 사진은 Lightbox 확대 보기를 지원합니다.';
      }
      return 'Panduan Foto Lapangan: Ambil 4 sudut wajib (Tampak Depan Rumah, Ruang Tamu/Lantai agar jenis lantai terlihat, Meteran Listrik agar label 450VA/900VA terbaca, dan KTP/KK). Semua foto dapat diperbesar di Lightbox saat review Admin.';
    }

    return t.chatbot.greeting;
  };

  const handleSend = (textToSend?: string) => {
    const q = (textToSend ?? input).trim();
    if (!q) return;
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, sender: 'user', text: q };
    const botMsg: ChatMessage = { id: `b-${Date.now() + 1}`, sender: 'bot', text: buildReply(q) };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!textToSend) setInput('');
  };

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 z-30 no-print">
      {isOpen && (
        <div className="mb-3 w-[calc(100vw-28px)] sm:w-96 bg-white rounded-2xl border border-outline-variant shadow-elevated overflow-hidden flex flex-col max-h-[72vh] animate-fade-up">
          <div className="px-4 py-3 bg-primary text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">smart_toy</span>
              </span>
              <div className="min-w-0">
                <p className="text-sm font-display font-bold leading-tight truncate">{t.chatbot.title}</p>
                <p className="text-[11px] text-secondary-container truncate">
                  {activeKpm ? `${activeKpm.krtCode} • ${activeKpm.pekon}` : `${REGION_NAME} • Pesisir Barat`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {onOpenFullAsisten && (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onOpenFullAsisten();
                  }}
                  className="p-1.5 rounded-lg hover:bg-white/15"
                >
                  <span className="material-symbols-outlined text-[18px]">open_in_full</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Chatbot"
                className="p-1.5 rounded-lg hover:bg-white/15"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>

          <div className="p-3.5 overflow-y-auto space-y-2.5 bg-surface flex-1">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs whitespace-pre-line leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-primary text-white rounded-br-sm'
                      : 'bg-white border border-outline-variant/60 text-slate-700 rounded-bl-sm shadow-sm'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="px-3 py-2 bg-white border-t border-outline-variant/50 flex flex-wrap gap-1.5">
            {t.chatbot.quickPrompts.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="text-[11px] px-2.5 py-1 rounded-full bg-surface-low text-primary font-semibold hover:bg-secondary-container/50 transition text-left"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 bg-white border-t border-outline-variant/60 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chatbot.placeholder}
              className="flex-1 text-xs px-3 py-2 rounded-xl bg-surface-low border border-outline-variant/60 focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              aria-label="Send"
              className="p-2 rounded-xl bg-primary text-white hover:bg-primary-container transition"
            >
              <span className="material-symbols-outlined text-[18px]">send</span>
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={t.chatbot.title}
        className="px-4 py-3 rounded-full bg-primary text-white shadow-elevated hover:bg-primary-container transition flex items-center gap-2 border border-white/20"
      >
        <span className="material-symbols-outlined text-[22px]">smart_toy</span>
        <span className="hidden sm:inline text-xs font-bold">{t.chatbot.title}</span>
      </button>
    </div>
  );
};
