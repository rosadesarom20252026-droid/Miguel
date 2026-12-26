import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Loader2,
  Mic,
  Send,
  ShieldCheck,
  Square,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  MIGUEL_COACH_AVATAR,
  evaluateDesignSecrets,
  getTemplateById,
  type CoachMessage,
  type PosterDraft,
} from '../data/miguelStudio';

function speakBrowserFallback(text: string, onEnd: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'pt-BR';
    utter.rate = 1.05;
    utter.pitch = 1.08;

    const voices = window.speechSynthesis.getVoices();
    const ptVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('pt'));
    if (ptVoices[0]) utter.voice = ptVoices[0];

    utter.onend = onEnd;
    utter.onerror = onEnd;
    window.speechSynthesis.speak(utter);
  } catch {
    onEnd();
  }
}

interface SpeechRecLike {
  lang: string;
  onresult: ((ev: { results?: ArrayLike<ArrayLike<{ transcript?: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}

interface ParceiroCoachTabProps {
  draft: PosterDraft;
  activeMission: number;
  freePracticeCount: number;
  messages: CoachMessage[];
  pendingPrompt: string | null;
  onClearPendingPrompt: () => void;
  onChangeMessages: React.Dispatch<React.SetStateAction<CoachMessage[]>>;
  onGoToMission: (mission: number) => void;
  onCoachCelebrated: () => void;
  onSoundTap: () => void;
  onShowToast: (msg: string) => void;
}

export function ParceiroCoachTab({
  draft,
  activeMission,
  freePracticeCount,
  messages,
  pendingPrompt,
  onClearPendingPrompt,
  onChangeMessages,
  onGoToMission,
  onCoachCelebrated,
  onSoundTap,
  onShowToast,
}: ParceiroCoachTabProps) {
  const logRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlCacheRef = useRef<Map<string, string>>(new Map());
  const abortControllerRef = useRef<AbortController | null>(null);

  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [autoVoice, setAutoVoice] = useState(true);
  const [listening, setListening] = useState(false);
  const [loadingVoiceId, setLoadingVoiceId] = useState<string | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const template = getTemplateById(draft.templateId);
  const secrets = evaluateDesignSecrets(draft, template);

  useEffect(() => {
    const el = logRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, typing]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      audioUrlCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      audioUrlCacheRef.current.clear();
    };
  }, []);

  const stopVoice = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setLoadingVoiceId(null);
    setSpeakingMsgId(null);
  };

  const playCoachVoice = async (text: string, msgId: string) => {
    if (speakingMsgId === msgId || loadingVoiceId === msgId) {
      stopVoice();
      return;
    }

    stopVoice();
    setLoadingVoiceId(msgId);

    const playBlobUrl = (blobUrl: string) => {
      const audio = new Audio(blobUrl);
      audioRef.current = audio;
      setLoadingVoiceId(null);
      setSpeakingMsgId(msgId);
      audio.onended = () => {
        setSpeakingMsgId((curr) => (curr === msgId ? null : curr));
        audioRef.current = null;
      };
      audio.onerror = () => {
        setSpeakingMsgId((curr) => (curr === msgId ? null : curr));
        audioRef.current = null;
      };
      audio.play().catch(() => {
        setSpeakingMsgId(null);
        audioRef.current = null;
      });
    };

    const cachedUrl = audioUrlCacheRef.current.get(text);
    if (cachedUrl) {
      playBlobUrl(cachedUrl);
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await fetch('/api/parceiro-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
        signal: controller.signal,
      });

      if (res.ok && res.headers.get('content-type')?.includes('audio/')) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        audioUrlCacheRef.current.set(text, url);
        if (!controller.signal.aborted) {
          playBlobUrl(url);
        }
        return;
      }
    } catch {
      if (controller.signal.aborted) return;
    }

    setLoadingVoiceId(null);
    setSpeakingMsgId(msgId);
    speakBrowserFallback(text, () => {
      setSpeakingMsgId((curr) => (curr === msgId ? null : curr));
    });
  };

  const sendMessage = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || typing) return;
    onSoundTap();
    setErrorMsg(null);
    setInput('');

    const userMsg: CoachMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };
    const nextHistory = [...messages, userMsg];
    onChangeMessages(nextHistory);
    setTyping(true);

    try {
      const res = await fetch('/api/parceiro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
          poster: {
            templateLabel: template.label,
            eventTitle: draft.eventTitle,
            personName: draft.personName,
            dateText: draft.dateText,
            timeText: draft.timeText,
            locationText: draft.locationText,
            phoneText: draft.phoneText,
            hasPhoto: Boolean(draft.personPhoto),
            watermarkOn: draft.watermarkOn,
            activeMission,
            titleSize: draft.titleSize,
            contrastLevel: secrets.goodContrast ? 'alto' : 'baixo',
            alignment: draft.alignment,
            freePracticeCount,
          },
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        celebration?: string;
        suggestedMission?: number;
        quickReplies?: string[];
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setTyping(false);
        setErrorMsg(
          data.error || 'O Parceiro Criativo não respondeu agora. Tente enviar novamente!'
        );
        return;
      }

      const replyId = `a-${Date.now() + 1}`;
      const coachMsg: CoachMessage = {
        id: replyId,
        role: 'assistant',
        text: data.reply,
        celebration: data.celebration || undefined,
        suggestedMission: data.suggestedMission,
        quickReplies: Array.isArray(data.quickReplies) ? data.quickReplies.slice(0, 3) : [],
      };

      setTyping(false);
      onChangeMessages((prev) => [...prev, coachMsg]);
      onCoachCelebrated();

      if (autoVoice) {
        void playCoachVoice(data.reply, replyId);
      }
    } catch {
      setTyping(false);
      setErrorMsg('Sem conexão com o servidor do Parceiro Criativo agora. Tente de novo!');
    }
  };

  useEffect(() => {
    if (pendingPrompt && !typing) {
      const promptToRun = pendingPrompt;
      onClearPendingPrompt();
      void sendMessage(promptToRun);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleMicClick = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      onShowToast('Microfone não disponível neste navegador — pode digitar!');
      return;
    }
    try {
      stopVoice();
      onSoundTap();
      const rec = new SR();
      rec.lang = 'pt-BR';
      setListening(true);
      onShowToast('Pode falar, Miguel! Estou ouvindo...');
      rec.onresult = (ev) => {
        setListening(false);
        const tr = ev.results?.[0]?.[0]?.transcript || '';
        if (tr) {
          void sendMessage(tr);
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const latestQuickReplies =
    [...messages].reverse().find((m) => m.role === 'assistant' && m.quickReplies?.length)
      ?.quickReplies ?? [
      'Me dá um desafio criativo!',
      'Como eu confiro meu cartaz?',
      'Como oferecer meu cartaz com segurança?',
    ];

  return (
    <section id="screen-parceiro" className="animate-fade-up max-w-3xl mx-auto space-y-4">
      {/* Cabeçalho do Parceiro Criativo */}
      <div className="studio-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-2xl overflow-hidden border border-[#BFDBFE] bg-[#EFF6FF] shrink-0">
            <img
              src={MIGUEL_COACH_AVATAR}
              alt="Parceiro Criativo do Miguel"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-sm sm:text-base font-bold text-[#0F172A] truncate">
              Parceiro Criativo do Miguel
            </h1>
            <p className="text-xs text-[#64748B] truncate">
              Treinador de Design · Cartaz atual: {template.label}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onSoundTap();
            const next = !autoVoice;
            if (!next) stopVoice();
            setAutoVoice(next);
            onShowToast(next ? 'Voz do Parceiro ativada!' : 'Voz automática pausada.');
          }}
          className={`spring-btn px-3 h-10 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap ${
            autoVoice
              ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]'
              : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
          }`}
        >
          {autoVoice ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{autoVoice ? 'Voz Ligada' : 'Voz Pausada'}</span>
        </button>
      </div>

      {/* Área de Conversa */}
      <div
        ref={logRef}
        className="studio-card rounded-2xl p-4 space-y-4 min-h-[340px] max-h-[52dvh] overflow-y-auto no-scrollbar"
      >
        {messages.map((msg) => {
          const isLoading = loadingVoiceId === msg.id;
          const isSpeaking = speakingMsgId === msg.id;

          return (
            <div
              key={msg.id}
              className={
                msg.role === 'user' ? 'flex justify-end' : 'flex flex-col items-start gap-2'
              }
            >
              {msg.role === 'user' ? (
                <div className="max-w-[84%] px-4 py-2.5 rounded-2xl rounded-tr-sm bg-[#2563EB] text-white text-xs sm:text-sm leading-relaxed">
                  {msg.text}
                </div>
              ) : (
                <div className="max-w-[92%] px-4 py-3 rounded-2xl rounded-tl-sm bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm text-[#0F172A] leading-relaxed space-y-2.5">
                  {msg.celebration && (
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309]">
                      <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                      <span>{msg.celebration}</span>
                    </div>
                  )}

                  <p className="whitespace-pre-line">{msg.text}</p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#E2E8F0]/70">
                    {msg.suggestedMission ? (
                      <button
                        type="button"
                        onClick={() => {
                          onSoundTap();
                          onGoToMission(msg.suggestedMission!);
                        }}
                        className="text-[11px] font-bold text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <span>Ir para Missão {msg.suggestedMission}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      onClick={() => void playCoachVoice(msg.text, msg.id)}
                      className={`text-[11px] font-semibold inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap ${
                        isSpeaking
                          ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                          : 'text-[#475569] hover:bg-[#E2E8F0]/60'
                      }`}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Preparando voz...</span>
                        </>
                      ) : isSpeaking ? (
                        <>
                          <Square className="w-2.5 h-2.5 fill-current" />
                          <span>Parar voz</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Ouvir dica</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {typing && (
          <div className="text-xs text-[#64748B] italic px-1">
            Parceiro Criativo está montando sua próxima missão...
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-3 text-xs text-[#92400E]">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Sugestões rápidas de resposta (máximo 3) */}
      <div className="flex flex-wrap gap-2">
        {latestQuickReplies.slice(0, 3).map((reply) => (
          <button
            key={reply}
            type="button"
            disabled={typing}
            onClick={() => void sendMessage(reply)}
            className="spring-btn px-3.5 h-9 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#2563EB] hover:text-[#2563EB] text-xs font-semibold text-[#334155] whitespace-nowrap"
          >
            {reply}
          </button>
        ))}
      </div>

      {/* Campo de texto + microfone */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="flex items-center gap-2"
      >
        <button
          type="button"
          onClick={handleMicClick}
          aria-label="Falar no microfone"
          className={`spring-btn w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
            listening
              ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]'
              : 'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#2563EB]'
          }`}
        >
          <Mic className="w-5 h-5" />
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Conte sua ideia de cartaz ou pergunte ao Parceiro..."
          className="flex-1 h-12 px-4 rounded-xl bg-white border border-[#E2E8F0] text-xs sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB]"
        />

        <button
          type="submit"
          disabled={typing}
          aria-label="Enviar mensagem"
          className="spring-btn w-12 h-12 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white flex items-center justify-center shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* Aviso discreto da área infantil segura */}
      <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#64748B]">
        <ShieldCheck className="w-3.5 h-3.5 text-[#059669] shrink-0" />
        <span>
          Área segura do Miguel · Sem links externos · Combinados reais sempre com um adulto
          responsável.
        </span>
      </div>
    </section>
  );
}
