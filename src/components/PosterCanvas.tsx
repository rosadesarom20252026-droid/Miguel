import { useState } from 'react';
import {
  BookmarkPlus,
  CheckCircle2,
  Download,
  Lock,
  ShieldCheck,
  Unlock,
  UserRound,
} from 'lucide-react';
import {
  evaluateDesignSecrets,
  resolvePosterColors,
  type PosterDraft,
  type PosterTemplate,
} from '../data/miguelStudio';
import { renderPosterToPngDataUrl } from '../utils/posterExporter';

interface PosterCanvasProps {
  draft: PosterDraft;
  template: PosterTemplate;
  onToggleWatermark: (next: boolean) => void;
  onSaveArtwork: (thumbnail: string) => void;
  onShowToast: (msg: string) => void;
  onSoundTap: () => void;
}

export function PosterCanvas({
  draft,
  template,
  onToggleWatermark,
  onSaveArtwork,
  onShowToast,
  onSoundTap,
}: PosterCanvasProps) {
  const [exporting, setExporting] = useState(false);
  const colors = resolvePosterColors(draft, template);
  const secrets = evaluateDesignSecrets(draft, template);
  const isCenter = draft.alignment === 'center';

  const handleDownloadPng = async () => {
    onSoundTap();
    setExporting(true);
    try {
      const dataUrl = await renderPosterToPngDataUrl(draft, template, 1);
      if (!dataUrl) {
        onShowToast('Não foi possível gerar o arquivo agora.');
        return;
      }
      const link = document.createElement('a');
      const slug = (draft.eventTitle || 'cartaz')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 28);
      link.download = `miguel-${slug || 'cartaz'}-${draft.watermarkOn ? 'previa' : 'final'}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onShowToast(
        draft.watermarkOn
          ? 'Prévia protegida baixada! Mostre para o cliente conferir.'
          : 'Versão final baixada! Lembre de conferir com seu responsável.'
      );
    } catch {
      onShowToast('Ops! Tente baixar novamente.');
    } finally {
      setExporting(false);
    }
  };

  const handleSave = async () => {
    onSoundTap();
    try {
      const thumb = await renderPosterToPngDataUrl(draft, template, 0.42);
      onSaveArtwork(thumb);
    } catch {
      onSaveArtwork('');
    }
  };

  const bgStyle = template.bgImage
    ? undefined
    : {
        backgroundImage: `linear-gradient(145deg, ${template.fallbackGradient[0]}, ${template.fallbackGradient[1]})`,
      };

  return (
    <div className="space-y-4">
      {/* Regra dos 3 elementos + Toggle Prévia Protegida */}
      <div className="studio-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="text-xs text-[#475569] font-medium">
          <span className="font-semibold text-[#0F172A]">Regra do Cartaz:</span> Fundo · Pessoa
          Recortada · Letras
        </div>

        <button
          type="button"
          onClick={() => {
            onSoundTap();
            onToggleWatermark(!draft.watermarkOn);
            onShowToast(
              !draft.watermarkOn
                ? 'Prévia protegida ativada! Ótima para mandar antes do Pix.'
                : 'Marca d’água removida — só envie a versão final após o adulto aprovar!'
            );
          }}
          className={`spring-btn px-3 h-9 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap ${
            draft.watermarkOn
              ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
              : 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]'
          }`}
        >
          {draft.watermarkOn ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
          <span>{draft.watermarkOn ? 'Prévia Protegida' : 'Versão Final'}</span>
        </button>
      </div>

      {/* Palco Visual do Cartaz 4:5 */}
      <div className="studio-card rounded-2xl p-3 sm:p-4">
        <div
          style={bgStyle}
          className="relative w-full max-w-[430px] mx-auto aspect-[4/5] rounded-xl overflow-hidden select-none shadow-md"
        >
          {/* 1. FUNDO */}
          {template.bgImage && (
            <img
              src={template.bgImage}
              alt={`Fundo do modelo ${template.label}`}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}

          {/* Scrim de contraste medido */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: template.isLightBg
                ? 'linear-gradient(to bottom, rgba(255,255,255,0.52), rgba(255,255,255,0.18) 45%, rgba(255,255,255,0.78))'
                : 'linear-gradient(to bottom, rgba(2,6,23,0.62), rgba(2,6,23,0.18) 45%, rgba(2,6,23,0.84))',
            }}
          />

          {/* Conteúdo do Cartaz */}
          <div
            className={`relative z-10 h-full flex flex-col justify-between p-5 sm:p-6 ${
              isCenter ? 'items-center text-center' : 'items-start text-left'
            }`}
          >
            {/* Topo: Categoria + Título Grande */}
            <div className="w-full space-y-1">
              <p
                className="text-[11px] font-bold tracking-[0.14em] uppercase"
                style={{ color: colors.accentColor }}
              >
                {template.category}
              </p>
              <h2
                className="font-display font-extrabold leading-[1.08] tracking-tight break-words"
                style={{
                  color: colors.titleColor,
                  fontSize: `${Math.round(draft.titleSize * 0.78)}px`,
                }}
              >
                {draft.eventTitle.trim() || 'TÍTULO DO CARTAZ'}
              </h2>
              {draft.subtitle.trim() && (
                <p
                  className="text-xs sm:text-sm font-medium line-clamp-1"
                  style={{
                    color: template.isLightBg ? '#334155' : 'rgba(241, 245, 249, 0.92)',
                  }}
                >
                  {draft.subtitle}
                </p>
              )}
            </div>

            {/* Centro: 2. PESSOA RECORTADA */}
            <div className="w-full flex flex-col items-center justify-center my-1.5">
              {draft.personPhoto ? (
                <div
                  className={`w-36 h-36 sm:w-44 sm:h-44 overflow-hidden flex items-center justify-center ${
                    draft.photoFrame === 'circle'
                      ? 'rounded-full border-4 shadow-lg'
                      : draft.photoFrame === 'rounded'
                        ? 'rounded-3xl border-4 shadow-lg'
                        : ''
                  }`}
                  style={
                    draft.photoFrame !== 'cutout'
                      ? { borderColor: colors.accentColor }
                      : undefined
                  }
                >
                  <img
                    src={draft.personPhoto}
                    alt={draft.personName || 'Pessoa em destaque'}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full ${
                      draft.photoFrame === 'cutout' ? 'object-contain drop-shadow-xl' : 'object-cover'
                    }`}
                  />
                </div>
              ) : (
                <div
                  className={`w-32 h-32 sm:w-36 sm:h-36 rounded-full border-2 border-dashed flex flex-col items-center justify-center gap-1.5 px-3 text-center ${
                    template.isLightBg
                      ? 'border-slate-500/40 text-slate-700 bg-white/45'
                      : 'border-white/40 text-white/90 bg-slate-900/25'
                  }`}
                >
                  <UserRound className="w-7 h-7 opacity-80" />
                  <span className="text-[11px] font-semibold leading-tight">
                    Foto recortada aqui
                  </span>
                </div>
              )}

              {draft.personName.trim() && (
                <p
                  className="font-display text-base sm:text-lg font-extrabold mt-2.5 tracking-tight"
                  style={{ color: colors.accentColor }}
                >
                  {draft.personName}
                </p>
              )}
            </div>

            {/* Base: 3. LETRAS ORGANIZADAS */}
            <div
              className={`w-full rounded-2xl p-3.5 sm:p-4 border space-y-1 ${
                isCenter ? 'text-center' : 'text-left'
              }`}
              style={{
                backgroundColor: colors.cardBg,
                borderColor: template.isLightBg
                  ? 'rgba(15, 23, 42, 0.12)'
                  : 'rgba(255, 255, 255, 0.18)',
              }}
            >
              <p
                className="font-display text-sm sm:text-base font-bold tabular-nums"
                style={{ color: colors.accentColor }}
              >
                {[draft.dateText.trim(), draft.timeText.trim()].filter(Boolean).join(' · ') ||
                  'Data · Horário'}
              </p>
              <p
                className="text-xs sm:text-sm font-semibold truncate"
                style={{ color: colors.cardText }}
              >
                {draft.locationText.trim() || 'Local do evento'}
              </p>
              <p
                className="text-[11px] sm:text-xs font-mono tabular-nums"
                style={{
                  color: template.isLightBg ? '#475569' : 'rgba(226, 232, 240, 0.9)',
                }}
              >
                {draft.phoneText.trim() ? `Contato: ${draft.phoneText}` : 'Telefone de contato'}
              </p>
            </div>
          </div>

          {/* Marca d'água da Prévia Protegida */}
          {draft.watermarkOn && (
            <div className="absolute inset-0 z-20 pointer-events-none flex flex-col items-center justify-center gap-10 -rotate-24 opacity-30">
              {[0, 1, 2].map((row) => (
                <span
                  key={row}
                  className={`font-display text-lg sm:text-xl font-extrabold tracking-widest whitespace-nowrap ${
                    template.isLightBg ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  PRÉVIA PROTEGIDA · MIGUEL
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Botões principais do Cartaz */}
        <div className="mt-4 flex flex-col sm:flex-row gap-2.5 max-w-[430px] mx-auto">
          <button
            type="button"
            disabled={exporting}
            onClick={() => void handleDownloadPng()}
            className="spring-btn flex-1 h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>
              {exporting
                ? 'Preparando imagem...'
                : draft.watermarkOn
                  ? 'Baixar Prévia Segura (PNG)'
                  : 'Baixar Arte Final (PNG)'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleSave()}
            className="spring-btn px-4 h-11 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#0F172A] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <BookmarkPlus className="w-4 h-4 text-[#2563EB]" />
            <span>Salvar Arte</span>
          </button>
        </div>
      </div>

      {/* Painel Vivo dos 3 Segredos de Campeão */}
      <div className="studio-card rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-xs font-bold text-[#0F172A]">
            3 Segredos de Designer Campeão
          </h3>
          <span className="text-xs font-semibold text-[#059669] tabular-nums">
            {secrets.score}/3 prontos
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-2">
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${
                secrets.titleReadable ? 'text-[#059669]' : 'text-[#CBD5E1]'
              }`}
            />
            <span className="text-[11px] font-semibold text-[#334155]">
              {secrets.titleReadable ? 'Título grande e legível' : 'Aumente o título'}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-2">
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${
                secrets.goodContrast ? 'text-[#059669]' : 'text-[#D97706]'
              }`}
            />
            <span className="text-[11px] font-semibold text-[#334155]">
              {secrets.goodContrast ? 'Contraste forte' : 'Ajuste o contraste'}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-2">
            <ShieldCheck
              className={`w-4 h-4 shrink-0 ${
                secrets.allLettersChecked ? 'text-[#059669]' : 'text-[#2563EB]'
              }`}
            />
            <span className="text-[11px] font-semibold text-[#334155]">
              {secrets.allLettersChecked ? 'Letras 100% conferidas' : 'Conferir na Missão 3'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
