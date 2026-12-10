import React, { useState } from 'react';
import { getTranslations } from '../i18n/translations';
import { KpmRecord, Language } from '../types';

interface PetugasAsistenPageProps {
  language: Language;
  kpmList: KpmRecord[];
}

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
}

export const PetugasAsistenPage: React.FC<PetugasAsistenPageProps> = ({ language, kpmList }) => {
  const t = getTranslations(language);
  const [contextId, setContextId] = useState(kpmList[0]?.id ?? '');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      sender: 'bot',
      text: t.chatbot.greeting,
    },
  ]);

  const activeKpm = kpmList.find((k) => k.id === contextId) ?? kpmList[0];

  const generateResponse = (text: string) => {
    const q = text.toLowerCase();
    if (q.includes('skor') || q.includes('shap') || q.includes('kpm') || q.includes('meteran')) {
      return `Konteks Anonim [${activeKpm.krtCode} • ${activeKpm.householdCode}]:\n• Skor Prioritas AI: ${activeKpm.aiScore}/100 (${activeKpm.aiCategory})\n• Faktor terkuat: ${activeKpm.shapFactors
        .slice(0, 2)
        .map((f) => `${f.label} (${f.value})`)
        .join(', ')}\n• Arahan survei: Periksa kecocokan daya listrik (${activeKpm.electricity}) dan kondisi lantai/dinding rumah. Ingat: keputusan kelayakan final tetap di tangan petugas.`;
    }
    if (q.includes('nik') || q.includes('ktp')) {
      return 'Prosedur Warga Tanpa NIK Aktif: Gunakan Kode Keluarga internal (KK-RW) di Form Tambah KPM, lampirkan surat keterangan domisili dari RT/RW, lalu jadwalkan perekaman e-KTP dengan operator Kelurahan sebelum pengesahan SIKS-NG.';
    }
    if (q.includes('berbeda') || q.includes('tolak')) {
      return 'Jika kondisi faktual rumah berbeda dengan skor AI (misalnya skor AI tinggi tetapi di lapangan keluarga sudah mampu), pilih keputusan "Tidak Layak / Graduasi" dan isi kolom Alasan Perbedaan + unggah foto bukti terbaru.';
    }
    return 'Saya siap membantu menjelaskan aturan PKH/BPNT, cara membaca faktor SHAP, maupun prosedur verifikasi rumah di lapangan. Silakan pilih pertanyaan cepat di bawah atau ketik pertanyaan Anda.';
  };

  const sendMessage = (text?: string) => {
    const q = (text ?? input).trim();
    if (!q) return;
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: q },
      { id: `b-${Date.now() + 1}`, sender: 'bot', text: generateResponse(q) },
    ]);
    if (!text) setInput('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-fade-up">
      <section className="bg-white rounded-2xl border border-outline-variant/60 p-5 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-lg sm:text-xl text-slate-900">
            Asisten Chatbot Kebijakan & Panduan Lapangan
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Konteks KPM dianonimkan (kode KRT & indikator sosial-ekonomi) sesuai standar privasi UU PDP.
          </p>
        </div>
        <select
          aria-label="Konteks KPM Chatbot"
          value={contextId}
          onChange={(e) => setContextId(e.target.value)}
          className="px-3 py-2 rounded-xl border border-outline-variant text-xs font-semibold bg-surface-low"
        >
          {kpmList.map((k) => (
            <option key={k.id} value={k.id}>
              Konteks: {k.krtCode} ({k.pekon} • Skor {k.aiScore})
            </option>
          ))}
        </select>
      </section>

      <section className="bg-white rounded-2xl border border-outline-variant/60 shadow-soft flex flex-col h-[62vh] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-surface">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-xs sm:text-sm whitespace-pre-line leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-primary text-white rounded-br-sm'
                    : 'bg-white border border-outline-variant/60 text-slate-800 rounded-bl-sm shadow-sm'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 py-2.5 bg-surface-low border-t border-outline-variant/50 flex flex-wrap gap-2">
          {[
            'Jelaskan skor SHAP KPM terpilih',
            'Bagaimana penanganan warga tanpa NIK aktif?',
            'Apa yang dilakukan jika hasil survei berbeda dengan AI?',
          ].map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="px-3 py-1.5 rounded-full bg-white border border-outline-variant/70 text-[11px] font-semibold text-primary hover:bg-secondary-container/40"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-3.5 bg-white border-t border-outline-variant/60 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tanyakan aturan PKH/BPNT, cara baca skor, atau SOP survei..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-container inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">send</span>
            <span className="hidden sm:inline">Kirim</span>
          </button>
        </form>
      </section>
    </div>
  );
};
