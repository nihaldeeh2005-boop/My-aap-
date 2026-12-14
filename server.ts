import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const TEXT_MODEL = 'gemini-4-hydrogen';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const ALLOWED_CREATOR_TOOLS = new Set([
  'captions',
  'hashtags',
  'scripts',
  'youtube_titles',
]);

const ALLOWED_TONES = new Set([
  'engaging',
  'professional',
  'casual',
  'inspiring',
]);

function getConfiguredApiKey(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return raw;
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getLanguageInstruction(outputLanguage: string): string {
  switch (outputLanguage) {
    case 'hi':
      return 'Respond clearly in natural, modern Hindi (Devanagari script). Keep technical creator terms easy to read.';
    case 'hinglish':
      return 'Respond in natural conversational Hinglish (Hindi written in Latin script with everyday English creator terms).';
    default:
      return 'Respond clearly in refined, concise English.';
  }
}

function classifyGeminiError(err: unknown): { status: number; code: string; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403') || lower.includes('401')) {
    return {
      status: 503,
      code: 'API_KEY_INVALID',
      message: 'The server-side AI API key could not be authenticated. Please check the server environment configuration.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      code: 'QUOTA_EXCEEDED',
      message: 'AI API rate limit or quota has been reached. Please try again shortly.',
    };
  }
  return {
    status: 502,
    code: 'UPSTREAM_ERROR',
    message: 'Unable to complete the AI request right now. Please try again in a moment.',
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '8mb' }));

  // Health & backend capability status (never leaks secret values)
  app.get('/api/status', (_req: Request, res: Response) => {
    const textAiReady = Boolean(getConfiguredApiKey());
    res.json({
      service: 'CREATOR HUB AI',
      textAiReady,
      photoAnalysisReady: textAiReady,
      creatorToolsReady: textAiReady,
      imageAiReady: false,
      videoAiReady: false,
    });
  });

  // Server-side AI Chat endpoint
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'API_NOT_CONFIGURED',
        message: 'Server-side AI API integration is not configured yet.',
      });
      return;
    }

    const body = req.body as {
      messages?: unknown;
      outputLanguage?: unknown;
    };

    if (!Array.isArray(body?.messages) || body.messages.length === 0 || body.messages.length > 30) {
      res.status(400).json({
        code: 'INVALID_INPUT',
        message: 'Provide between 1 and 30 valid chat messages.',
      });
      return;
    }

    type GeminiPart =
      | { text: string }
      | { inlineData: { mimeType: string; data: string } };

    const sanitizedMessages: { role: 'user' | 'model'; parts: GeminiPart[] }[] = [];
    let attachedImageCount = 0;

    for (const item of body.messages) {
      if (!item || typeof item !== 'object' || !('role' in item)) {
        res.status(400).json({ code: 'INVALID_INPUT', message: 'Malformed message item.' });
        return;
      }
      const msg = item as {
        role?: unknown;
        text?: unknown;
        image?: { data?: unknown; mimeType?: unknown } | null;
        fileText?: { name?: unknown; content?: unknown } | null;
      };

      if (msg.role !== 'user' && msg.role !== 'model') {
        res.status(400).json({ code: 'INVALID_INPUT', message: 'Invalid message role.' });
        return;
      }

      const trimmedText = typeof msg.text === 'string' ? msg.text.trim() : '';
      if (trimmedText.length > 4000) {
        res.status(400).json({
          code: 'INVALID_INPUT',
          message: 'Message text must be 4000 characters or fewer.',
        });
        return;
      }

      const parts: GeminiPart[] = [];

      if (msg.image && typeof msg.image === 'object') {
        if (
          typeof msg.image.mimeType !== 'string' ||
          !ALLOWED_IMAGE_MIME_TYPES.has(msg.image.mimeType) ||
          typeof msg.image.data !== 'string'
        ) {
          res.status(400).json({
            code: 'INVALID_IMAGE',
            message: 'Attached image must be a valid JPG, PNG, or WebP file.',
          });
          return;
        }
        attachedImageCount += 1;
        if (attachedImageCount > 4) {
          res.status(400).json({
            code: 'TOO_MANY_IMAGES',
            message: 'A conversation request can include up to 4 images at once.',
          });
          return;
        }
        const cleanBase64 = msg.image.data.replace(/^data:[^;]+;base64,/, '').trim();
        if (!cleanBase64 || cleanBase64.length > 6_500_000) {
          res.status(400).json({
            code: 'IMAGE_TOO_LARGE',
            message: 'Attached image exceeds the 5 MB upload limit.',
          });
          return;
        }
        parts.push({
          inlineData: {
            mimeType: msg.image.mimeType,
            data: cleanBase64,
          },
        });
      }

      if (msg.fileText && typeof msg.fileText === 'object') {
        const fileName =
          typeof msg.fileText.name === 'string'
            ? msg.fileText.name.trim().slice(0, 120)
            : 'attachment.txt';
        const fileContent =
          typeof msg.fileText.content === 'string'
            ? msg.fileText.content.trim().slice(0, 12000)
            : '';
        if (fileContent) {
          parts.push({
            text: `[Attached file: ${fileName}]\n${fileContent}`,
          });
        }
      }

      if (trimmedText) {
        parts.push({ text: trimmedText });
      } else if (parts.length > 0 && msg.role === 'user') {
        parts.push({
          text:
            body.outputLanguage === 'en'
              ? 'Please inspect and help me with this attachment.'
              : 'कृपया इस अटैचमेंट को देखें और विस्तार से मदद करें।',
        });
      }

      if (parts.length === 0) {
        res.status(400).json({
          code: 'INVALID_INPUT',
          message: 'Each message must contain text or a valid attachment.',
        });
        return;
      }

      sanitizedMessages.push({ role: msg.role, parts });
    }

    const outputLanguage =
      body.outputLanguage === 'en' || body.outputLanguage === 'hinglish'
        ? body.outputLanguage
        : 'hi';

    try {
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: sanitizedMessages,
        config: {
          systemInstruction:
            `You are CREATOR HUB AI, a refined, helpful AI assistant founded by Nihal for digital creators, filmmakers, writers, and everyday thinkers. ` +
            `${getLanguageInstruction(outputLanguage)} ` +
            `When the user uploads an image or text file, analyze it thoughtfully and directly. ` +
            `Be clear, practical, structured, and concise. Never fabricate live data or pretend you can generate images/videos directly inside chat.`,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({
          code: 'EMPTY_RESPONSE',
          message: 'The AI service returned an empty response.',
        });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const mapped = classifyGeminiError(err);
      res.status(mapped.status).json({ code: mapped.code, message: mapped.message });
    }
  });

  // Server-side Photo Analysis endpoint
  app.post('/api/ai/analyze-photo', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'API_NOT_CONFIGURED',
        message: 'Server-side AI API integration is not configured yet.',
      });
      return;
    }

    const body = req.body as {
      imageBase64?: unknown;
      mimeType?: unknown;
      prompt?: unknown;
      outputLanguage?: unknown;
    };

    if (
      typeof body?.imageBase64 !== 'string' ||
      typeof body?.mimeType !== 'string' ||
      !ALLOWED_IMAGE_MIME_TYPES.has(body.mimeType)
    ) {
      res.status(400).json({
        code: 'INVALID_IMAGE',
        message: 'Upload a valid JPG, PNG, or WebP image.',
      });
      return;
    }

    const base64Clean = body.imageBase64.replace(/^data:[^;]+;base64,/, '').trim();
    if (!base64Clean || base64Clean.length > 7_500_000) {
      res.status(400).json({
        code: 'IMAGE_TOO_LARGE',
        message: 'Image must be under 5 MB.',
      });
      return;
    }

    const promptText =
      typeof body.prompt === 'string' && body.prompt.trim().length > 0
        ? body.prompt.trim().slice(0, 1000)
        : 'Analyze this photo for composition, lighting, mood, and practical creator tips.';

    const outputLanguage =
      body.outputLanguage === 'en' || body.outputLanguage === 'hinglish'
        ? body.outputLanguage
        : 'hi';

    try {
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: body.mimeType,
                data: base64Clean,
              },
            },
            {
              text: promptText,
            },
          ],
        },
        config: {
          systemInstruction:
            `You are CREATOR HUB AI's visual photo analyst. Examine the uploaded image honestly and accurately. ` +
            `${getLanguageInstruction(outputLanguage)} ` +
            `Organize your response with concise, practical sections: Visual Summary, Lighting & Composition, and Actionable Creator Suggestions.`,
        },
      });

      const analysis = response.text?.trim();
      if (!analysis) {
        res.status(502).json({
          code: 'EMPTY_RESPONSE',
          message: 'No analysis was returned for this photo.',
        });
        return;
      }

      res.json({ analysis });
    } catch (err) {
      const mapped = classifyGeminiError(err);
      res.status(mapped.status).json({ code: mapped.code, message: mapped.message });
    }
  });

  // Server-side Creator Tools endpoint (Captions, Hashtags, Scripts, YouTube Titles)
  app.post('/api/ai/creator-tool', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'API_NOT_CONFIGURED',
        message: 'Server-side AI API integration is not configured yet.',
      });
      return;
    }

    const body = req.body as {
      tool?: unknown;
      topic?: unknown;
      tone?: unknown;
      platform?: unknown;
      outputLanguage?: unknown;
    };

    if (typeof body?.tool !== 'string' || !ALLOWED_CREATOR_TOOLS.has(body.tool)) {
      res.status(400).json({ code: 'INVALID_TOOL', message: 'Unsupported creator tool selected.' });
      return;
    }

    if (typeof body?.topic !== 'string' || body.topic.trim().length < 2 || body.topic.trim().length > 1000) {
      res.status(400).json({
        code: 'INVALID_TOPIC',
        message: 'Enter a topic between 2 and 1000 characters.',
      });
      return;
    }

    const tone = typeof body.tone === 'string' && ALLOWED_TONES.has(body.tone) ? body.tone : 'engaging';
    const platform =
      typeof body.platform === 'string' && body.platform.trim().length > 0
        ? body.platform.trim().slice(0, 60)
        : 'Instagram & YouTube';
    const outputLanguage =
      body.outputLanguage === 'en' || body.outputLanguage === 'hinglish'
        ? body.outputLanguage
        : 'hi';

    const toolDirectives: Record<string, string> = {
      captions:
        'Generate 4 distinct, ready-to-post social media captions with strong hooks and subtle calls to action.',
      hashtags:
        'Generate 3 curated hashtag groups (Broad Reach, Niche Community, High-Intent Discovery), each with 8 to 10 relevant hashtags.',
      scripts:
        'Generate 2 structured short-form video scripts (30-45 seconds each) with Hook, Main Value, and Closing CTA sections.',
      youtube_titles:
        'Generate 6 high-clarity, curiosity-driven YouTube video titles with a brief note explaining why each title works.',
    };

    try {
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `Topic: ${body.topic.trim()}\nPlatform: ${platform}\nTone: ${tone}\nTask: ${toolDirectives[body.tool]}`,
        config: {
          systemInstruction:
            `You are CREATOR HUB AI's studio strategist. ${getLanguageInstruction(outputLanguage)} ` +
            `Avoid cliché fluff and deliver sharp, creator-ready copy.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING, description: 'Short label for this option' },
                    content: { type: Type.STRING, description: 'Ready-to-use generated creator copy' },
                    note: { type: Type.STRING, description: 'Optional brief strategic tip' },
                  },
                  required: ['label', 'content'],
                },
              },
            },
            required: ['items'],
          },
        },
      });

      const rawJson = response.text?.trim() ?? '';
      let parsed: { items?: { label: string; content: string; note?: string }[] } = {};
      try {
        parsed = JSON.parse(rawJson);
      } catch {
        res.status(502).json({
          code: 'PARSE_ERROR',
          message: 'Received an unexpected format from the AI service. Please retry.',
        });
        return;
      }

      if (!Array.isArray(parsed.items) || parsed.items.length === 0) {
        res.status(502).json({
          code: 'EMPTY_RESPONSE',
          message: 'No creator results were generated. Please refine your topic and retry.',
        });
        return;
      }

      res.json({ items: parsed.items });
    } catch (err) {
      const mapped = classifyGeminiError(err);
      res.status(mapped.status).json({ code: mapped.code, message: mapped.message });
    }
  });

  // Honest AI Image endpoint — never fabricates images or fake progress
  app.post('/api/ai/image', (_req: Request, res: Response) => {
    res.status(501).json({
      code: 'IMAGE_BACKEND_REQUIRED',
      message:
        'AI Image generation requires connecting a billing-enabled server-side image generation API provider.',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CREATOR HUB AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
