export const MIGUEL_COACH_AVATAR = '/assets/miguel/miguel_coach_mascot_1798249940832.jpg';

export type MiguelTab = 'oficina' | 'parceiro' | 'guia' | 'artes';

export type PosterAlignment = 'center' | 'left';
export type PhotoFrameStyle = 'cutout' | 'circle' | 'rounded';
export type PaletteId = 'padrao' | 'dourado' | 'azul_vivo' | 'claro_nitido';

export interface PosterTemplate {
  id: string;
  label: string;
  category: string;
  tip: string;
  bgImage: string;
  fallbackGradient: [string, string];
  isLightBg: boolean;
  defaultTitleColor: string;
  defaultAccentColor: string;
  sample: {
    eventTitle: string;
    personName: string;
    subtitle: string;
    dateText: string;
    timeText: string;
    locationText: string;
    phoneText: string;
  };
}

export interface LetterChecklist {
  personName: boolean;
  eventTitle: boolean;
  dateText: boolean;
  timeText: boolean;
  locationText: boolean;
  phoneText: boolean;
}

export interface PosterDraft {
  templateId: string;
  eventTitle: string;
  personName: string;
  subtitle: string;
  dateText: string;
  timeText: string;
  locationText: string;
  phoneText: string;
  personPhoto: string;
  photoFrame: PhotoFrameStyle;
  titleSize: number;
  paletteId: PaletteId;
  alignment: PosterAlignment;
  watermarkOn: boolean;
  priceTier: 15 | 20 | 30;
  checkedLetters: LetterChecklist;
}

export interface SavedPoster {
  id: string;
  savedAt: string;
  thumbnail: string;
  draft: PosterDraft;
}

export interface CoachMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  celebration?: string;
  suggestedMission?: number;
  quickReplies?: string[];
}

export interface MiguelProgress {
  freePracticeCount: number;
  copiedMusePrompt: boolean;
  copiedSalesMessage: boolean;
  savedCount: number;
  talkedToCoach: boolean;
  completedGuideSteps: number[];
}

export const POSTER_TEMPLATES: PosterTemplate[] = [
  {
    id: 'culto',
    label: 'Culto & Igreja',
    category: 'Igreja',
    tip: 'Modelo de culto com luz dourada e leitura super clara!',
    bgImage: '/assets/miguel/poster_bg_culto_1798249941013.jpg',
    fallbackGradient: ['#0F172A', '#1E3A8A'],
    isLightBg: false,
    defaultTitleColor: '#FFFFFF',
    defaultAccentColor: '#FBBF24',
    sample: {
      eventTitle: 'CULTO DA FAMÍLIA',
      personName: 'Pr. Daniel Silva',
      subtitle: 'Venha celebrar com a gente',
      dateText: 'Domingo, 28 de Dez',
      timeText: '19h00',
      locationText: 'Igreja Vida Nova · Centro',
      phoneText: '(51) 99999-0000',
    },
  },
  {
    id: 'futebol',
    label: 'Futebol & Torneio',
    category: 'Esporte',
    tip: 'Estilo estádio iluminado para campeonato ou escolinha!',
    bgImage: '/assets/miguel/poster_bg_futebol_1798249941056.jpg',
    fallbackGradient: ['#0B1F3A', '#065F46'],
    isLightBg: false,
    defaultTitleColor: '#FFFFFF',
    defaultAccentColor: '#34D399',
    sample: {
      eventTitle: 'COPA AMIGOS SUB-11',
      personName: 'Time Estrela Azul',
      subtitle: 'Grande final no campinho',
      dateText: 'Sábado, 04 de Jan',
      timeText: '09h30',
      locationText: 'Quadra do Bairro',
      phoneText: '(51) 99999-0000',
    },
  },
  {
    id: 'aniversario',
    label: 'Aniversário & Festa',
    category: 'Festa',
    tip: 'Fundo alegre de festa com texto escuro de alto contraste!',
    bgImage: '/assets/miguel/poster_bg_aniversario_1798249941992.jpg',
    fallbackGradient: ['#FFF7ED', '#E0F2FE'],
    isLightBg: true,
    defaultTitleColor: '#0F172A',
    defaultAccentColor: '#2563EB',
    sample: {
      eventTitle: 'FESTA DO PEDRO',
      personName: 'Pedro · 10 Anos',
      subtitle: 'Vai ter bolo, games e futebol',
      dateText: 'Sábado, 12 de Jan',
      timeText: '15h00',
      locationText: 'Salão da Família',
      phoneText: '(51) 99999-0000',
    },
  },
  {
    id: 'natal',
    label: 'Natal Especial',
    category: 'Natal',
    tip: 'Clima natalino brilhante — Natal é modelo de Natal!',
    bgImage: '/assets/miguel/poster_bg_natal_1798249943446.jpg',
    fallbackGradient: ['#7F1D1D', '#064E3B'],
    isLightBg: false,
    defaultTitleColor: '#FFFFFF',
    defaultAccentColor: '#FDE047',
    sample: {
      eventTitle: 'CANTATA DE NATAL',
      personName: 'Coral Infantil Esperança',
      subtitle: 'Uma noite especial de alegria',
      dateText: 'Quarta, 24 de Dez',
      timeText: '20h00',
      locationText: 'Auditório Central',
      phoneText: '(51) 99999-0000',
    },
  },
  {
    id: 'agenda',
    label: 'Agenda de Eventos',
    category: 'Agenda',
    tip: 'Visual organizado de agenda para mostrar datas e horários!',
    bgImage: '',
    fallbackGradient: ['#0F172A', '#1D4ED8'],
    isLightBg: false,
    defaultTitleColor: '#FFFFFF',
    defaultAccentColor: '#38BDF8',
    sample: {
      eventTitle: 'AGENDA DA SEMANA',
      personName: 'Cantor Lucas Moura',
      subtitle: 'Confira os dias e participe',
      dateText: '10 a 15 de Jan',
      timeText: '19h30',
      locationText: 'Região Metropolitana',
      phoneText: '(51) 99999-0000',
    },
  },
  {
    id: 'loja',
    label: 'Loja & Novidade',
    category: 'Loja',
    tip: 'Destaque limpo para pequenos negócios da família!',
    bgImage: '',
    fallbackGradient: ['#1E293B', '#0F766E'],
    isLightBg: false,
    defaultTitleColor: '#FFFFFF',
    defaultAccentColor: '#FBBF24',
    sample: {
      eventTitle: 'FEIRÃO DE VERÃO',
      personName: 'Bazar da Tia Ana',
      subtitle: 'Peças novas e preços amigos',
      dateText: 'Sexta e Sábado',
      timeText: '09h às 18h',
      locationText: 'Rua das Flores, 45',
      phoneText: '(51) 99999-0000',
    },
  },
];

export const PALETTE_OPTIONS: Array<{
  id: PaletteId;
  label: string;
  desc: string;
  titleColor: string;
  accentColor: string;
  cardBg: string;
  cardText: string;
}> = [
  {
    id: 'padrao',
    label: 'Cores do Modelo',
    desc: 'Combinação pronta do tema escolhido',
    titleColor: '',
    accentColor: '',
    cardBg: 'rgba(15, 23, 42, 0.82)',
    cardText: '#FFFFFF',
  },
  {
    id: 'dourado',
    label: 'Branco + Dourado',
    desc: 'Destaque forte em fundos escuros',
    titleColor: '#FFFFFF',
    accentColor: '#FBBF24',
    cardBg: 'rgba(15, 23, 42, 0.86)',
    cardText: '#FFFFFF',
  },
  {
    id: 'azul_vivo',
    label: 'Branco + Azul Vivo',
    desc: 'Visual moderno e esportivo',
    titleColor: '#FFFFFF',
    accentColor: '#38BDF8',
    cardBg: 'rgba(15, 23, 42, 0.86)',
    cardText: '#FFFFFF',
  },
  {
    id: 'claro_nitido',
    label: 'Escuro no Claro',
    desc: 'Ideal para fundos clarinhos de festa',
    titleColor: '#0F172A',
    accentColor: '#2563EB',
    cardBg: 'rgba(255, 255, 255, 0.92)',
    cardText: '#0F172A',
  },
];

export function createDraftFromTemplate(templateId: string): PosterDraft {
  const tpl = POSTER_TEMPLATES.find((t) => t.id === templateId) ?? POSTER_TEMPLATES[0];
  return {
    templateId: tpl.id,
    eventTitle: tpl.sample.eventTitle,
    personName: tpl.sample.personName,
    subtitle: tpl.sample.subtitle,
    dateText: tpl.sample.dateText,
    timeText: tpl.sample.timeText,
    locationText: tpl.sample.locationText,
    phoneText: tpl.sample.phoneText,
    personPhoto: '',
    photoFrame: 'circle',
    titleSize: 38,
    paletteId: tpl.isLightBg ? 'claro_nitido' : 'padrao',
    alignment: 'center',
    watermarkOn: true,
    priceTier: 15,
    checkedLetters: {
      personName: false,
      eventTitle: false,
      dateText: false,
      timeText: false,
      locationText: false,
      phoneText: false,
    },
  };
}

export function getTemplateById(id: string): PosterTemplate {
  return POSTER_TEMPLATES.find((t) => t.id === id) ?? POSTER_TEMPLATES[0];
}

export function resolvePosterColors(draft: PosterDraft, template: PosterTemplate) {
  const pal = PALETTE_OPTIONS.find((p) => p.id === draft.paletteId) ?? PALETTE_OPTIONS[0];
  if (draft.paletteId === 'padrao') {
    return {
      titleColor: template.defaultTitleColor,
      accentColor: template.defaultAccentColor,
      cardBg: template.isLightBg ? 'rgba(255, 255, 255, 0.92)' : 'rgba(15, 23, 42, 0.82)',
      cardText: template.isLightBg ? '#0F172A' : '#FFFFFF',
    };
  }
  return {
    titleColor: pal.titleColor || template.defaultTitleColor,
    accentColor: pal.accentColor || template.defaultAccentColor,
    cardBg: pal.cardBg,
    cardText: pal.cardText,
  };
}

export function evaluateDesignSecrets(draft: PosterDraft, template: PosterTemplate) {
  const titleReadable = draft.titleSize >= 32 && draft.eventTitle.trim().length >= 3;
  const goodContrast = template.isLightBg
    ? draft.paletteId === 'claro_nitido' || draft.paletteId === 'padrao'
    : draft.paletteId !== 'claro_nitido';
  const cleanLayout =
    draft.dateText.trim().length > 0 &&
    draft.timeText.trim().length > 0 &&
    draft.locationText.trim().length > 0;
  const allLettersChecked = Object.values(draft.checkedLetters).every(Boolean);

  return {
    titleReadable,
    goodContrast,
    cleanLayout,
    allLettersChecked,
    score: [titleReadable, goodContrast, cleanLayout].filter(Boolean).length,
  };
}

export function buildMusePrompt(draft: PosterDraft): string {
  const nome = draft.personName.trim() || '[NOME]';
  const evento = draft.eventTitle.trim() || '[EVENTO]';
  const data = draft.dateText.trim() || '[DATA]';
  const hora = draft.timeText.trim() || '[HORA]';
  const lugar = draft.locationText.trim() || '[LUGAR]';
  const telefone = draft.phoneText.trim() || '[TELEFONE]';

  return `Clone este cartaz, sem gerar do zero. Mantenha o mesmo fundo, as mesmas cores, a mesma fonte, o mesmo tamanho e a mesma posição de tudo. Troque só a pessoa pela foto recortada que eu mandei, com o rosto e o cabelo iguais à foto. Troque os textos por estes: nome ${nome}, evento ${evento}, data ${data}, hora ${hora}, lugar ${lugar}, telefone ${telefone}. Não mude mais nada. No final, confira cada letra e cada número antes de me entregar.`;
}

export function buildSalesMessage(price: 15 | 20 | 30): string {
  return `Oi, tudo bem? Eu faço cartaz pra culto, agenda e eventos, com foto e dados, pronto pra postar no Instagram e no WhatsApp. Custa R$ ${price} e entrego hoje. Quer que eu faça um de exemplo pra você ver?`;
}

export function buildPreviewDeliveryMessage(eventTitle: string): string {
  const ev = eventTitle.trim() || 'seu evento';
  return `Oi! Terminei a prévia do cartaz de "${ev}" com marca d'água para você conferir todas as letras, data, horário, lugar e telefone. Se estiver tudo certinho, chamo meu responsável para combinar o Pix e já te mando a versão final limpinha!`;
}

export const TIO_LUCIANO_STEPS = [
  {
    num: 1,
    title: 'Escolha o modelo certo',
    desc: 'Pegue um modelo parecido com o evento: Natal é modelo de Natal, culto é modelo de culto, agenda é modelo de agenda.',
  },
  {
    num: 2,
    title: 'Peça os 6 dados pro cliente',
    desc: 'Foto da pessoa, nome, data, hora, lugar e telefone — tudo anotado direitinho.',
  },
  {
    num: 3,
    title: 'Recorte a foto da pessoa',
    desc: 'Tire o fundo da foto. O rosto e o cabelo têm que ficar iguaizinhos à foto original.',
  },
  {
    num: 4,
    title: 'Mande pro Muse com o Prompt',
    desc: 'Envie o modelo pronto + a foto recortada + os dados novos + o prompt pronto de clonar.',
  },
  {
    num: 5,
    title: 'Confira letra por letra',
    desc: 'Cheque nome, data, hora, lugar e telefone. Um único número errado estraga o cartaz!',
  },
  {
    num: 6,
    title: 'Prévia primeiro, final após Pix',
    desc: 'Mostre a prévia protegida para aprovar. Só entregue o arquivo final depois do Pix confirmado pelo responsável.',
  },
];

export const INITIAL_PROGRESS: MiguelProgress = {
  freePracticeCount: 0,
  copiedMusePrompt: false,
  copiedSalesMessage: false,
  savedCount: 0,
  talkedToCoach: false,
  completedGuideSteps: [],
};

export const INITIAL_COACH_MESSAGES: CoachMessage[] = [
  {
    id: 'coach-welcome',
    role: 'assistant',
    text: 'E aí, Miguel! Que alegria te ver na nossa Oficina de Cartazes! Lembra do segredo do Tio Luciano? Um cartaz campeão tem só 3 coisas: FUNDO + PESSOA RECORTADA + LETRAS.\n\nVamos começar a Missão 1? Sobre o que vai ser o seu cartaz de hoje: culto, futebol, aniversário, Natal, agenda ou loja?',
    celebration: 'Oficina do Designer aberta!',
    suggestedMission: 1,
    quickReplies: [
      'Quero fazer cartaz de culto!',
      'Quero fazer cartaz de futebol!',
      'Me ensina os 3 segredos de designer',
    ],
  },
];
