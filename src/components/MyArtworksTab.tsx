import {
  Award,
  Download,
  FolderOpen,
  Palette,
  Trash2,
} from 'lucide-react';
import {
  getTemplateById,
  type MiguelProgress,
  type PosterDraft,
  type SavedPoster,
} from '../data/miguelStudio';
import { renderPosterToPngDataUrl } from '../utils/posterExporter';

interface MyArtworksTabProps {
  savedPosters: SavedPoster[];
  progress: MiguelProgress;
  allLettersCheckedOnce: boolean;
  onLoadPoster: (draft: PosterDraft) => void;
  onDeletePoster: (id: string) => void;
  onGoToWorkshop: () => void;
  onShowToast: (msg: string) => void;
  onSoundTap: () => void;
}

export function MyArtworksTab({
  savedPosters,
  progress,
  allLettersCheckedOnce,
  onLoadPoster,
  onDeletePoster,
  onGoToWorkshop,
  onShowToast,
  onSoundTap,
}: MyArtworksTabProps) {
  const badges = [
    {
      id: 'first-art',
      title: '1ª Arte Salva',
      desc: 'Salvou seu primeiro cartaz na pasta do Miguel.',
      done: progress.savedCount >= 1 || savedPosters.length >= 1,
    },
    {
      id: 'eagle-eye',
      title: 'Olho de Águia',
      desc: 'Conferiu todos os 6 textos letra por letra sem erro.',
      done: allLettersCheckedOnce,
    },
    {
      id: 'muse-master',
      title: 'Mestre do Clone Muse',
      desc: 'Copiou o prompt pronto do Tio Luciano.',
      done: progress.copiedMusePrompt,
    },
    {
      id: 'coach-friend',
      title: 'Dupla Criativa',
      desc: 'Treinou ideias com o Parceiro Criativo IA.',
      done: progress.talkedToCoach,
    },
    {
      id: 'practice-3',
      title: 'Treino 3 Grátis',
      desc: 'Completou os 3 cartazes gratuitos de prática.',
      done: progress.freePracticeCount >= 3,
    },
    {
      id: 'safe-seller',
      title: 'Vendedor Educado',
      desc: 'Copiou uma frase simpática com apoio do responsável.',
      done: progress.copiedSalesMessage,
    },
  ];

  const unlockedCount = badges.filter((b) => b.done).length;

  const handleDownloadSaved = async (poster: SavedPoster) => {
    onSoundTap();
    try {
      const tpl = getTemplateById(poster.draft.templateId);
      const dataUrl = await renderPosterToPngDataUrl(poster.draft, tpl, 1);
      if (!dataUrl) return;
      const link = document.createElement('a');
      link.download = `miguel-${poster.id}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onShowToast('Cartaz baixado com sucesso!');
    } catch {
      onShowToast('Não foi possível baixar agora.');
    }
  };

  return (
    <section id="screen-artes" className="animate-fade-up max-w-5xl mx-auto space-y-6">
      {/* Quadro de Medalhas do Miguel */}
      <div className="studio-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-lg font-bold text-[#0F172A]">
              Medalhas do Designer Miguel
            </h1>
            <p className="text-xs text-[#64748B]">
              Cada passo aprendido desbloqueia uma medalha nova!
            </p>
          </div>
          <span className="font-display text-sm font-bold text-[#B45309] tabular-nums">
            {unlockedCount} / {badges.length} conquistadas
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-xl p-3.5 border flex items-start gap-3 ${
                badge.done
                  ? 'bg-[#FFFBEB] border-[#FDE68A]'
                  : 'bg-[#F8FAFC] border-[#E2E8F0] opacity-75'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  badge.done
                    ? 'bg-[#F59E0B] text-white'
                    : 'bg-white border border-[#E2E8F0] text-[#94A3B8]'
                }`}
              >
                <Award className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-xs font-bold text-[#0F172A]">{badge.title}</p>
                <p className="text-[11px] text-[#475569] mt-0.5 leading-relaxed">{badge.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Galeria de Cartazes Salvos */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              Meus Cartazes Salvos ({savedPosters.length})
            </h2>
            <p className="text-xs text-[#64748B]">
              Seu portfólio de exemplos para mostrar com orgulho pra família e igreja.
            </p>
          </div>
        </div>

        {savedPosters.length === 0 ? (
          <div className="studio-card rounded-2xl p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
              <Palette className="w-6 h-6" />
            </div>
            <div className="space-y-1 max-w-sm mx-auto">
              <h3 className="font-display text-sm font-bold text-[#0F172A]">
                Sua galeria está esperando o 1º cartaz!
              </h3>
              <p className="text-xs text-[#64748B]">
                Monte um cartaz na oficina e clique em &ldquo;Salvar Arte&rdquo; para guardar seus
                exemplos aqui.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onSoundTap();
                onGoToWorkshop();
              }}
              className="spring-btn px-4 h-10 rounded-xl bg-[#2563EB] text-white text-xs font-semibold whitespace-nowrap"
            >
              Ir para a Oficina
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedPosters.map((poster) => {
              const tpl = getTemplateById(poster.draft.templateId);
              return (
                <article
                  key={poster.id}
                  className="studio-card rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="aspect-[4/5] w-full bg-[#F1F5F9] overflow-hidden flex items-center justify-center"
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${tpl.fallbackGradient[0]}, ${tpl.fallbackGradient[1]})`,
                      }}
                    >
                      {poster.thumbnail ? (
                        <img
                          src={poster.thumbnail}
                          alt={poster.draft.eventTitle}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs font-bold text-white px-4 text-center">
                          {poster.draft.eventTitle}
                        </span>
                      )}
                    </div>
                    <div className="p-3.5 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#64748B]">
                        <span>{tpl.label}</span>
                        <span aria-hidden="true">·</span>
                        <span>{poster.savedAt}</span>
                      </div>
                      <h3 className="font-display text-sm font-bold text-[#0F172A] truncate">
                        {poster.draft.eventTitle || 'Cartaz sem título'}
                      </h3>
                      <p className="text-xs text-[#475569] truncate">
                        {poster.draft.personName || 'Sem nome'}
                      </p>
                    </div>
                  </div>

                  <div className="px-3.5 pb-3.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSoundTap();
                        onLoadPoster(poster.draft);
                      }}
                      className="spring-btn flex-1 h-9 rounded-lg bg-[#0F172A] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>Editar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDownloadSaved(poster)}
                      aria-label="Baixar cartaz"
                      className="spring-btn w-9 h-9 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0"
                    >
                      <Download className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSoundTap();
                        onDeletePoster(poster.id);
                      }}
                      aria-label="Apagar cartaz salvo"
                      className="spring-btn w-9 h-9 rounded-lg bg-white border border-[#E2E8F0] text-[#64748B] hover:text-rose-600 flex items-center justify-center shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
