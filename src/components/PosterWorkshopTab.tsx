import { useRef } from 'react';
import {
  AlignCenter,
  AlignLeft,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckSquare,
  Copy,
  ImagePlus,
  MessageCircle,
  ShieldCheck,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  PALETTE_OPTIONS,
  POSTER_TEMPLATES,
  buildMusePrompt,
  buildPreviewDeliveryMessage,
  buildSalesMessage,
  getTemplateById,
  type LetterChecklist,
  type PhotoFrameStyle,
  type PosterDraft,
} from '../data/miguelStudio';
import { compressImageFile } from '../utils/fx';
import { PosterCanvas } from './PosterCanvas';

interface PosterWorkshopTabProps {
  draft: PosterDraft;
  activeMission: number;
  onChangeMission: (mission: number) => void;
  onChangeDraft: (next: PosterDraft) => void;
  onSelectTemplate: (templateId: string) => void;
  onSaveArtwork: (thumbnail: string) => void;
  onCopyMusePrompt: () => void;
  onCopySalesMessage: () => void;
  onAskCoach: (promptText: string) => void;
  onCelebrateLetters: () => void;
  onShowToast: (msg: string) => void;
  onSoundTap: () => void;
}

const MISSIONS = [
  { id: 1, short: '1. Modelo', title: 'Missão 1 — Ideia e Modelo' },
  { id: 2, short: '2. Visual', title: 'Missão 2 — Visual de Campeão' },
  { id: 3, short: '3. Textos', title: 'Missão 3 — Textos & Foto' },
  { id: 4, short: '4. Entregar', title: 'Missão 4 — Prompt Muse & Entrega' },
];

const LETTER_FIELDS: Array<{ key: keyof LetterChecklist; label: string }> = [
  { key: 'personName', label: 'Nome da pessoa certinho' },
  { key: 'eventTitle', label: 'Nome do evento sem erro' },
  { key: 'dateText', label: 'Data conferida número por número' },
  { key: 'timeText', label: 'Horário certinho' },
  { key: 'locationText', label: 'Lugar certinho' },
  { key: 'phoneText', label: 'Telefone conferido dígito por dígito' },
];

export function PosterWorkshopTab({
  draft,
  activeMission,
  onChangeMission,
  onChangeDraft,
  onSelectTemplate,
  onSaveArtwork,
  onCopyMusePrompt,
  onCopySalesMessage,
  onAskCoach,
  onCelebrateLetters,
  onShowToast,
  onSoundTap,
}: PosterWorkshopTabProps) {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const template = getTemplateById(draft.templateId);

  const musePrompt = buildMusePrompt(draft);
  const salesMsg = buildSalesMessage(draft.priceTier);
  const previewMsg = buildPreviewDeliveryMessage(draft.eventTitle);

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      const isTransparentPng = file.type === 'image/png' || file.type === 'image/webp';
      onChangeDraft({
        ...draft,
        personPhoto: dataUrl,
        photoFrame: isTransparentPng ? 'cutout' : draft.photoFrame,
      });
      onShowToast('Foto colocada no cartaz! Ficou super legal!');
    } catch {
      onShowToast('Não foi possível abrir essa foto. Tente outra imagem.');
    }
  };

  const copyText = async (text: string, onSuccess: () => void) => {
    onSoundTap();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // fallback silencioso se ambiente bloquear clipboard
    }
    onSuccess();
  };

  const toggleLetterCheck = (key: keyof LetterChecklist) => {
    onSoundTap();
    const nextChecks: LetterChecklist = {
      ...draft.checkedLetters,
      [key]: !draft.checkedLetters[key],
    };
    onChangeDraft({ ...draft, checkedLetters: nextChecks });
    const nowAllDone = Object.values(nextChecks).every(Boolean);
    const wasAllDone = Object.values(draft.checkedLetters).every(Boolean);
    if (nowAllDone && !wasAllDone) {
      onCelebrateLetters();
    }
  };

  const checkedCount = Object.values(draft.checkedLetters).filter(Boolean).length;

  return (
    <section id="screen-oficina" className="animate-fade-up">
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        onChange={handleUploadPhoto}
        className="hidden"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ZONA ESQUERDA: PALCO VISUAL DO CARTAZ */}
        <div className="lg:col-span-6 lg:sticky lg:top-20">
          <PosterCanvas
            draft={draft}
            template={template}
            onToggleWatermark={(watermarkOn) => onChangeDraft({ ...draft, watermarkOn })}
            onSaveArtwork={onSaveArtwork}
            onShowToast={onShowToast}
            onSoundTap={onSoundTap}
          />
        </div>

        {/* ZONA DIREITA: AS 4 MISSÕES DO MIGUEL */}
        <div className="lg:col-span-6 space-y-4">
          {/* Seletor das 4 Missões */}
          <div className="studio-card rounded-2xl p-2 grid grid-cols-4 gap-1.5">
            {MISSIONS.map((m) => {
              const active = activeMission === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onSoundTap();
                    onChangeMission(m.id);
                  }}
                  className={`spring-btn h-10 px-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap truncate ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-transparent text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                  }`}
                >
                  {m.short}
                </button>
              );
            })}
          </div>

          {/* MISSÃO 1 — IDEIA E MODELO */}
          {activeMission === 1 && (
            <div className="studio-card rounded-2xl p-5 space-y-4 animate-fade-up">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#2563EB]">Passo 1 de 4</p>
                <h1 className="font-display text-lg font-bold text-[#0F172A]">
                  Missão 1 — Escolha o Modelo Certo
                </h1>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Lembra da dica do Tio Luciano? Ninguém cria do zero! A gente pega um modelo
                  bonito do mesmo tipo do evento e troca só a pessoa e os textos.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {POSTER_TEMPLATES.map((tpl) => {
                  const selected = draft.templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        onSoundTap();
                        onSelectTemplate(tpl.id);
                      }}
                      className={`spring-btn rounded-xl overflow-hidden border text-left transition-colors ${
                        selected
                          ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20'
                          : 'border-[#E2E8F0] hover:border-[#94A3B8]'
                      }`}
                    >
                      <div
                        className="h-20 w-full relative overflow-hidden"
                        style={{
                          backgroundImage: `linear-gradient(135deg, ${tpl.fallbackGradient[0]}, ${tpl.fallbackGradient[1]})`,
                        }}
                      >
                        {tpl.bgImage && (
                          <img
                            src={tpl.bgImage}
                            alt={tpl.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        )}
                        {selected && (
                          <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#2563EB] text-white flex items-center justify-center shadow">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                      <div className="p-2.5 bg-white">
                        <p className="font-display text-xs font-bold text-[#0F172A] truncate">
                          {tpl.label}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">{tpl.category}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-xs text-[#334155]">
                <strong className="text-[#0F172A]">Dica deste modelo:</strong> {template.tip}
              </div>
            </div>
          )}

          {/* MISSÃO 2 — VISUAL DE CAMPEÃO (3 SEGREDOS) */}
          {activeMission === 2 && (
            <div className="studio-card rounded-2xl p-5 space-y-5 animate-fade-up">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#2563EB]">Passo 2 de 4</p>
                <h1 className="font-display text-lg font-bold text-[#0F172A]">
                  Missão 2 — Visual de Campeão
                </h1>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Teste os 3 segredos de designer ao vivo e veja o cartaz ficar lindo na hora!
                </p>
              </div>

              {/* Segredo 1: Tamanho do Título */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0F172A]">
                    Segredo 1 · Título grande e fácil de ler
                  </span>
                  <span className="font-mono font-semibold text-[#2563EB] tabular-nums">
                    {draft.titleSize} px
                  </span>
                </div>
                <input
                  type="range"
                  min={26}
                  max={52}
                  step={2}
                  value={draft.titleSize}
                  onChange={(e) =>
                    onChangeDraft({ ...draft, titleSize: Number(e.target.value) })
                  }
                  aria-label="Tamanho do título do cartaz"
                  className="studio-slider"
                />
                <p className="text-[11px] text-[#64748B]">
                  Deixe em 32 px ou maior para qualquer pessoa ler rapidinho no celular.
                </p>
              </div>

              {/* Segredo 2: Cores & Contraste */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#0F172A] block">
                  Segredo 2 · Cores que destacam o texto do fundo (Contraste)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {PALETTE_OPTIONS.map((pal) => {
                    const active = draft.paletteId === pal.id;
                    return (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => {
                          onSoundTap();
                          onChangeDraft({ ...draft, paletteId: pal.id });
                        }}
                        className={`spring-btn p-3 rounded-xl border text-left transition-colors ${
                          active
                            ? 'bg-[#EFF6FF] border-[#2563EB]'
                            : 'bg-white border-[#E2E8F0] hover:border-[#94A3B8]'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#0F172A]">{pal.label}</p>
                        <p className="text-[11px] text-[#64748B] mt-0.5">{pal.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Segredo 3: Organização, Alinhamento e Foto */}
              <div className="space-y-2.5">
                <span className="text-xs font-bold text-[#0F172A] block">
                  Segredo 3 · Tudo organizadinho e foto em destaque
                </span>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSoundTap();
                      onChangeDraft({ ...draft, alignment: 'center' });
                    }}
                    className={`spring-btn h-10 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                      draft.alignment === 'center'
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-[#334155] border-[#E2E8F0]'
                    }`}
                  >
                    <AlignCenter className="w-4 h-4" />
                    <span>Centralizado</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSoundTap();
                      onChangeDraft({ ...draft, alignment: 'left' });
                    }}
                    className={`spring-btn h-10 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                      draft.alignment === 'left'
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-[#334155] border-[#E2E8F0]'
                    }`}
                  >
                    <AlignLeft className="w-4 h-4" />
                    <span>Alinhado à Esquerda</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'cutout', label: 'Recortada PNG' },
                      { id: 'circle', label: 'Círculo' },
                      { id: 'rounded', label: 'Moldura' },
                    ] as Array<{ id: PhotoFrameStyle; label: string }>
                  ).map((frame) => (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() => {
                        onSoundTap();
                        onChangeDraft({ ...draft, photoFrame: frame.id });
                      }}
                      className={`spring-btn h-9 rounded-lg border text-xs font-semibold whitespace-nowrap ${
                        draft.photoFrame === frame.id
                          ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                      }`}
                    >
                      {frame.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MISSÃO 3 — TEXTOS DO CARTAZ, FOTO E CONFERÊNCIA LETRA POR LETRA */}
          {activeMission === 3 && (
            <div className="studio-card rounded-2xl p-5 space-y-4 animate-fade-up">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#2563EB]">Passo 3 de 4</p>
                <h1 className="font-display text-lg font-bold text-[#0F172A]">
                  Missão 3 — Foto Recortada e Textos
                </h1>
                <p className="text-xs text-[#475569]">
                  Coloque a foto da pessoa e preencha os dados bem curtinhos.
                </p>
              </div>

              {/* Upload da Pessoa Recortada */}
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-white border border-[#E2E8F0] overflow-hidden flex items-center justify-center shrink-0">
                    {draft.personPhoto ? (
                      <img
                        src={draft.personPhoto}
                        alt="Foto escolhida"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImagePlus className="w-5 h-5 text-[#64748B]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F172A]">Foto da Pessoa Recortada</p>
                    <p className="text-[11px] text-[#64748B] truncate">
                      Rosto e cabelo sempre fiéis à foto original
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onSoundTap();
                      photoInputRef.current?.click();
                    }}
                    className="spring-btn px-3 h-9 rounded-lg bg-[#2563EB] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{draft.personPhoto ? 'Trocar' : 'Enviar foto'}</span>
                  </button>
                  {draft.personPhoto && (
                    <button
                      type="button"
                      onClick={() => {
                        onSoundTap();
                        onChangeDraft({ ...draft, personPhoto: '' });
                      }}
                      aria-label="Remover foto"
                      className="w-9 h-9 rounded-lg bg-white border border-[#E2E8F0] text-[#64748B] hover:text-rose-600 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Campos dos Dados */}
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Evento / Título Principal
                    </label>
                    <input
                      type="text"
                      value={draft.eventTitle}
                      onChange={(e) =>
                        onChangeDraft({ ...draft, eventTitle: e.target.value })
                      }
                      placeholder="Ex: CULTO DA FAMÍLIA"
                      className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Nome da Pessoa
                    </label>
                    <input
                      type="text"
                      value={draft.personName}
                      onChange={(e) =>
                        onChangeDraft({ ...draft, personName: e.target.value })
                      }
                      placeholder="Ex: Pr. Daniel Silva"
                      className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#334155] block mb-1">
                    Frase curta de destaque (opcional)
                  </label>
                  <input
                    type="text"
                    value={draft.subtitle}
                    onChange={(e) => onChangeDraft({ ...draft, subtitle: e.target.value })}
                    placeholder="Ex: Venha celebrar com a gente"
                    className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Data
                    </label>
                    <input
                      type="text"
                      value={draft.dateText}
                      onChange={(e) => onChangeDraft({ ...draft, dateText: e.target.value })}
                      placeholder="Ex: Domingo, 28 de Dez"
                      className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Horário
                    </label>
                    <input
                      type="text"
                      value={draft.timeText}
                      onChange={(e) => onChangeDraft({ ...draft, timeText: e.target.value })}
                      placeholder="Ex: 19h00"
                      className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Lugar
                    </label>
                    <input
                      type="text"
                      value={draft.locationText}
                      onChange={(e) =>
                        onChangeDraft({ ...draft, locationText: e.target.value })
                      }
                      placeholder="Ex: Igreja Vida Nova · Centro"
                      className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Telefone do Cliente
                    </label>
                    <input
                      type="tel"
                      value={draft.phoneText}
                      onChange={(e) => onChangeDraft({ ...draft, phoneText: e.target.value })}
                      placeholder="(51) 99999-0000"
                      className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </div>
              </div>

              {/* Conferência Letra por Letra (Regra de Ouro do Tio Luciano) */}
              <div className="pt-3 border-t border-[#F1F5F9] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0F172A]">
                    Conferir Letra por Letra (Olho de Águia)
                  </span>
                  <span className="text-xs font-semibold text-[#059669] tabular-nums">
                    {checkedCount}/6 conferidos
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B]">
                  Um único número errado estraga o cartaz. Marque cada item depois de conferir:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {LETTER_FIELDS.map((field) => {
                    const checked = draft.checkedLetters[field.key];
                    return (
                      <button
                        key={field.key}
                        type="button"
                        onClick={() => toggleLetterCheck(field.key)}
                        className={`spring-btn px-3 py-2 rounded-lg border text-left text-[11px] font-semibold flex items-center gap-2 ${
                          checked
                            ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                            : 'bg-white border-[#E2E8F0] text-[#334155]'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-[#059669] shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-[#94A3B8] shrink-0" />
                        )}
                        <span className="truncate">{field.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* MISSÃO 4 — PROMPT PRO MUSE & AJUDANTE DE VENDAS SEGURO */}
          {activeMission === 4 && (
            <div className="studio-card rounded-2xl p-5 space-y-4 animate-fade-up">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#059669]">Passo 4 de 4</p>
                <h1 className="font-display text-lg font-bold text-[#0F172A]">
                  Missão 4 — Prompt do Muse &amp; Entrega Segura
                </h1>
                <p className="text-xs text-[#475569]">
                  Tudo preenchido automaticamente com os dados do seu cartaz!
                </p>
              </div>

              {/* Prompt pronto pro Muse */}
              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0F172A]">
                    Prompt pra Copiar e Colar no Muse
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void copyText(musePrompt, () => {
                        onCopyMusePrompt();
                        onShowToast('Prompt do Muse copiado! É só colar com o modelo e a foto.');
                      })
                    }
                    className="spring-btn px-3 h-8 rounded-lg bg-[#2563EB] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar Prompt</span>
                  </button>
                </div>
                <p className="font-mono text-[11px] text-[#334155] leading-relaxed bg-white border border-[#E2E8F0] rounded-lg p-3 select-all">
                  {musePrompt}
                </p>
              </div>

              {/* Mensagem de Prévia Protegida */}
              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0F172A]">
                    Frase pra Mostrar a Prévia Protegida
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void copyText(previewMsg, () => {
                        onCopySalesMessage();
                        onShowToast('Mensagem de prévia copiada!');
                      })
                    }
                    className="spring-btn px-3 h-8 rounded-lg bg-[#0F172A] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar</span>
                  </button>
                </div>
                <p className="text-xs text-[#334155] leading-relaxed">{previewMsg}</p>
              </div>

              {/* Mensagem pra Oferecer pro Cliente (com escadinha de preço) */}
              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0F172A]">
                    Mensagem pra Oferecer pro Cliente
                  </span>
                  <div className="flex items-center gap-1">
                    {([15, 20, 30] as const).map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => {
                          onSoundTap();
                          onChangeDraft({ ...draft, priceTier: tier });
                        }}
                        className={`px-2.5 h-7 rounded-md text-[11px] font-bold tabular-nums ${
                          draft.priceTier === tier
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-white border border-[#E2E8F0] text-[#475569]'
                        }`}
                      >
                        R$ {tier}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-[#334155] leading-relaxed">{salesMsg}</p>
                <button
                  type="button"
                  onClick={() =>
                    void copyText(salesMsg, () => {
                      onCopySalesMessage();
                      onShowToast('Mensagem de oferta copiada! Mostre ao seu responsável.');
                    })
                  }
                  className="spring-btn px-3.5 h-9 rounded-lg bg-white border border-[#CBD5E1] hover:border-[#0F172A] text-[#0F172A] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar mensagem de oferta</span>
                </button>
              </div>

              {/* Lembrete de Segurança do Adulto Responsável */}
              <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3.5 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                <div className="text-xs text-[#065F46] leading-relaxed">
                  <strong className="block">Combinado de Segurança do Miguel:</strong>
                  Chame sempre um adulto responsável antes de combinar qualquer venda, entrega ou
                  Pix. Clientes apenas conhecidos da família ou da igreja!
                </div>
              </div>
            </div>
          )}

          {/* Barra de Navegação entre Missões + Atalho pro Parceiro Criativo */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              {activeMission > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    onSoundTap();
                    onChangeMission(activeMission - 1);
                  }}
                  className="spring-btn px-3.5 h-10 rounded-xl bg-white border border-[#E2E8F0] text-[#334155] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Voltar</span>
                </button>
              )}

              {activeMission < 4 && (
                <button
                  type="button"
                  onClick={() => {
                    onSoundTap();
                    onChangeMission(activeMission + 1);
                  }}
                  className="spring-btn px-4 h-10 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>Próxima Missão</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                onSoundTap();
                const missionTopic =
                  activeMission === 1
                    ? `Estou na Missão 1 escolhendo o modelo "${template.label}". Me ajuda com uma ideia bem legal?`
                    : activeMission === 2
                      ? `Estou na Missão 2 deixando meu cartaz "${draft.eventTitle}" com visual de campeão. Pode avaliar meus 3 segredos?`
                      : activeMission === 3
                        ? `Estou na Missão 3 conferindo os textos do meu cartaz "${draft.eventTitle}". O que preciso checar letra por letra?`
                        : `Terminei meu cartaz "${draft.eventTitle}"! Me ajuda com uma frase educada pra mostrar a prévia protegida junto com meu responsável?`;
                onAskCoach(missionTopic);
              }}
              className="spring-btn px-3.5 h-10 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Pedir ajuda ao Parceiro IA</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
