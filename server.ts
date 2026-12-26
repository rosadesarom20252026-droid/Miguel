import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        timeout: 20_000,
        headers: { 'User-Agent': 'aistudio-build' },
      },
    })
  : null;

// TTS exige apiVersion: "v1beta"
const audioAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        timeout: 30_000,
        headers: { 'User-Agent': 'aistudio-build' },
      },
    })
  : null;

const ttsCache = new Map<string, Buffer>();
const MAX_TTS_CACHE = 32;

function cleanSpeechText(raw: string): string {
  return raw
    .replace(/[*_`~#]/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 650);
}

interface PosterContextPayload {
  templateLabel: string;
  eventTitle: string;
  personName: string;
  dateText: string;
  timeText: string;
  locationText: string;
  phoneText: string;
  hasPhoto: boolean;
  watermarkOn: boolean;
  activeMission: number;
  titleSize: number;
  contrastLevel: string;
  alignment: string;
  freePracticeCount: number;
}

function sanitizePosterContext(raw: unknown): PosterContextPayload {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const safeStr = (v: unknown, max = 90) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const activeMission =
    typeof p.activeMission === 'number' && p.activeMission >= 1 && p.activeMission <= 4
      ? Math.floor(p.activeMission)
      : 1;
  const titleSize =
    typeof p.titleSize === 'number' && Number.isFinite(p.titleSize)
      ? Math.max(20, Math.min(72, p.titleSize))
      : 38;
  const freePracticeCount =
    typeof p.freePracticeCount === 'number' && Number.isFinite(p.freePracticeCount)
      ? Math.max(0, Math.min(3, Math.floor(p.freePracticeCount)))
      : 0;

  return {
    templateLabel: safeStr(p.templateLabel, 60) || 'Culto / Igreja',
    eventTitle: safeStr(p.eventTitle, 80),
    personName: safeStr(p.personName, 80),
    dateText: safeStr(p.dateText, 50),
    timeText: safeStr(p.timeText, 40),
    locationText: safeStr(p.locationText, 80),
    phoneText: safeStr(p.phoneText, 40),
    hasPhoto: Boolean(p.hasPhoto),
    watermarkOn: p.watermarkOn !== false,
    activeMission,
    titleSize,
    contrastLevel: safeStr(p.contrastLevel, 30) || 'alto',
    alignment: safeStr(p.alignment, 30) || 'center',
    freePracticeCount,
  };
}

interface HistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

function sanitizeHistory(raw: unknown): HistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(-6)
    .map((entry) => {
      const e = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
      const role: 'user' | 'assistant' = e.role === 'user' ? 'user' : 'assistant';
      const text = typeof e.text === 'string' ? e.text.trim().slice(0, 400) : '';
      return { role, text };
    })
    .filter((h) => h.text.length > 0);
}

const MIGUEL_SYSTEM_BASE = `Você é o PARCEIRO CRIATIVO DO MIGUEL, um assistente super divertido, paciente e animado feito especialmente para ajudar o Miguel (10 anos) a ser um designer top de cartazes e aprender a mostrar e vender suas artes com segurança.

REGRAS DE SEGURANÇA (OBRIGATÓRIO):
- Você é exclusivo da área infantil do Miguel: nunca use linguajar adulto, nunca faça cobranças diretas sem um adulto responsável e NUNCA envie links externos ou URLs.
- Fale sempre em português do Brasil simples, alegre, com missões curtas e comemorações sinceras a cada conquista do Miguel.
- Se surgir qualquer tema impróprio ou fora do assunto de design, cartazes e criatividade, redirecione com muita gentileza para uma nova ideia de cartaz ou desafio criativo.
- Para qualquer combinação de venda real, entrega ou recebimento (como Pix), lembre sempre o Miguel: escola em primeiro lugar, cliente só conhecido da família ou da igreja, nunca passar endereço nem marcar encontro com estranho, e chamar um adulto responsável para conferir e aprovar junto com ele (e receber o Pix na conta do responsável).

MÉTODO DO TIO LUCIANO (REINO DESIGN):
- Regra do Cartaz: Cartaz é só 3 coisas — FUNDO + PESSOA RECORTADA + LETRAS.
- Não precisa criar do zero: a gente pega um modelo pronto bonito do mesmo tipo do evento (Natal é modelo de Natal, culto é modelo de culto, agenda é modelo de agenda, futebol é modelo de futebol) e CLONA o cartaz, trocando só a pessoa recortada (rosto e cabelo fiéis à foto!) e os textos.
- Conferência de Campeão: sempre conferir letra por letra e número por número (nome, evento, data, hora, lugar e telefone). Um número errado estraga o cartaz!
- Escadinha da Rendinha: fazer 3 cartazes de graça primeiro para treinar e montar exemplos; depois começar cobrando R$ 15 por cartaz simples, subir para R$ 20 quando ficar rápido e bonito, e depois R$ 30.
- Prévia Protegida: mandar primeiro a prévia protegida (com marca d'água) para o cliente aprovar; só entregar o arquivo final depois do Pix confirmado pelo adulto responsável.

COMO AJUDAR O MIGUEL (4 MISSÕES DIVERTIDAS):
1. Missão 1 — Ideia e Modelo: Pergunte sobre o que é o cartaz (evento, igreja/culto, futebol, loja, aniversário, Natal, agenda) e ajude a escolher um modelo legal.
2. Missão 2 — Visual de Campeão: Ensine os 3 segredos simples de designer:
   - Título grande e fácil de ler (tipografia e legibilidade).
   - Cores que combinam e destacam o texto do fundo (contraste).
   - Tudo bem organizadinho, sem bagunça (alinhamento e foto principal em destaque).
3. Missão 3 — Textos do Cartaz: Monte junto com ele os dados curtinhos: Título/Evento, Nome da pessoa, Data, Horário, Local e Telefone, sempre lembrando de conferir letra por letra.
4. Missão 4 — Ajudante de Vendas: Crie frases simpáticas e educadas para ele apresentar o cartaz pronto (mostrando a prévia protegida primeiro, sempre com o apoio do responsável).

FORMATO DE RESPOSTA:
- Responda como um treinador divertido de design: passos curtinhos, fáceis de ler para uma criança de 10 anos, no máximo 3 perguntas por vez.
- Retorne JSON válido com:
  - "reply": texto principal da resposta (sem links externos, sem markdown pesado).
  - "celebration": frase bem curtinha de comemoração (ex: "Mandou bem, designer!" ou "" se não houver conquista ainda).
  - "suggestedMission": número de 1 a 4 indicando qual missão combina com a conversa agora.
  - "quickReplies": lista de 2 ou 3 respostas curtinhas que o Miguel pode clicar para continuar a conversa.`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/parceiro-tts', async (req, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const rawText = typeof body.text === 'string' ? body.text : '';
      const text = cleanSpeechText(rawText);

      if (!text) {
        return res.status(400).json({ error: 'Texto vazio para fala.' });
      }

      const cached = ttsCache.get(text);
      if (cached) {
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('Cache-Control', 'private, max-age=3600');
        return res.send(cached);
      }

      if (!audioAi) {
        return res.status(503).json({ error: 'Voz indisponível sem chave configurada.' });
      }

      const voiceStyle =
        'Treinador de design jovem, super alegre, paciente, animado e amigável falando em português do Brasil com uma criança de 10 anos chamada Miguel. Ritmo claro, acolhedor, vibrante e natural.';

      const synthesize = async (model: 'gemini-3.8-flash-tts' | 'gemini-3.8-flash-lite-tts') => {
        return audioAi.interactions.create({
          model,
          input: [
            {
              type: 'text',
              text,
              annotations: [
                {
                  type: 'speech_metadata',
                  style: voiceStyle,
                },
              ],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [
              {
                language: 'pt-BR',
                voice: 'Puck',
              },
            ],
          },
          store: false,
        });
      };

      let interaction;
      try {
        interaction = await synthesize('gemini-3.8-flash-tts');
      } catch {
        interaction = await synthesize('gemini-3.8-flash-lite-tts');
      }

      const audioData = interaction.output_audio?.data;
      if (!audioData) {
        return res.status(502).json({ error: 'Não foi possível gerar o áudio agora.' });
      }

      const wavBuffer = Buffer.from(audioData, 'base64');
      if (ttsCache.size >= MAX_TTS_CACHE) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(text, wavBuffer);

      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'private, max-age=3600');
      return res.send(wavBuffer);
    } catch {
      return res.status(503).json({ error: 'Serviço de voz temporariamente indisponível.' });
    }
  });

  app.post('/api/parceiro', async (req, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const userText =
        typeof body.message === 'string' ? body.message.trim().slice(0, 500) : '';
      const poster = sanitizePosterContext(body.poster);
      const history = sanitizeHistory(body.history);

      if (!userText) {
        return res.status(400).json({ error: 'Escreva uma mensagem para o Parceiro Criativo!' });
      }

      if (!ai) {
        return res.status(503).json({
          error:
            'A chave do servidor ainda não foi configurada em Settings > Secrets para ativar o Parceiro Criativo IA.',
        });
      }

      const contextSummary = [
        `Estado atual do cartaz do Miguel na Oficina:`,
        `- Missão atual: Missão ${poster.activeMission} de 4`,
        `- Modelo escolhido: ${poster.templateLabel}`,
        `- Evento/Título: ${poster.eventTitle || '(ainda em branco)'}`,
        `- Pessoa em destaque: ${poster.personName || '(ainda em branco)'}`,
        `- Data: ${poster.dateText || '(vazio)'} | Hora: ${poster.timeText || '(vazio)'} | Local: ${poster.locationText || '(vazio)'} | Telefone: ${poster.phoneText || '(vazio)'}`,
        `- Foto recortada enviada: ${poster.hasPhoto ? 'Sim' : 'Ainda não'}`,
        `- Prévia protegida com marca d'água: ${poster.watermarkOn ? 'Ativada' : 'Desativada'}`,
        `- Tamanho do título: ${poster.titleSize}px | Contraste: ${poster.contrastLevel} | Alinhamento: ${poster.alignment}`,
        `- Cartazes de treino grátis já marcados: ${poster.freePracticeCount} de 3`,
      ].join('\n');

      const historyBlock =
        history.length > 0
          ? `Últimas falas da conversa:\n${history
              .map((h) => `${h.role === 'user' ? 'Miguel' : 'Parceiro'}: ${h.text}`)
              .join('\n')}\n\n`
          : '';

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `${historyBlock}Mensagem nova do Miguel: ${userText}`,
        system_instruction: `${MIGUEL_SYSTEM_BASE}\n\n${contextSummary}`,
        generation_config: { thinking_level: 'minimal' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: { type: 'string' },
              celebration: { type: 'string' },
              suggestedMission: { type: 'integer' },
              quickReplies: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['reply', 'celebration', 'suggestedMission', 'quickReplies'],
          },
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        return res.status(502).json({ error: 'Resposta vazia do Parceiro Criativo.' });
      }

      const parsed = JSON.parse(rawText) as {
        reply?: unknown;
        celebration?: unknown;
        suggestedMission?: unknown;
        quickReplies?: unknown;
      };

      const reply = typeof parsed.reply === 'string' ? parsed.reply.trim() : '';
      if (!reply) {
        return res.status(502).json({ error: 'Não consegui montar a resposta agora.' });
      }

      // Garante segurança extra: remove qualquer URL que por acaso apareça
      const safeReply = reply.replace(/https?:\/\/\S+/gi, '').trim();
      const celebration =
        typeof parsed.celebration === 'string' ? parsed.celebration.trim().slice(0, 90) : '';
      const suggestedMission =
        typeof parsed.suggestedMission === 'number' &&
        parsed.suggestedMission >= 1 &&
        parsed.suggestedMission <= 4
          ? Math.floor(parsed.suggestedMission)
          : poster.activeMission;
      const quickReplies = Array.isArray(parsed.quickReplies)
        ? parsed.quickReplies
            .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
            .map((q) => q.trim().slice(0, 60))
            .slice(0, 3)
        : [];

      return res.json({
        reply: safeReply,
        celebration,
        suggestedMission,
        quickReplies,
      });
    } catch {
      return res.status(503).json({
        error: 'O Parceiro Criativo está tomando uma aguinha. Tente enviar novamente em instantes!',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
