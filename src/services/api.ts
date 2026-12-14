import type {
  ApiErrorResult,
  BackendStatus,
  CreatorToneId,
  CreatorToolId,
  CreatorToolResultItem,
} from '../types';

const SETUP_ERROR_CODES = new Set([
  'API_NOT_CONFIGURED',
  'API_KEY_INVALID',
  'IMAGE_BACKEND_REQUIRED',
  'BACKEND_UNREACHABLE',
]);

async function parseErrorResponse(res: Response): Promise<ApiErrorResult> {
  try {
    const data = (await res.json()) as { code?: string; message?: string };
    const code = data.code ?? `HTTP_${res.status}`;
    return {
      code,
      message: data.message ?? 'Unexpected server response.',
      isSetupRequired: SETUP_ERROR_CODES.has(code) || res.status === 503 || res.status === 501,
    };
  } catch {
    return {
      code: `HTTP_${res.status}`,
      message: 'Unable to communicate with the server API.',
      isSetupRequired: res.status === 503 || res.status === 501 || res.status === 404,
    };
  }
}

export async function fetchBackendStatus(): Promise<BackendStatus> {
  try {
    const res = await fetch('/api/status', { method: 'GET' });
    if (!res.ok) {
      return {
        loading: false,
        reachable: false,
        textAiReady: false,
        photoAnalysisReady: false,
        creatorToolsReady: false,
        imageAiReady: false,
        videoAiReady: false,
      };
    }
    const data = (await res.json()) as Partial<BackendStatus>;
    return {
      loading: false,
      reachable: true,
      textAiReady: Boolean(data.textAiReady),
      photoAnalysisReady: Boolean(data.photoAnalysisReady),
      creatorToolsReady: Boolean(data.creatorToolsReady),
      imageAiReady: Boolean(data.imageAiReady),
      videoAiReady: false,
    };
  } catch {
    return {
      loading: false,
      reachable: false,
      textAiReady: false,
      photoAnalysisReady: false,
      creatorToolsReady: false,
      imageAiReady: false,
      videoAiReady: false,
    };
  }
}

export interface ChatPayloadMessage {
  role: 'user' | 'model';
  text: string;
  image?: { data: string; mimeType: string };
  fileText?: { name: string; content: string };
}

export async function sendChatRequest(
  params: {
    messages: ChatPayloadMessage[];
    outputLanguage: 'hi' | 'en' | 'hinglish';
  },
  signal?: AbortSignal
): Promise<
  | { ok: true; reply: string }
  | { ok: false; aborted: true }
  | { ok: false; aborted?: false; error: ApiErrorResult }
> {
  try {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal,
    });
    if (!res.ok) {
      return { ok: false, error: await parseErrorResponse(res) };
    }
    const data = (await res.json()) as { reply?: string };
    if (!data.reply) {
      return {
        ok: false,
        error: {
          code: 'EMPTY_RESPONSE',
          message: 'Empty response received from server.',
          isSetupRequired: false,
        },
      };
    }
    return { ok: true, reply: data.reply };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { ok: false, aborted: true };
    }
    return {
      ok: false,
      error: {
        code: 'BACKEND_UNREACHABLE',
        message: 'Could not reach the server-side AI backend.',
        isSetupRequired: true,
      },
    };
  }
}

export async function sendPhotoAnalysisRequest(params: {
  imageBase64: string;
  mimeType: string;
  prompt: string;
  outputLanguage: 'hi' | 'en' | 'hinglish';
}): Promise<{ ok: true; analysis: string } | { ok: false; error: ApiErrorResult }> {
  try {
    const res = await fetch('/api/ai/analyze-photo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      return { ok: false, error: await parseErrorResponse(res) };
    }
    const data = (await res.json()) as { analysis?: string };
    if (!data.analysis) {
      return {
        ok: false,
        error: {
          code: 'EMPTY_RESPONSE',
          message: 'No analysis returned.',
          isSetupRequired: false,
        },
      };
    }
    return { ok: true, analysis: data.analysis };
  } catch {
    return {
      ok: false,
      error: {
        code: 'BACKEND_UNREACHABLE',
        message: 'Could not reach the server-side photo analysis backend.',
        isSetupRequired: true,
      },
    };
  }
}

export async function sendCreatorToolRequest(params: {
  tool: CreatorToolId;
  topic: string;
  tone: CreatorToneId;
  platform: string;
  outputLanguage: 'hi' | 'en' | 'hinglish';
}): Promise<
  { ok: true; items: CreatorToolResultItem[] } | { ok: false; error: ApiErrorResult }
> {
  try {
    const res = await fetch('/api/ai/creator-tool', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      return { ok: false, error: await parseErrorResponse(res) };
    }
    const data = (await res.json()) as { items?: CreatorToolResultItem[] };
    if (!Array.isArray(data.items) || data.items.length === 0) {
      return {
        ok: false,
        error: {
          code: 'EMPTY_RESPONSE',
          message: 'No options generated.',
          isSetupRequired: false,
        },
      };
    }
    return { ok: true, items: data.items };
  } catch {
    return {
      ok: false,
      error: {
        code: 'BACKEND_UNREACHABLE',
        message: 'Could not reach the server-side creator tools backend.',
        isSetupRequired: true,
      },
    };
  }
}

export async function requestImageGeneration(params: {
  prompt: string;
  aspectRatio: string;
  style: string;
}): Promise<{ ok: false; error: ApiErrorResult }> {
  try {
    const res = await fetch('/api/ai/image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return { ok: false, error: await parseErrorResponse(res) };
  } catch {
    return {
      ok: false,
      error: {
        code: 'IMAGE_BACKEND_REQUIRED',
        message: 'Server-side image generation backend is not connected.',
        isSetupRequired: true,
      },
    };
  }
}
