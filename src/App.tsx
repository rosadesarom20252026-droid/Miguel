import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  FolderHeart,
  MessageCircle,
  Palette,
} from 'lucide-react';
import {
  INITIAL_COACH_MESSAGES,
  INITIAL_PROGRESS,
  createDraftFromTemplate,
  type CoachMessage,
  type MiguelProgress,
  type MiguelTab,
  type PosterDraft,
  type SavedPoster,
} from './data/miguelStudio';
import { launchConfetti, playSuccessChime, playTapSound } from './utils/fx';
import { PosterWorkshopTab } from './components/PosterWorkshopTab';
import { ParceiroCoachTab } from './components/ParceiroCoachTab';
import { TioLucianoGuideTab } from './components/TioLucianoGuideTab';
import { MyArtworksTab } from './components/MyArtworksTab';

const STORAGE_KEYS = {
  draft: 'miguel_oficina_draft_v1',
  saved: 'miguel_oficina_saved_v1',
  progress: 'miguel_oficina_progress_v1',
  eagleEye: 'miguel_oficina_eagle_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const confettiRef = useRef<HTMLCanvasElement>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);

  const [activeTab, setActiveTab] = useState<MiguelTab>('oficina');
  const [activeMission, setActiveMission] = useState<number>(1);
  const [soundEnabled] = useState(true);

  const [draft, setDraft] = useState<PosterDraft>(() =>
    readStorage(STORAGE_KEYS.draft, createDraftFromTemplate('culto'))
  );
  const [savedPosters, setSavedPosters] = useState<SavedPoster[]>(() =>
    readStorage(STORAGE_KEYS.saved, [])
  );
  const [progress, setProgress] = useState<MiguelProgress>(() =>
    readStorage(STORAGE_KEYS.progress, INITIAL_PROGRESS)
  );
  const [allLettersCheckedOnce, setAllLettersCheckedOnce] = useState<boolean>(() =>
    readStorage(STORAGE_KEYS.eagleEye, false)
  );

  const [coachMessages, setCoachMessages] = useState<CoachMessage[]>(INITIAL_COACH_MESSAGES);
  const [pendingCoachPrompt, setPendingCoachPrompt] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(draft));
    } catch {
      // ignora limite de cota
    }
  }, [draft]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedPosters));
    } catch {
      // ignora limite de cota
    }
  }, [savedPosters]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progress));
    } catch {
      // ignora
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.eagleEye, JSON.stringify(allLettersCheckedOnce));
    } catch {
      // ignora
    }
  }, [allLettersCheckedOnce]);

  useEffect(() => {
    return () => {
      window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  };

  const tapSound = () => playTapSound(soundEnabled);

  const celebrate = (message: string) => {
    playSuccessChime(soundEnabled);
    launchConfetti(confettiRef.current);
    showToast(message);
  };

  const handleSelectTemplate = (templateId: string) => {
    const fresh = createDraftFromTemplate(templateId);
    setDraft((prev) => ({
      ...fresh,
      personPhoto: prev.personPhoto,
    }));
    showToast('Modelo escolhido! Agora deixe com o visual de campeão.');
  };

  const handleSaveArtwork = (thumbnail: string) => {
    const now = new Date();
    const savedAt = now.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
    const entry: SavedPoster = {
      id: `arte-${Date.now()}`,
      savedAt,
      thumbnail,
      draft: { ...draft },
    };
    setSavedPosters((prev) => [entry, ...prev].slice(0, 12));
    setProgress((prev) => ({ ...prev, savedCount: prev.savedCount + 1 }));
    celebrate('Mandou bem, Miguel! Cartaz salvo em Minhas Artes!');
  };

  const handleDeletePoster = (id: string) => {
    setSavedPosters((prev) => prev.filter((p) => p.id !== id));
    showToast('Cartaz removido da galeria.');
  };

  const handleLoadPoster = (loadedDraft: PosterDraft) => {
    setDraft(loadedDraft);
    setActiveTab('oficina');
    setActiveMission(3);
    showToast('Cartaz carregado na oficina para editar!');
  };

  const handleToggleGuideStep = (stepNum: number) => {
    tapSound();
    setProgress((prev) => {
      const exists = prev.completedGuideSteps.includes(stepNum);
      const nextSteps = exists
        ? prev.completedGuideSteps.filter((n) => n !== stepNum)
        : [...prev.completedGuideSteps, stepNum];
      if (!exists && nextSteps.length === 6) {
        celebrate('Uau! Você completou os 6 passos do Tio Luciano!');
      }
      return { ...prev, completedGuideSteps: nextSteps };
    });
  };

  const handleTogglePracticeStar = (starIndex: number) => {
    tapSound();
    setProgress((prev) => {
      const nextCount = prev.freePracticeCount === starIndex ? starIndex - 1 : starIndex;
      if (nextCount === 3 && prev.freePracticeCount < 3) {
        celebrate('Incrível! 3 cartazes de treino completos! Você já pode começar cobrando R$ 15!');
      }
      return { ...prev, freePracticeCount: nextCount };
    });
  };

  const unlockedBadgesCount = useMemo(() => {
    let count = 0;
    if (progress.savedCount >= 1 || savedPosters.length >= 1) count++;
    if (allLettersCheckedOnce) count++;
    if (progress.copiedMusePrompt) count++;
    if (progress.talkedToCoach) count++;
    if (progress.freePracticeCount >= 3) count++;
    if (progress.copiedSalesMessage) count++;
    return count;
  }, [progress, savedPosters.length, allLettersCheckedOnce]);

  const navItems: Array<{
    id: MiguelTab;
    label: string;
    shortLabel: string;
    icon: typeof Palette;
  }> = [
    { id: 'oficina', label: 'Criar Cartaz', shortLabel: 'Oficina', icon: Palette },
    { id: 'parceiro', label: 'Parceiro IA', shortLabel: 'Parceiro', icon: MessageCircle },
    { id: 'guia', label: 'Guia Tio Luciano', shortLabel: 'Guia', icon: BookOpen },
    { id: 'artes', label: 'Minhas Artes', shortLabel: 'Artes', icon: FolderHeart },
  ];

  return (
    <div className="min-h-[100dvh] bg-[#F7F9FC] text-[#0F172A] relative flex flex-col">
      <canvas
        ref={confettiRef}
        id="confettiCanvas"
        className="fixed inset-0 z-[95] pointer-events-none w-full h-full"
      />

      {toast && (
        <div
          id="toast"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[90] px-4 py-2.5 rounded-xl bg-[#0F172A] text-white text-xs font-semibold shadow-lg animate-fade-up max-w-[90vw] text-center"
        >
          {toast}
        </div>
      )}

      {/* TOP BAR CONTRATO DE 3 ZONAS */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => {
              tapSound();
              setActiveTab('oficina');
            }}
            className="font-display text-base font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            Oficina do Miguel
          </button>

          <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-6">
            {navItems.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    tapSound();
                    setActiveTab(tab.id);
                  }}
                  className={`py-4 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#2563EB] text-[#0F172A]'
                      : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                tapSound();
                setActiveTab('artes');
              }}
              className="spring-btn px-3.5 h-9 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums"
            >
              <Award className="w-3.5 h-3.5 text-[#FDE047]" />
              <span>Medalhas {unlockedBadgesCount}/6</span>
            </button>
          </div>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 pb-24 md:pb-10">
        {activeTab === 'oficina' && (
          <PosterWorkshopTab
            draft={draft}
            activeMission={activeMission}
            onChangeMission={setActiveMission}
            onChangeDraft={setDraft}
            onSelectTemplate={handleSelectTemplate}
            onSaveArtwork={handleSaveArtwork}
            onCopyMusePrompt={() =>
              setProgress((prev) => ({ ...prev, copiedMusePrompt: true }))
            }
            onCopySalesMessage={() =>
              setProgress((prev) => ({ ...prev, copiedSalesMessage: true }))
            }
            onAskCoach={(promptText) => {
              setPendingCoachPrompt(promptText);
              setActiveTab('parceiro');
            }}
            onCelebrateLetters={() => {
              setAllLettersCheckedOnce(true);
              celebrate('Olho de Águia desbloqueado! Todas as 6 letras e números conferidos!');
            }}
            onShowToast={showToast}
            onSoundTap={tapSound}
          />
        )}

        {activeTab === 'parceiro' && (
          <ParceiroCoachTab
            draft={draft}
            activeMission={activeMission}
            freePracticeCount={progress.freePracticeCount}
            messages={coachMessages}
            pendingPrompt={pendingCoachPrompt}
            onClearPendingPrompt={() => setPendingCoachPrompt(null)}
            onChangeMessages={setCoachMessages}
            onGoToMission={(missionNum) => {
              setActiveMission(missionNum);
              setActiveTab('oficina');
            }}
            onCoachCelebrated={() => {
              setProgress((prev) => ({ ...prev, talkedToCoach: true }));
              playSuccessChime(soundEnabled);
            }}
            onSoundTap={tapSound}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'guia' && (
          <TioLucianoGuideTab
            draft={draft}
            progress={progress}
            onToggleGuideStep={handleToggleGuideStep}
            onTogglePracticeStar={handleTogglePracticeStar}
            onCopyMusePrompt={() =>
              setProgress((prev) => ({ ...prev, copiedMusePrompt: true }))
            }
            onCopySalesMessage={() =>
              setProgress((prev) => ({ ...prev, copiedSalesMessage: true }))
            }
            onShowToast={showToast}
            onSoundTap={tapSound}
          />
        )}

        {activeTab === 'artes' && (
          <MyArtworksTab
            savedPosters={savedPosters}
            progress={progress}
            allLettersCheckedOnce={allLettersCheckedOnce}
            onLoadPoster={handleLoadPoster}
            onDeletePoster={handleDeletePoster}
            onGoToWorkshop={() => setActiveTab('oficina')}
            onShowToast={showToast}
            onSoundTap={tapSound}
          />
        )}
      </main>

      {/* NAVEGAÇÃO INFERIOR MOBILE */}
      <nav
        aria-label="Navegação mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 studio-nav px-2 pt-1.5 pb-2"
      >
        <div className="grid grid-cols-4 gap-1">
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  tapSound();
                  setActiveTab(tab.id);
                }}
                className={`spring-btn flex flex-col items-center justify-center min-h-[44px] py-1 rounded-xl transition-colors ${
                  active ? 'text-[#2563EB] bg-[#EFF6FF]' : 'text-[#64748B]'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="text-[11px] font-semibold whitespace-nowrap">
                  {tab.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
