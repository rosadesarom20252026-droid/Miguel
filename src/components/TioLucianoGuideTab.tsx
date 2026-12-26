import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Circle,
  Copy,
  Layers,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  TIO_LUCIANO_STEPS,
  buildMusePrompt,
  buildSalesMessage,
  type MiguelProgress,
  type PosterDraft,
} from '../data/miguelStudio';

interface TioLucianoGuideTabProps {
  draft: PosterDraft;
  progress: MiguelProgress;
  onToggleGuideStep: (stepNum: number) => void;
  onTogglePracticeStar: (index: number) => void;
  onCopyMusePrompt: () => void;
  onCopySalesMessage: () => void;
  onShowToast: (msg: string) => void;
  onSoundTap: () => void;
}

export function TioLucianoGuideTab({
  draft,
  progress,
  onToggleGuideStep,
  onTogglePracticeStar,
  onCopyMusePrompt,
  onCopySalesMessage,
  onShowToast,
  onSoundTap,
}: TioLucianoGuideTabProps) {
  const [priceChoice, setPriceChoice] = useState<15 | 20 | 30>(draft.priceTier);
  const musePrompt = buildMusePrompt(draft);
  const salesMessage = buildSalesMessage(priceChoice);

  const copyText = async (text: string, onDone: () => void) => {
    onSoundTap();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignora restrição de clipboard
    }
    onDone();
  };

  return (
    <section id="screen-guia" className="animate-fade-up max-w-4xl mx-auto space-y-5">
      {/* Cabeçalho do Manual do Tio Luciano */}
      <div className="studio-card rounded-2xl p-5 sm:p-6 space-y-2">
        <p className="text-xs font-semibold text-[#2563EB]">
          Texto do Tio Luciano · Reino Design
        </p>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
          Como Fazer Cartaz e Ganhar Sua Primeira Rendinha
        </h1>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-2xl">
          O passo a passo simples, seguro e testado para o Miguel aprender a clonar modelos
          bonitos, conferir cada detalhe e mostrar suas artes com o apoio de um adulto responsável.
        </p>
      </div>

      {/* Regras de Segurança em 1º Lugar */}
      <div className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] p-5 space-y-3">
        <div className="flex items-center gap-2 text-[#065F46]">
          <ShieldCheck className="w-5 h-5 text-[#059669] shrink-0" />
          <h2 className="font-display text-sm sm:text-base font-bold">
            Primeiro de Tudo: Combinado de Segurança
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#065F46] leading-relaxed">
          <div className="rounded-xl bg-white/80 border border-[#D1FAE5] p-3">
            <strong>Escola em primeiro lugar</strong> e tudo sempre com um adulto responsável junto.
          </div>
          <div className="rounded-xl bg-white/80 border border-[#D1FAE5] p-3">
            <strong>Cliente só conhecido</strong> da família ou da igreja. Nunca converse com
            estranhos.
          </div>
          <div className="rounded-xl bg-white/80 border border-[#D1FAE5] p-3">
            <strong>Pagamento no Pix do responsável</strong>, conferido e aprovado por ele.
          </div>
          <div className="rounded-xl bg-white/80 border border-[#D1FAE5] p-3">
            <strong>Nunca passe seu endereço</strong> nem marque encontro com desconhecidos.
          </div>
        </div>
      </div>

      {/* A Regra do Cartaz (3 Peças) */}
      <div className="studio-card rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#2563EB]" />
          <h2 className="font-display text-base font-bold text-[#0F172A]">
            A Regra do Cartaz: Só 3 Coisas!
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1">
            <span className="text-xs font-bold text-[#2563EB]">01. FUNDO</span>
            <p className="text-xs text-[#334155] leading-relaxed">
              Escolha um modelo pronto bonito do mesmo tema do evento (Natal, culto, agenda,
              futebol).
            </p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1">
            <span className="text-xs font-bold text-[#2563EB]">02. PESSOA RECORTADA</span>
            <p className="text-xs text-[#334155] leading-relaxed">
              Tire o fundo da foto e deixe o rosto e o cabelo iguaizinhos à foto original.
            </p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1">
            <span className="text-xs font-bold text-[#2563EB]">03. LETRAS</span>
            <p className="text-xs text-[#334155] leading-relaxed">
              Troque os textos com nome, evento, data, hora, lugar e telefone — sem erro nenhum!
            </p>
          </div>
        </div>

        <p className="text-xs text-[#475569] leading-relaxed">
          Ninguém precisa criar do zero. Pegar um modelo pronto bonito do mesmo tipo de evento e
          trocar só a pessoa e os dados se chama <strong className="text-[#0F172A]">CLONAR</strong>{' '}
          o cartaz.
        </p>
      </div>

      {/* Passo a Passo Interativo (6 passos) */}
      <div className="studio-card rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#0F172A]">
            Como Faz, Passo a Passo
          </h2>
          <span className="text-xs font-semibold text-[#059669] tabular-nums">
            {progress.completedGuideSteps.length}/6 feitos
          </span>
        </div>

        <div className="divide-y divide-[#F1F5F9]">
          {TIO_LUCIANO_STEPS.map((step) => {
            const done = progress.completedGuideSteps.includes(step.num);
            return (
              <button
                key={step.num}
                type="button"
                onClick={() => onToggleGuideStep(step.num)}
                className="w-full py-3 flex items-start gap-3 text-left hover:bg-[#F8FAFC] rounded-lg px-2 transition-colors"
              >
                {done ? (
                  <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-[#CBD5E1] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p
                    className={`font-display text-xs sm:text-sm font-bold ${
                      done ? 'text-[#059669]' : 'text-[#0F172A]'
                    }`}
                  >
                    {step.num}. {step.title}
                  </p>
                  <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">{step.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Prompt do Muse pronto para copiar */}
      <div className="studio-card rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              Prompt pra Copiar e Colar no Muse
            </h2>
            <p className="text-xs text-[#64748B]">
              Já preenchido com o seu cartaz atual (você pode editar os dados na aba Criar Cartaz).
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              void copyText(musePrompt, () => {
                onCopyMusePrompt();
                onShowToast('Prompt do Muse copiado!');
              })
            }
            className="spring-btn px-4 h-10 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copiar Prompt</span>
          </button>
        </div>

        <p className="font-mono text-xs text-[#1E293B] leading-relaxed bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 select-all">
          {musePrompt}
        </p>
      </div>

      {/* Escadinha da Rendinha + 3 Cartazes Grátis de Treino */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="studio-card rounded-2xl p-5 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              Quanto Cobrar no Começo
            </h2>
            <p className="text-xs text-[#475569] leading-relaxed">
              Faça 3 de graça primeiro para treinar e montar exemplos bonitos. Depois suba de nível!
            </p>
          </div>

          {/* Rastreador dos 3 Cartazes Grátis de Treino */}
          <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#92400E]">Desafio de Treino: 3 Cartazes Grátis</span>
              <span className="font-mono font-bold text-[#B45309] tabular-nums">
                {progress.freePracticeCount}/3
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((idx) => {
                const earned = progress.freePracticeCount >= idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onTogglePracticeStar(idx)}
                    className={`spring-btn py-2.5 px-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 ${
                      earned
                        ? 'bg-white border-[#F59E0B] text-[#B45309]'
                        : 'bg-white/60 border-[#FDE68A] text-[#92400E]/70'
                    }`}
                  >
                    <Star
                      className={`w-4 h-4 ${
                        earned ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#D97706]/40'
                      }`}
                    />
                    <span>Treino {idx}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
              <span className="text-[11px] text-[#64748B] block">Começo</span>
              <span className="font-display text-lg font-extrabold text-[#0F172A] tabular-nums">
                R$ 15
              </span>
              <span className="text-[11px] text-[#475569] block">Cartaz simples</span>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
              <span className="text-[11px] text-[#64748B] block">Evolução</span>
              <span className="font-display text-lg font-extrabold text-[#2563EB] tabular-nums">
                R$ 20
              </span>
              <span className="text-[11px] text-[#475569] block">Rápido e bonito</span>
            </div>
            <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3">
              <span className="text-[11px] text-[#065F46] block">Designer Top</span>
              <span className="font-display text-lg font-extrabold text-[#059669] tabular-nums">
                R$ 30
              </span>
              <span className="text-[11px] text-[#065F46] block">Nível avançado</span>
            </div>
          </div>
        </div>

        {/* Mensagem pra Oferecer pro Cliente */}
        <div className="studio-card rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Mensagem pra Oferecer pro Cliente
              </h2>
              <div className="flex items-center gap-1">
                {([15, 20, 30] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => {
                      onSoundTap();
                      setPriceChoice(tier);
                    }}
                    className={`px-2.5 h-7 rounded-md text-[11px] font-bold tabular-nums ${
                      priceChoice === tier
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    R$ {tier}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 text-xs sm:text-sm text-[#1E293B] leading-relaxed">
              {salesMessage}
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() =>
                void copyText(salesMessage, () => {
                  onCopySalesMessage();
                  onShowToast('Mensagem copiada! Mostre ao seu responsável antes de enviar.');
                })
              }
              className="spring-btn w-full h-11 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Copy className="w-4 h-4" />
              <span>Copiar Mensagem Pronta</span>
            </button>
            <p className="text-[11px] text-[#64748B] text-center">
              Envie somente para conhecidos da família ou da igreja, junto com um adulto.
            </p>
          </div>
        </div>
      </div>

      {/* Lembrete de Ouro */}
      <div className="studio-card rounded-2xl p-5 flex items-start gap-3">
        <Award className="w-6 h-6 text-[#F59E0B] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h2 className="font-display text-sm font-bold text-[#0F172A]">Lembrete de Ouro</h2>
          <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
            Modelo certo pro evento certo, rosto fiel à foto, letra conferida uma por uma. É assim
            que o cliente volta e indica outro.
          </p>
        </div>
      </div>
    </section>
  );
}
