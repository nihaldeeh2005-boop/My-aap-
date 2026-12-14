import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  BookmarkPlus,
  Camera,
  Check,
  Copy,
  Film,
  Image as ImageIcon,
  Loader2,
  PenTool,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  ApiErrorResult,
  BackendStatus,
  CreateSubTab,
  CreatorToneId,
  CreatorToolId,
  CreatorToolResultItem,
  DailyCreditsState,
  ProjectCategory,
} from '../types';
import type { Translations } from '../i18n/translations';
import {
  requestImageGeneration,
  sendCreatorToolRequest,
  sendPhotoAnalysisRequest,
} from '../services/api';
import { StateNotice } from './StateNotice';

interface CreateViewProps {
  activeSubTab: CreateSubTab;
  onSubTabChange: (sub: CreateSubTab) => void;
  credits: DailyCreditsState;
  backendStatus: BackendStatus;
  outputLanguage: 'hi' | 'en' | 'hinglish';
  onConsumeCredit: () => boolean;
  onSaveProject: (title: string, category: ProjectCategory, content: string, meta?: string) => void;
  onOpenPremium: () => void;
  t: Translations;
}

const PLATFORMS = ['Instagram', 'YouTube', 'Reels / Shorts', 'LinkedIn / X'];
const ASPECT_RATIOS = ['1:1', '4:5', '16:9', '9:16'];
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function CreateView({
  activeSubTab,
  onSubTabChange,
  credits,
  backendStatus,
  outputLanguage,
  onConsumeCredit,
  onSaveProject,
  onOpenPremium,
  t,
}: CreateViewProps) {
  // Creator Tools State
  const [tool, setTool] = useState<CreatorToolId>('captions');
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState(PLATFORMS[0]);
  const [tone, setTone] = useState<CreatorToneId>('engaging');
  const [toolLoading, setToolLoading] = useState(false);
  const [toolError, setToolError] = useState<ApiErrorResult | null>(null);
  const [toolCreditsBlocked, setToolCreditsBlocked] = useState(false);
  const [toolResults, setToolResults] = useState<CreatorToolResultItem[]>([]);

  // Photo Analysis State
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoMime, setPhotoMime] = useState<string>('image/jpeg');
  const [photoName, setPhotoName] = useState<string>('');
  const [photoSizeLabel, setPhotoSizeLabel] = useState<string>('');
  const [photoFileError, setPhotoFileError] = useState<string | null>(null);
  const [photoPrompt, setPhotoPrompt] = useState('');
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState<ApiErrorResult | null>(null);
  const [photoCreditsBlocked, setPhotoCreditsBlocked] = useState(false);
  const [photoResult, setPhotoResult] = useState<string | null>(null);

  // AI Image Studio State
  const [imagePrompt, setImagePrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [imageStyle, setImageStyle] = useState(0);
  const [imageAttempted, setImageAttempted] = useState(false);
  const [imageChecking, setImageChecking] = useState(false);
  const [imagePromptSaved, setImagePromptSaved] = useState(false);

  // Copy & Save feedback
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [savedKeys, setSavedKeys] = useState<Record<string, boolean>>({});

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  // Handle Creator Tools Submit
  const handleRunCreatorTool = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!topic.trim() || toolLoading) return;
    setToolError(null);
    setToolCreditsBlocked(false);

    if (credits.remaining <= 0) {
      setToolCreditsBlocked(true);
      return;
    }

    setToolLoading(true);
    const result = await sendCreatorToolRequest({
      tool,
      topic: topic.trim(),
      tone,
      platform,
      outputLanguage,
    });
    setToolLoading(false);

    if (!result.ok) {
      setToolError(result.error);
      return;
    }

    onConsumeCredit();
    setToolResults(result.items);
    setSavedKeys({});
  };

  // Handle Photo Selection
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFileError(null);
    setPhotoError(null);
    setPhotoResult(null);

    if (!ALLOWED_TYPES.has(file.type) || file.size > 5 * 1024 * 1024) {
      setPhotoFileError(t.create.photo.fileError);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreview(reader.result);
        setPhotoMime(file.type);
        setPhotoName(file.name);
        setPhotoSizeLabel(`${(file.size / 1024 / 1024).toFixed(2)} MB`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzePhoto = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!photoPreview || photoLoading) return;
    setPhotoError(null);
    setPhotoCreditsBlocked(false);

    if (credits.remaining <= 0) {
      setPhotoCreditsBlocked(true);
      return;
    }

    setPhotoLoading(true);
    const result = await sendPhotoAnalysisRequest({
      imageBase64: photoPreview,
      mimeType: photoMime,
      prompt: photoPrompt.trim() || t.create.photo.presets[0],
      outputLanguage,
    });
    setPhotoLoading(false);

    if (!result.ok) {
      setPhotoError(result.error);
      return;
    }

    onConsumeCredit();
    setPhotoResult(result.analysis);
  };

  // Handle AI Image Submit (calls honest server endpoint, never fakes images)
  const handleImageSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!imagePrompt.trim() || imageChecking) return;
    setImageChecking(true);
    await requestImageGeneration({
      prompt: imagePrompt.trim(),
      aspectRatio,
      style: t.create.image.styles[imageStyle] ?? t.create.image.styles[0],
    });
    setImageChecking(false);
    setImageAttempted(true);
  };

  const subTabs: { id: CreateSubTab; label: string; icon: typeof PenTool }[] = [
    { id: 'tools', label: t.create.tabs.tools, icon: PenTool },
    { id: 'photo', label: t.create.tabs.photo, icon: Camera },
    { id: 'image', label: t.create.tabs.image, icon: ImageIcon },
    { id: 'video', label: t.create.tabs.video, icon: Film },
  ];

  const creatorToolsList: { id: CreatorToolId; label: string }[] = [
    { id: 'captions', label: t.create.tools.subtabs.captions },
    { id: 'hashtags', label: t.create.tools.subtabs.hashtags },
    { id: 'scripts', label: t.create.tools.subtabs.scripts },
    { id: 'youtube_titles', label: t.create.tools.subtabs.youtube_titles },
  ];

  const tonesList: { id: CreatorToneId; label: string }[] = [
    { id: 'engaging', label: t.create.tools.tones.engaging },
    { id: 'professional', label: t.create.tools.tones.professional },
    { id: 'casual', label: t.create.tools.tones.casual },
    { id: 'inspiring', label: t.create.tools.tones.inspiring },
  ];

  const textBackendNeedsSetup =
    !backendStatus.loading && (!backendStatus.reachable || !backendStatus.textAiReady);

  return (
    <div className="space-y-6">
      {/* Studio Heading + Segmented Sub-Tab Switcher */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {t.create.title}
          </h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">{t.create.subtitle}</p>
        </div>

        <div
          role="tablist"
          aria-label={t.create.title}
          className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-2xl border border-white/[0.08] bg-[#111114] p-1.5"
        >
          {subTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSubTabChange(tab.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-violet-600 text-white'
                    : 'text-[#A1A1AA] hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. CREATOR TOOLS */}
      {activeSubTab === 'tools' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleRunCreatorTool}
            className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#111114] p-5 lg:col-span-5"
          >
            <h2 className="text-base font-semibold text-white">{t.create.tools.heading}</h2>

            {/* Tool Type Selector */}
            <div className="grid grid-cols-2 gap-2">
              {creatorToolsList.map((item) => {
                const active = tool === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTool(item.id);
                      setToolResults([]);
                      setToolError(null);
                    }}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-violet-400/60 bg-violet-500/15 text-white'
                        : 'border-white/[0.08] bg-[#18181D] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Topic */}
            <div className="space-y-2">
              <label htmlFor="creator-topic" className="block text-xs font-medium text-[#D4D4DC]">
                {t.create.tools.topicLabel}
              </label>
              <textarea
                id="creator-topic"
                rows={4}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={t.create.tools.topicPlaceholder}
                className="w-full rounded-xl border border-white/[0.1] bg-black px-3.5 py-3 text-sm text-white placeholder-[#71717A] focus:border-violet-400/60 focus:outline-none"
              />
            </div>

            {/* Platform */}
            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#D4D4DC]">
                {t.create.tools.platformLabel}
              </span>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPlatform(item)}
                    className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      platform === item
                        ? 'border-violet-400/60 bg-violet-500/15 text-white'
                        : 'border-white/[0.08] bg-[#18181D] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Tone */}
            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#D4D4DC]">
                {t.create.tools.toneLabel}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {tonesList.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTone(item.id)}
                    className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      tone === item.id
                        ? 'border-violet-400/60 bg-violet-500/15 text-white'
                        : 'border-white/[0.08] bg-[#18181D] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={toolLoading || topic.trim().length < 2}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-violet-500 disabled:opacity-40 active:scale-[0.99]"
            >
              {toolLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t.create.tools.generating}</span>
                </>
              ) : (
                <span>{t.create.tools.generate}</span>
              )}
            </button>
          </form>

          {/* Creator Tools Output Column */}
          <div className="space-y-4 lg:col-span-7">
            {textBackendNeedsSetup ? <StateNotice variant="setup" t={t} /> : null}
            {toolCreditsBlocked ? (
              <StateNotice variant="credits" t={t} onUpgrade={onOpenPremium} />
            ) : null}
            {toolError ? (
              <StateNotice
                variant={toolError.isSetupRequired ? 'setup' : 'error'}
                description={toolError.isSetupRequired ? undefined : toolError.message}
                t={t}
                onRetry={!toolError.isSetupRequired ? () => void handleRunCreatorTool() : undefined}
              />
            ) : null}

            {toolResults.length === 0 && !toolLoading ? (
              <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.1] bg-[#0B0B0E] p-8 text-center">
                <PenTool className="h-7 w-7 text-[#52525B]" aria-hidden="true" />
                <h3 className="mt-4 text-base font-semibold text-white">
                  {t.create.tools.emptyTitle}
                </h3>
                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#8E8E98]">
                  {t.create.tools.emptyDesc}
                </p>
              </div>
            ) : null}

            {toolResults.length > 0 ? (
              <div className="space-y-3.5">
                <h3 className="text-sm font-semibold text-[#D4D4DC]">
                  {t.create.tools.resultsHeading}
                </h3>
                {toolResults.map((item, idx) => {
                  const key = `tool_${idx}`;
                  return (
                    <article
                      key={key}
                      className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-medium text-violet-400">{item.label}</h4>
                        <span className="text-xs text-[#71717A]">
                          {t.create.tools.subtabs[tool]} · {platform}
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-[#F4F4F6]">
                        {item.content}
                      </p>
                      {item.note ? (
                        <p className="text-xs leading-relaxed text-[#8E8E98]">{item.note}</p>
                      ) : null}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => void copyText(key, item.content)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#18181D] px-3 py-1.5 text-xs font-medium text-[#E4E4E7] hover:border-white/[0.2]"
                        >
                          {copiedKey === key ? (
                            <Check className="h-3.5 w-3.5 text-violet-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>{copiedKey === key ? t.chat.copied : t.chat.copy}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onSaveProject(
                              `${t.create.tools.subtabs[tool]} — ${item.label}`,
                              'creator_tool',
                              item.content,
                              `${platform} · ${t.create.tools.tones[tone]}`
                            );
                            setSavedKeys((prev) => ({ ...prev, [key]: true }));
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#18181D] px-3 py-1.5 text-xs font-medium text-[#E4E4E7] hover:border-violet-400/50"
                        >
                          {savedKeys[key] ? (
                            <Check className="h-3.5 w-3.5 text-violet-400" />
                          ) : (
                            <BookmarkPlus className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {savedKeys[key] ? t.chat.saved : t.chat.saveToProjects}
                          </span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* 2. PHOTO ANALYSIS */}
      {activeSubTab === 'photo' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAnalyzePhoto}
            className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#111114] p-5 lg:col-span-5"
          >
            <div>
              <h2 className="text-base font-semibold text-white">{t.create.photo.heading}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                {t.create.photo.desc}
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            {!photoPreview ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex min-h-[190px] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.16] bg-black/60 p-6 text-center transition-colors hover:border-violet-400/50 hover:bg-[#14141A]"
              >
                <Upload className="h-6 w-6 text-violet-400" aria-hidden="true" />
                <span className="mt-3 text-sm font-medium text-white">
                  {t.create.photo.uploadTitle}
                </span>
                <span className="mt-1 text-xs text-[#8E8E98]">{t.create.photo.uploadHint}</span>
              </button>
            ) : (
              <div className="space-y-3">
                <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-black">
                  <img
                    src={photoPreview}
                    alt={photoName || 'Uploaded preview'}
                    className="max-h-64 w-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#A1A1AA]">
                  <span className="truncate">
                    {photoName} · {photoSizeLabel}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[40px] rounded-lg px-2.5 text-xs font-medium text-violet-400 hover:bg-white/[0.05]"
                    >
                      {t.create.photo.changePhoto}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoPreview(null);
                        setPhotoResult(null);
                        setPhotoError(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-rose-400 hover:bg-white/[0.05]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{t.create.photo.removePhoto}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {photoFileError ? (
              <p role="alert" className="text-xs text-rose-400">
                {photoFileError}
              </p>
            ) : null}

            <div className="space-y-2">
              <label htmlFor="photo-prompt" className="block text-xs font-medium text-[#D4D4DC]">
                {t.create.photo.promptLabel}
              </label>
              <textarea
                id="photo-prompt"
                rows={3}
                value={photoPrompt}
                onChange={(e) => setPhotoPrompt(e.target.value)}
                placeholder={t.create.photo.promptPlaceholder}
                className="w-full rounded-xl border border-white/[0.1] bg-black px-3.5 py-3 text-sm text-white placeholder-[#71717A] focus:border-violet-400/60 focus:outline-none"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {t.create.photo.presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setPhotoPrompt(preset)}
                    className="min-h-[40px] rounded-xl border border-white/[0.08] bg-[#18181D] px-3 py-1.5 text-left text-xs text-[#D4D4DC] hover:border-violet-400/40"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={!photoPreview || photoLoading}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-violet-500 disabled:opacity-40"
            >
              {photoLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t.create.photo.analyzing}</span>
                </>
              ) : (
                <span>{t.create.photo.analyze}</span>
              )}
            </button>
          </form>

          <div className="space-y-4 lg:col-span-7">
            {textBackendNeedsSetup ? <StateNotice variant="setup" t={t} /> : null}
            {photoCreditsBlocked ? (
              <StateNotice variant="credits" t={t} onUpgrade={onOpenPremium} />
            ) : null}
            {photoError ? (
              <StateNotice
                variant={photoError.isSetupRequired ? 'setup' : 'error'}
                description={photoError.isSetupRequired ? undefined : photoError.message}
                t={t}
                onRetry={!photoError.isSetupRequired ? () => void handleAnalyzePhoto() : undefined}
              />
            ) : null}

            {photoResult ? (
              <article className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-violet-400">
                    {t.create.photo.resultHeading}
                  </h3>
                  <span className="text-xs text-[#8E8E98] truncate max-w-[200px]">
                    {photoName}
                  </span>
                </div>
                <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-[#F4F4F6]">
                  {photoResult}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => void copyText('photo_res', photoResult)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#18181D] px-3.5 py-2 text-xs font-medium text-[#E4E4E7]"
                  >
                    {copiedKey === 'photo_res' ? (
                      <Check className="h-3.5 w-3.5 text-violet-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedKey === 'photo_res' ? t.chat.copied : t.chat.copy}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSaveProject(
                        `${t.create.photo.heading} — ${photoName || 'Photo'}`,
                        'photo_analysis',
                        photoResult,
                        photoSizeLabel
                      );
                      setSavedKeys((prev) => ({ ...prev, photo_res: true }));
                    }}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#18181D] px-3.5 py-2 text-xs font-medium text-[#E4E4E7]"
                  >
                    {savedKeys.photo_res ? (
                      <Check className="h-3.5 w-3.5 text-violet-400" />
                    ) : (
                      <BookmarkPlus className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {savedKeys.photo_res ? t.chat.saved : t.chat.saveToProjects}
                    </span>
                  </button>
                </div>
              </article>
            ) : !photoLoading ? (
              <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.1] bg-[#0B0B0E] p-8 text-center">
                <Camera className="h-7 w-7 text-[#52525B]" aria-hidden="true" />
                <h3 className="mt-4 text-base font-semibold text-white">
                  {t.create.photo.heading}
                </h3>
                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#8E8E98]">
                  {t.create.photo.desc}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* 3. AI IMAGE STUDIO (Honest Setup State — Zero Fake Generation) */}
      {activeSubTab === 'image' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleImageSubmit}
            className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#111114] p-5 lg:col-span-5"
          >
            <div>
              <h2 className="text-base font-semibold text-white">{t.create.image.heading}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                {t.create.image.desc}
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="image-prompt" className="block text-xs font-medium text-[#D4D4DC]">
                {t.create.image.promptLabel}
              </label>
              <textarea
                id="image-prompt"
                rows={4}
                value={imagePrompt}
                onChange={(e) => {
                  setImagePrompt(e.target.value);
                  setImagePromptSaved(false);
                }}
                placeholder={t.create.image.promptPlaceholder}
                className="w-full rounded-xl border border-white/[0.1] bg-black px-3.5 py-3 text-sm text-white placeholder-[#71717A] focus:border-violet-400/60 focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#D4D4DC]">
                {t.create.image.aspectLabel}
              </span>
              <div className="grid grid-cols-4 gap-2">
                {ASPECT_RATIOS.map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setAspectRatio(ratio)}
                    className={`min-h-[44px] rounded-xl border font-mono text-xs font-medium transition-colors ${
                      aspectRatio === ratio
                        ? 'border-violet-400/60 bg-violet-500/15 text-white'
                        : 'border-white/[0.08] bg-[#18181D] text-[#A1A1AA]'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#D4D4DC]">
                {t.create.image.styleLabel}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {t.create.image.styles.map((styleLabel, index) => (
                  <button
                    key={styleLabel}
                    type="button"
                    onClick={() => setImageStyle(index)}
                    className={`min-h-[44px] rounded-xl border px-3 text-xs font-medium transition-colors ${
                      imageStyle === index
                        ? 'border-violet-400/60 bg-violet-500/15 text-white'
                        : 'border-white/[0.08] bg-[#18181D] text-[#A1A1AA]'
                    }`}
                  >
                    {styleLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="submit"
                disabled={!imagePrompt.trim() || imageChecking}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-40"
              >
                {imageChecking ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImageIcon className="h-4 w-4" />
                )}
                <span>{t.create.image.generate}</span>
              </button>

              {imagePrompt.trim() ? (
                <button
                  type="button"
                  onClick={() => {
                    onSaveProject(
                      `${t.create.image.heading} Prompt`,
                      'note',
                      `${imagePrompt.trim()}\n\nAspect Ratio: ${aspectRatio} · Style: ${t.create.image.styles[imageStyle] ?? ''}`
                    );
                    setImagePromptSaved(true);
                  }}
                  className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#18181D] px-4 text-xs font-medium text-[#F4F4F6] whitespace-nowrap"
                >
                  {imagePromptSaved ? (
                    <Check className="h-4 w-4 text-violet-400" />
                  ) : (
                    <BookmarkPlus className="h-4 w-4" />
                  )}
                  <span>{imagePromptSaved ? t.chat.saved : t.chat.saveToProjects}</span>
                </button>
              ) : null}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <StateNotice
              variant="setup"
              title={t.create.image.setupTitle}
              description={t.create.image.setupDesc}
              hint={t.create.image.setupNote}
              t={t}
            />

            {imageAttempted ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#0B0B0E] p-5 text-sm text-[#A1A1AA]">
                <p className="font-medium text-white">{aspectRatio} · {t.create.image.styles[imageStyle]}</p>
                <p className="mt-1.5 leading-relaxed">{imagePrompt}</p>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* 4. AI VIDEO (Clearly Marked Coming Soon) */}
      {activeSubTab === 'video' ? (
        <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 sm:p-8 max-w-3xl">
          <p className="text-xs font-medium text-violet-400">{t.create.video.badge}</p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight text-white">
            {t.create.video.heading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{t.create.video.desc}</p>

          <div className="mt-6 border-t border-white/[0.08] pt-5">
            <h3 className="text-sm font-semibold text-white">{t.create.video.plannedTitle}</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#D4D4DC]">
              {t.create.video.plannedItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="text-violet-400">
                    —
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-6 rounded-xl border border-white/[0.06] bg-black/60 p-4 text-xs leading-relaxed text-[#A1A1AA]">
            {t.create.video.honestNote}
          </p>
        </section>
      ) : null}
    </div>
  );
}
