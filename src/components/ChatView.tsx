import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
  type FormEvent,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUp,
  BookmarkPlus,
  Check,
  Copy,
  FileText,
  History,
  ImagePlus,
  Paperclip,
  RotateCcw,
  Search,
  Square,
  SquarePen,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ApiErrorResult,
  BackendStatus,
  ChatAttachment,
  ChatMessage,
  ChatThread,
  DailyCreditsState,
  Language,
} from '../types';
import type { Translations } from '../i18n/translations';
import { sendChatRequest, type ChatPayloadMessage } from '../services/api';
import { StateNotice } from './StateNotice';

const STUDIO_EMBLEM = '/src/assets/images/founder_studio_emblem_1796730919885.jpg';
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_TEXT_EXT = /\.(txt|md|csv|json)$/i;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_TEXT_BYTES = 200 * 1024;

interface ChatViewProps {
  threads: ChatThread[];
  credits: DailyCreditsState;
  backendStatus: BackendStatus;
  language: Language;
  outputLanguage: 'hi' | 'en' | 'hinglish';
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  onUpsertThread: (thread: ChatThread) => void;
  onDeleteThread: (id: string) => void;
  onConsumeCredit: () => boolean;
  onSaveToProject: (title: string, content: string) => void;
  onOpenPremium: () => void;
  t: Translations;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatMessageTime(iso: string, language: Language): string {
  try {
    return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function formatThreadDate(iso: string, language: Language): string {
  try {
    const date = new Date(iso);
    const now = new Date();
    const sameDay =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();
    if (sameDay) {
      return formatMessageTime(iso, language);
    }
    return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
    }).format(date);
  } catch {
    return '';
  }
}

/**
 * Downscales large iPhone photos via offscreen canvas so uploads stay fast
 * and comfortably below server & localStorage limits.
 */
async function prepareImageAttachment(file: File): Promise<ChatAttachment> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === 'string'
        ? resolve(reader.result)
        : reject(new Error('Invalid file'));
    reader.onerror = () => reject(new Error('Read failed'));
    reader.readAsDataURL(file);
  });

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Decode failed'));
      el.src = rawDataUrl;
    });

    const maxEdge = 1280;
    const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, width, height);
      const outputMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      const compressed = canvas.toDataURL(outputMime, 0.82);
      return {
        type: 'image',
        name: file.name || 'photo.jpg',
        sizeLabel: formatBytes(file.size),
        mimeType: outputMime,
        data: compressed,
      };
    }
  } catch {
    // Fallback to original dataUrl when canvas compression is unavailable
  }

  return {
    type: 'image',
    name: file.name || 'photo.jpg',
    sizeLabel: formatBytes(file.size),
    mimeType: file.type,
    data: rawDataUrl,
  };
}

/**
 * Safe React inline formatting for AI responses (renders **bold** spans cleanly
 * without dangerouslySetInnerHTML).
 */
function renderFormattedLine(line: string, keyPrefix: string): ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((segment, idx) => {
    if (segment.startsWith('**') && segment.endsWith('**') && segment.length > 4) {
      return (
        <strong key={`${keyPrefix}_${idx}`} className="font-semibold text-white">
          {segment.slice(2, -2)}
        </strong>
      );
    }
    return <span key={`${keyPrefix}_${idx}`}>{segment}</span>;
  });
}

function FormattedMessageText({ text }: { text: string }) {
  const blocks = text.split(/\n\n+/);
  return (
    <div className="space-y-2.5 text-[15px] leading-[1.65] text-[#F4F4F6] break-words">
      {blocks.map((block, blockIdx) => {
        const lines = block.split('\n');
        const isBulletList = lines.every((l) => /^\s*[-*•]\s+/.test(l) || !l.trim());
        if (isBulletList && lines.some((l) => /^\s*[-*•]\s+/.test(l))) {
          return (
            <ul key={`b_${blockIdx}`} className="space-y-1.5 pl-4 list-disc marker:text-violet-400">
              {lines
                .filter((l) => l.trim())
                .map((l, li) => (
                  <li key={`li_${blockIdx}_${li}`}>
                    {renderFormattedLine(l.replace(/^\s*[-*•]\s+/, ''), `li_${blockIdx}_${li}`)}
                  </li>
                ))}
            </ul>
          );
        }
        return (
          <p key={`p_${blockIdx}`} className="whitespace-pre-wrap">
            {lines.map((line, lineIdx) => (
              <span key={`ln_${blockIdx}_${lineIdx}`}>
                {renderFormattedLine(line, `ln_${blockIdx}_${lineIdx}`)}
                {lineIdx < lines.length - 1 ? <br /> : null}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

function buildApiMessages(messages: ChatMessage[]): ChatPayloadMessage[] {
  // Include images only on the last 4 messages that contain images to respect payload cap
  const recent = messages.slice(-24);
  const imageIndices: number[] = [];
  recent.forEach((m, idx) => {
    if (m.attachment?.type === 'image') imageIndices.push(idx);
  });
  const allowedImageIndices = new Set(imageIndices.slice(-4));

  return recent.map((m, idx) => {
    const payload: ChatPayloadMessage = {
      role: m.role,
      text: m.text,
    };
    if (m.attachment?.type === 'image' && allowedImageIndices.has(idx)) {
      payload.image = {
        data: m.attachment.data,
        mimeType: m.attachment.mimeType,
      };
    } else if (m.attachment?.type === 'text') {
      payload.fileText = {
        name: m.attachment.name,
        content: m.attachment.data,
      };
    }
    return payload;
  });
}

export function ChatView({
  threads,
  credits,
  backendStatus,
  language,
  outputLanguage,
  pendingPrompt,
  onConsumePendingPrompt,
  onUpsertThread,
  onDeleteThread,
  onConsumeCredit,
  onSaveToProject,
  onOpenPremium,
  t,
}: ChatViewProps) {
  const [activeThreadId, setActiveThreadId] = useState<string | null>(
    threads[0]?.id ?? null
  );
  const [input, setInput] = useState('');
  const [attachment, setAttachment] = useState<ChatAttachment | null>(null);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const [sending, setSending] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [errorState, setErrorState] = useState<ApiErrorResult | null>(null);
  const [creditsBlocked, setCreditsBlocked] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyQuery, setHistoryQuery] = useState('');

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [lightboxImage, setLightboxImage] = useState<{ src: string; name: string } | null>(
    null
  );
  const [emblemFailed, setEmblemFailed] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const textFileInputRef = useRef<HTMLInputElement | null>(null);
  const attachMenuContainerRef = useRef<HTMLDivElement | null>(null);

  const activeThread = threads.find((th) => th.id === activeThreadId) ?? null;

  const filteredThreads = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter(
      (th) =>
        th.title.toLowerCase().includes(q) ||
        th.messages.some((m) => m.text.toLowerCase().includes(q))
    );
  }, [threads, historyQuery]);

  // Smooth auto-scroll when messages or typing state change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeThread?.messages.length, sending, errorState, stopped]);

  // Auto-grow composer textarea smoothly up to 140px
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [input]);

  // Close attachment popover when clicking outside
  useEffect(() => {
    if (!attachMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        attachMenuContainerRef.current &&
        !attachMenuContainerRef.current.contains(e.target as Node)
      ) {
        setAttachMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [attachMenuOpen]);

  // Abort any in-flight request on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const callBackendForThread = async (threadSnapshot: ChatThread) => {
    setErrorState(null);
    setCreditsBlocked(false);
    setStopped(false);

    if (credits.remaining <= 0) {
      setCreditsBlocked(true);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setSending(true);

    const result = await sendChatRequest(
      {
        messages: buildApiMessages(threadSnapshot.messages),
        outputLanguage,
      },
      controller.signal
    );

    if (abortRef.current === controller) {
      abortRef.current = null;
    }
    setSending(false);

    if (!result.ok) {
      if (result.aborted) {
        setStopped(true);
        return;
      }
      setErrorState(result.error);
      return;
    }

    onConsumeCredit();
    const assistantMessage: ChatMessage = {
      id: `msg_${Date.now()}_m`,
      role: 'model',
      text: result.reply,
      createdAt: new Date().toISOString(),
    };

    onUpsertThread({
      ...threadSnapshot,
      messages: [...threadSnapshot.messages, assistantMessage],
      updatedAt: assistantMessage.createdAt,
    });
  };

  const executeSend = async (
    rawText: string,
    attachedFile: ChatAttachment | null,
    forceNewThread = false
  ) => {
    const trimmed = rawText.trim();
    if ((!trimmed && !attachedFile) || sending) return;

    setErrorState(null);
    setCreditsBlocked(false);
    setStopped(false);
    setAttachmentError(null);
    setAttachMenuOpen(false);

    if (credits.remaining <= 0) {
      setCreditsBlocked(true);
      return;
    }

    const now = new Date().toISOString();
    const userMessage: ChatMessage = {
      id: `msg_${Date.now()}_u`,
      role: 'user',
      text: trimmed,
      attachment: attachedFile ?? undefined,
      createdAt: now,
    };

    const existingThread = forceNewThread ? null : activeThread;
    const threadId = existingThread?.id ?? `chat_${Date.now()}`;
    const baseTitle = trimmed || attachedFile?.name || t.chat.title;
    const updatedMessages = [...(existingThread?.messages ?? []), userMessage];
    const nextThread: ChatThread = {
      id: threadId,
      title:
        existingThread?.title ??
        (baseTitle.length > 46 ? `${baseTitle.slice(0, 46)}…` : baseTitle),
      messages: updatedMessages,
      updatedAt: now,
    };

    setActiveThreadId(threadId);
    onUpsertThread(nextThread);
    setInput('');
    setAttachment(null);

    await callBackendForThread(nextThread);
  };

  // Handle retry of the exact last failed/stopped turn without duplicating the user's bubble
  const handleRetryLastTurn = async () => {
    if (!activeThread || sending) return;
    const messages = activeThread.messages;
    if (messages.length === 0) return;

    // If the last message is an assistant reply (Regenerate), trim it and re-request
    const trimmedMessages =
      messages[messages.length - 1].role === 'model'
        ? messages.slice(0, -1)
        : messages;

    if (trimmedMessages.length === 0) return;

    const retryThread: ChatThread = {
      ...activeThread,
      messages: trimmedMessages,
      updatedAt: new Date().toISOString(),
    };
    onUpsertThread(retryThread);
    await callBackendForThread(retryThread);
  };

  const handleStopGeneration = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setSending(false);
    setStopped(true);
  };

  useEffect(() => {
    if (pendingPrompt) {
      const promptToRun = pendingPrompt;
      onConsumePendingPrompt();
      void executeSend(promptToRun, null, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void executeSend(input, attachment, false);
  };

  const handleImageFile = async (file: File) => {
    setAttachmentError(null);
    setAttachMenuOpen(false);
    if (!ALLOWED_IMAGE_TYPES.has(file.type) || file.size > MAX_IMAGE_BYTES) {
      setAttachmentError(t.chat.imageError);
      return;
    }
    try {
      const prepared = await prepareImageAttachment(file);
      setAttachment(prepared);
      textareaRef.current?.focus();
    } catch {
      setAttachmentError(t.chat.imageError);
    }
  };

  const handleTextFile = async (file: File) => {
    setAttachmentError(null);
    setAttachMenuOpen(false);
    if (
      file.size > MAX_TEXT_BYTES ||
      (!file.type.startsWith('text/') && !ALLOWED_TEXT_EXT.test(file.name))
    ) {
      setAttachmentError(t.chat.fileError);
      return;
    }
    try {
      const content = (await file.text()).slice(0, 12000);
      setAttachment({
        type: 'text',
        name: file.name,
        sizeLabel: formatBytes(file.size),
        mimeType: file.type || 'text/plain',
        data: content,
      });
      textareaRef.current?.focus();
    } catch {
      setAttachmentError(t.chat.fileError);
    }
  };

  const handleImageInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) void handleImageFile(file);
  };

  const handleTextInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) void handleTextFile(file);
  };

  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          void handleImageFile(file);
          return;
        }
      }
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (ALLOWED_IMAGE_TYPES.has(file.type)) {
      void handleImageFile(file);
    } else {
      void handleTextFile(file);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleNewChat = () => {
    abortRef.current?.abort();
    setSending(false);
    setActiveThreadId(null);
    setErrorState(null);
    setCreditsBlocked(false);
    setStopped(false);
    setAttachment(null);
    setAttachmentError(null);
    setHistoryOpen(false);
    textareaRef.current?.focus();
  };

  const handleSelectThread = (id: string) => {
    abortRef.current?.abort();
    setSending(false);
    setActiveThreadId(id);
    setErrorState(null);
    setCreditsBlocked(false);
    setStopped(false);
    setHistoryOpen(false);
  };

  const handleDeleteThread = (id: string) => {
    onDeleteThread(id);
    if (activeThreadId === id) {
      const next = threads.find((th) => th.id !== id);
      setActiveThreadId(next?.id ?? null);
    }
  };

  const showSetupBanner =
    !backendStatus.loading && (!backendStatus.reachable || !backendStatus.textAiReady);

  const canSend = Boolean(input.trim() || attachment) && !sending;

  const renderThreadList = (onPick: (id: string) => void) => (
    <div className="flex flex-1 flex-col min-h-0">
      {/* History Search */}
      <div className="relative mb-3">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F6F7A]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={historyQuery}
          onChange={(e) => setHistoryQuery(e.target.value)}
          placeholder={t.chat.searchHistory}
          aria-label={t.chat.searchHistory}
          className="min-h-[42px] w-full rounded-xl border border-white/[0.08] bg-black/70 pl-9 pr-3 text-xs text-white placeholder-[#71717A] focus:border-violet-400/50 focus:outline-none"
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5">
        {threads.length === 0 ? (
          <p className="px-2 py-8 text-center text-xs leading-relaxed text-[#8E8E98]">
            {t.chat.noHistory}
          </p>
        ) : filteredThreads.length === 0 ? (
          <p className="px-2 py-8 text-center text-xs leading-relaxed text-[#8E8E98]">
            {t.chat.noHistoryMatch}
          </p>
        ) : (
          filteredThreads.map((thread) => {
            const isSelected = thread.id === activeThread?.id;
            const lastMsg = thread.messages[thread.messages.length - 1];
            const preview = lastMsg?.text || lastMsg?.attachment?.name || '';
            return (
              <div
                key={thread.id}
                className={`group flex items-center justify-between gap-1 rounded-xl border transition-colors ${
                  isSelected
                    ? 'border-violet-400/35 bg-violet-500/[0.11]'
                    : 'border-transparent bg-white/[0.02] hover:bg-white/[0.05]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onPick(thread.id)}
                  className="min-h-[54px] min-w-0 flex-1 px-3 py-2.5 text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[13px] font-medium text-[#F4F4F6]">
                      {thread.title}
                    </p>
                    <span className="shrink-0 font-mono text-[10px] text-[#71717A] tabular-nums">
                      {formatThreadDate(thread.updatedAt, language)}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[#8E8E98]">
                    {preview || `${thread.messages.length} ${t.chat.messagesCount}`}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteThread(thread.id)}
                  aria-label={t.chat.deleteThread}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#6F6F7A] transition-colors hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[296px_minmax(0,1fr)]">
      {/* Desktop Conversation History Sidebar */}
      <aside className="hidden lg:flex flex-col rounded-3xl border border-white/[0.08] bg-[#0C0C0F] p-4 h-[calc(100dvh-136px)] sticky top-24">
        <div className="flex items-center justify-between gap-2 pb-3.5 mb-3 border-b border-white/[0.07]">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold tracking-tight text-white">
              {t.chat.history}
            </h2>
            <p className="text-[11px] text-[#71717A] font-mono tabular-nums">
              {threads.length}
            </p>
          </div>
          <button
            type="button"
            onClick={handleNewChat}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-violet-500 active:scale-[0.97] whitespace-nowrap shrink-0"
          >
            <SquarePen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.chat.newChat}</span>
          </button>
        </div>

        {renderThreadList(handleSelectThread)}
      </aside>

      {/* Main Chat Surface */}
      <section
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={handleDrop}
        className={`relative flex flex-col overflow-hidden rounded-3xl border transition-colors bg-[#070709] min-h-[calc(100dvh-164px)] lg:h-[calc(100dvh-136px)] ${
          isDraggingOver ? 'border-violet-400/70' : 'border-white/[0.08]'
        }`}
      >
        {/* Subtle Top Ambient Studio Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(ellipse_at_top,_rgba(139,92,246,0.12),_transparent_70%)]"
        />

        {/* Refined Apple-Inspired Chat Header */}
        <header className="relative z-10 flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0B0B0E]/88 px-4 py-3 backdrop-blur-xl sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-white/[0.1] bg-[#16161B]">
              {!emblemFailed ? (
                <img
                  src={STUDIO_EMBLEM}
                  alt="CREATOR HUB AI emblem"
                  referrerPolicy="no-referrer"
                  onError={() => setEmblemFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-violet-300">
                  CH
                </div>
              )}
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-[15px] sm:text-base font-semibold tracking-tight text-white">
                {activeThread ? activeThread.title : t.chat.title}
              </h1>
              <p className="flex items-center gap-1.5 truncate text-xs text-[#8E8E98]">
                <span className="truncate">{t.chat.subtitle}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#A1A1AA] shrink-0">
                  {credits.remaining}/{credits.dailyLimit}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              aria-label={t.chat.history}
              className="inline-flex lg:hidden min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#141418] px-3 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-white/[0.2] active:scale-[0.97] whitespace-nowrap"
            >
              <History className="h-4 w-4 text-violet-400" aria-hidden="true" />
              <span className="hidden xs:inline sm:inline">{t.chat.history}</span>
            </button>

            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#141418] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-violet-400/50 hover:bg-[#1A1A21] active:scale-[0.97] whitespace-nowrap"
            >
              <SquarePen className="h-4 w-4 text-violet-400" aria-hidden="true" />
              <span>{t.chat.newChat}</span>
            </button>
          </div>
        </header>

        {/* Scrollable Message Canvas */}
        <div className="relative z-10 flex-1 overflow-y-auto px-4 py-5 sm:px-6 space-y-5">
          {showSetupBanner ? <StateNotice variant="setup" t={t} /> : null}

          {!activeThread || activeThread.messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto flex max-w-xl flex-col items-center py-8 sm:py-12 text-center"
            >
              <div className="h-14 w-14 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#141418] shadow-lg">
                {!emblemFailed ? (
                  <img
                    src={STUDIO_EMBLEM}
                    alt="CREATOR HUB AI"
                    referrerPolicy="no-referrer"
                    onError={() => setEmblemFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-violet-300">
                    CH
                  </div>
                )}
              </div>

              <h2 className="mt-5 text-xl sm:text-2xl font-semibold tracking-tight text-white">
                {t.chat.emptyTitle}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#A1A1AA]">
                {t.chat.emptyDesc}
              </p>

              <div className="mt-7 w-full space-y-2.5 text-left">
                {t.chat.starters.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => void executeSend(starter, null, false)}
                    className="group flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#111115] px-4 py-3.5 text-sm text-[#E4E4E7] transition-all hover:border-violet-400/45 hover:bg-[#17171D] active:scale-[0.99]"
                  >
                    <span className="leading-snug">{starter}</span>
                    <ArrowUp
                      className="h-4 w-4 shrink-0 rotate-45 text-[#71717A] transition-colors group-hover:text-violet-400"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-5">
              {activeThread.messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                const isLastMessage = idx === activeThread.messages.length - 1;
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    {/* Quiet Author + Timestamp Line */}
                    <div
                      className={`mb-1.5 flex items-center gap-1.5 px-1 text-[11px] text-[#71717A] ${
                        isUser ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      <span className="font-medium text-[#A1A1AA]">
                        {isUser ? t.chat.youLabel : t.chat.aiLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatMessageTime(msg.createdAt, language)}
                      </span>
                    </div>

                    {/* Message Bubble */}
                    <div
                      className={`max-w-[92%] sm:max-w-[82%] ${
                        isUser
                          ? 'rounded-[22px] rounded-br-[6px] bg-gradient-to-b from-[#7C3AED] to-[#6D28D9] px-4 py-3.5 text-white shadow-sm'
                          : 'rounded-[22px] rounded-bl-[6px] border border-white/[0.08] bg-[#121216] px-4 py-3.5 text-[#F4F4F6]'
                      }`}
                    >
                      {/* Attached Image Preview inside Bubble */}
                      {msg.attachment?.type === 'image' ? (
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxImage({
                              src: msg.attachment!.data,
                              name: msg.attachment!.name,
                            })
                          }
                          className="mb-2.5 block overflow-hidden rounded-2xl border border-white/15 bg-black/40 text-left transition-opacity hover:opacity-90"
                        >
                          <img
                            src={msg.attachment.data}
                            alt={msg.attachment.name}
                            className="max-h-56 w-auto max-w-full object-cover"
                          />
                          <div className="flex items-center justify-between gap-3 px-3 py-1.5 text-[11px] text-white/80">
                            <span className="truncate max-w-[180px]">
                              {msg.attachment.name}
                            </span>
                            <span className="font-mono shrink-0">
                              {msg.attachment.sizeLabel}
                            </span>
                          </div>
                        </button>
                      ) : null}

                      {/* Attached Text Document inside Bubble */}
                      {msg.attachment?.type === 'text' ? (
                        <div className="mb-2.5 flex items-center gap-2.5 rounded-xl border border-white/15 bg-black/25 px-3 py-2">
                          <FileText
                            className="h-4 w-4 shrink-0 text-violet-200"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-white">
                              {msg.attachment.name}
                            </p>
                            <p className="font-mono text-[10px] text-white/70">
                              {msg.attachment.sizeLabel}
                            </p>
                          </div>
                        </div>
                      ) : null}

                      {msg.text ? (
                        isUser ? (
                          <p className="whitespace-pre-wrap text-[15px] leading-relaxed break-words">
                            {msg.text}
                          </p>
                        ) : (
                          <FormattedMessageText text={msg.text} />
                        )
                      ) : null}
                    </div>

                    {/* Assistant Message Actions */}
                    {!isUser ? (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1 px-0.5">
                        <button
                          type="button"
                          onClick={() => void handleCopy(msg.id, msg.text)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs text-[#8E8E98] transition-colors hover:bg-white/[0.05] hover:text-white whitespace-nowrap"
                        >
                          {copiedId === msg.id ? (
                            <Check className="h-3.5 w-3.5 text-violet-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>{copiedId === msg.id ? t.chat.copied : t.chat.copy}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onSaveToProject(
                              activeThread.title || t.chat.title,
                              msg.text
                            );
                            setSavedIds((prev) => ({ ...prev, [msg.id]: true }));
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs text-[#8E8E98] transition-colors hover:bg-white/[0.05] hover:text-white whitespace-nowrap"
                        >
                          {savedIds[msg.id] ? (
                            <Check className="h-3.5 w-3.5 text-violet-400" />
                          ) : (
                            <BookmarkPlus className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {savedIds[msg.id] ? t.chat.saved : t.chat.saveToProjects}
                          </span>
                        </button>

                        {isLastMessage && !sending ? (
                          <button
                            type="button"
                            onClick={() => void handleRetryLastTurn()}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs text-[#8E8E98] transition-colors hover:bg-white/[0.05] hover:text-white whitespace-nowrap"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>{t.chat.regenerate}</span>
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </motion.div>
                );
              })}

              {/* Authentic Typing Indicator Bubble (Only while live API request is in flight) */}
              <AnimatePresence>
                {sending ? (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col items-start"
                    role="status"
                    aria-live="polite"
                  >
                    <span className="mb-1.5 px-1 text-[11px] font-medium text-[#A1A1AA]">
                      {t.chat.aiLabel}
                    </span>
                    <div className="inline-flex items-center gap-3 rounded-[22px] rounded-bl-[6px] border border-white/[0.08] bg-[#121216] px-4 py-3.5">
                      <span className="flex items-center gap-1.5" aria-hidden="true">
                        {[0, 1, 2].map((dot) => (
                          <motion.span
                            key={dot}
                            className="h-2 w-2 rounded-full bg-violet-400"
                            animate={{ opacity: [0.3, 1, 0.3], scale: [0.85, 1.08, 0.85] }}
                            transition={{
                              duration: 1.1,
                              repeat: Infinity,
                              delay: dot * 0.18,
                              ease: 'easeInOut',
                            }}
                          />
                        ))}
                      </span>
                      <span className="text-xs font-medium text-[#A1A1AA]">
                        {t.chat.thinking}
                      </span>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>

              {/* Stopped Notice with Retry */}
              {stopped && !sending ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#121216] px-4 py-3 text-xs text-[#A1A1AA]">
                  <span>{t.chat.stoppedNotice}</span>
                  <button
                    type="button"
                    onClick={() => void handleRetryLastTurn()}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#1A1A21] px-3.5 text-xs font-medium text-white hover:border-violet-400/50 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{t.chat.retry}</span>
                  </button>
                </div>
              ) : null}

              {/* Daily Credits Depleted Notice */}
              {creditsBlocked ? (
                <StateNotice variant="credits" t={t} onUpgrade={onOpenPremium} />
              ) : null}

              {/* Honest Backend Setup or Error Notice with Retry */}
              {errorState ? (
                <StateNotice
                  variant={errorState.isSetupRequired ? 'setup' : 'error'}
                  description={errorState.isSetupRequired ? undefined : errorState.message}
                  t={t}
                  onRetry={
                    !errorState.isSetupRequired
                      ? () => void handleRetryLastTurn()
                      : undefined
                  }
                />
              ) : null}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Hidden Native File Pickers (iPhone Photo Library / Camera & Documents) */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageInputChange}
          className="hidden"
        />
        <input
          ref={textFileInputRef}
          type="file"
          accept=".txt,.md,.csv,.json,text/plain"
          onChange={handleTextInputChange}
          className="hidden"
        />

        {/* Bottom Message Composer */}
        <div className="relative z-20 border-t border-white/[0.08] bg-[#0B0B0E]/95 p-3 backdrop-blur-xl sm:p-4">
          <div className="mx-auto max-w-3xl space-y-2.5">
            {/* File Validation Error */}
            {attachmentError ? (
              <div
                role="alert"
                className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/25 bg-rose-950/20 px-3.5 py-2 text-xs text-rose-300"
              >
                <span>{attachmentError}</span>
                <button
                  type="button"
                  onClick={() => setAttachmentError(null)}
                  aria-label={t.states.close}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-200 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : null}

            {/* Pending Attachment Preview Tray */}
            <AnimatePresence>
              {attachment ? (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.16 }}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.1] bg-[#141419] p-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {attachment.type === 'image' ? (
                      <img
                        src={attachment.data}
                        alt={attachment.name}
                        className="h-12 w-12 shrink-0 rounded-xl border border-white/[0.1] object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                        <FileText className="h-5 w-5" aria-hidden="true" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-white">
                        {attachment.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#8E8E98]">
                        {attachment.sizeLabel}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    aria-label={t.chat.removeAttachment}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#A1A1AA] transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Composer Bar */}
            <form onSubmit={handleSubmit}>
              <div className="relative flex items-end gap-1.5 rounded-[22px] border border-white/[0.12] bg-[#131318] p-1.5 transition-colors focus-within:border-violet-400/60">
                {/* Attachment Popover Trigger */}
                <div ref={attachMenuContainerRef} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setAttachMenuOpen((prev) => !prev)}
                    aria-label={t.chat.attachLabel}
                    aria-expanded={attachMenuOpen}
                    className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors active:scale-[0.95] ${
                      attachMenuOpen
                        ? 'bg-violet-500/20 text-violet-300'
                        : 'text-[#A1A1AA] hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <Paperclip className="h-[19px] w-[19px]" />
                  </button>

                  <AnimatePresence>
                    {attachMenuOpen ? (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute bottom-14 left-0 z-30 w-64 rounded-2xl border border-white/[0.12] bg-[#16161C] p-1.5 shadow-2xl"
                      >
                        <button
                          type="button"
                          onClick={() => imageInputRef.current?.click()}
                          className="flex min-h-[52px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/[0.06]"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
                            <ImagePlus className="h-4 w-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white">
                              {t.chat.uploadImage}
                            </p>
                            <p className="truncate text-[11px] text-[#8E8E98]">
                              {t.chat.uploadImageHint}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => textFileInputRef.current?.click()}
                          className="mt-1 flex min-h-[52px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/[0.06]"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.07] text-[#D4D4DC]">
                            <FileText className="h-4 w-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white">
                              {t.chat.attachFile}
                            </p>
                            <p className="truncate text-[11px] text-[#8E8E98]">
                              {t.chat.attachFileHint}
                            </p>
                          </div>
                        </button>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>

                {/* Direct Image Upload Button */}
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  aria-label={t.chat.uploadImage}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#A1A1AA] transition-colors hover:bg-white/[0.06] hover:text-white active:scale-[0.95]"
                >
                  <ImagePlus className="h-[19px] w-[19px]" />
                </button>

                {/* Auto-Resizing Message Input */}
                <label htmlFor="chat-composer" className="sr-only">
                  {t.chat.inputPlaceholder}
                </label>
                <textarea
                  ref={textareaRef}
                  id="chat-composer"
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onPaste={handlePaste}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      if (canSend) {
                        void executeSend(input, attachment, false);
                      }
                    }
                  }}
                  placeholder={
                    attachment
                      ? t.chat.inputPlaceholderWithFile
                      : t.chat.inputPlaceholder
                  }
                  className="max-h-[140px] min-h-[44px] w-full resize-none bg-transparent px-2 py-2.5 text-[15px] leading-snug text-white placeholder-[#71717A] focus:outline-none"
                />

                {/* Send or Stop Action Button */}
                {sending ? (
                  <button
                    type="button"
                    onClick={handleStopGeneration}
                    aria-label={t.chat.stop}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.12] text-white transition-all hover:bg-white/[0.2] active:scale-[0.95]"
                  >
                    <Square className="h-4 w-4 fill-current" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!canSend}
                    aria-label={t.chat.send}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white transition-all hover:bg-violet-500 disabled:bg-white/[0.08] disabled:text-[#52525B] active:scale-[0.95]"
                  >
                    <ArrowUp className="h-5 w-5" />
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Mobile History Bottom Sheet */}
      <AnimatePresence>
        {historyOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label={t.chat.history}
            className="fixed inset-0 z-50 flex items-end bg-black/75 backdrop-blur-sm lg:hidden"
            onClick={() => setHistoryOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="flex w-full max-h-[80dvh] flex-col rounded-t-3xl border-t border-white/[0.12] bg-[#111115] p-5 pb-safe"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 shrink-0"
                aria-hidden="true"
              />

              <div className="mb-3.5 flex items-center justify-between gap-3 border-b border-white/[0.08] pb-3 shrink-0">
                <div>
                  <h2 className="text-base font-semibold text-white">{t.chat.history}</h2>
                  <p className="text-xs text-[#8E8E98] font-mono tabular-nums">
                    {threads.length}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleNewChat}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 text-xs font-semibold text-white whitespace-nowrap"
                  >
                    <SquarePen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.chat.newChat}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryOpen(false)}
                    aria-label={t.states.close}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#18181D] text-[#A1A1AA]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {renderThreadList(handleSelectThread)}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Fullscreen Image Lightbox Preview */}
      <AnimatePresence>
        {lightboxImage ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={lightboxImage.name}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-md"
            onClick={() => setLightboxImage(null)}
          >
            <div
              className="flex w-full max-w-3xl items-center justify-between pb-3"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="truncate text-sm font-medium text-white">{lightboxImage.name}</p>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label={t.chat.closePreview}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.12] bg-[#18181D] text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={lightboxImage.src}
              alt={lightboxImage.name}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[80dvh] max-w-full rounded-2xl border border-white/[0.1] object-contain"
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
