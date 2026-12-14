import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Camera,
  ChevronRight,
  Crown,
  Film,
  Image as ImageIcon,
  MessageSquare,
  PenTool,
} from 'lucide-react';
import type { CreateSubTab, DailyCreditsState, UserProfile } from '../types';
import type { Translations } from '../i18n/translations';

const STUDIO_HERO_IMAGE = '/src/assets/images/studio_hero_backdrop_1796730920295.jpg';

interface HomeViewProps {
  profile: UserProfile;
  credits: DailyCreditsState;
  t: Translations;
  onStartChatWithPrompt: (prompt: string) => void;
  onOpenChat: () => void;
  onOpenCreate: (subTab: CreateSubTab) => void;
  onOpenPremium: () => void;
  onOpenVideoSoon: () => void;
}

function getTimeGreeting(t: Translations): string {
  const hour = new Date().getHours();
  if (hour < 12) return t.greeting.morning;
  if (hour < 17) return t.greeting.afternoon;
  return t.greeting.evening;
}

export function HomeView({
  profile,
  credits,
  t,
  onStartChatWithPrompt,
  onOpenChat,
  onOpenCreate,
  onOpenPremium,
  onOpenVideoSoon,
}: HomeViewProps) {
  const [prompt, setPrompt] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const creditRatio = Math.max(0, Math.min(1, credits.remaining / credits.dailyLimit));
  const ringRadius = 22;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - creditRatio);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = prompt.trim();
    if (!cleaned) {
      onOpenChat();
      return;
    }
    setPrompt('');
    onStartChatWithPrompt(cleaned);
  };

  const featureCards = [
    {
      id: 'chat',
      icon: MessageSquare,
      title: t.home.features.chat.title,
      desc: t.home.features.chat.desc,
      meta: t.home.features.chat.meta,
      comingSoon: false,
      onClick: onOpenChat,
    },
    {
      id: 'tools',
      icon: PenTool,
      title: t.home.features.tools.title,
      desc: t.home.features.tools.desc,
      meta: t.home.features.tools.meta,
      comingSoon: false,
      onClick: () => onOpenCreate('tools'),
    },
    {
      id: 'photo',
      icon: Camera,
      title: t.home.features.photo.title,
      desc: t.home.features.photo.desc,
      meta: t.home.features.photo.meta,
      comingSoon: false,
      onClick: () => onOpenCreate('photo'),
    },
    {
      id: 'image',
      icon: ImageIcon,
      title: t.home.features.image.title,
      desc: t.home.features.image.desc,
      meta: t.home.features.image.meta,
      comingSoon: false,
      onClick: () => onOpenCreate('image'),
    },
    {
      id: 'video',
      icon: Film,
      title: t.home.features.video.title,
      desc: t.home.features.video.desc,
      meta: t.home.features.video.meta,
      comingSoon: true,
      onClick: onOpenVideoSoon,
    },
  ];

  return (
    <div className="space-y-8 md:space-y-10">
      {/* Studio Hero with Personalized Greeting & Direct AI Prompt Box */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0B0B0E]">
        {!heroImgFailed ? (
          <img
            src={STUDIO_HERO_IMAGE}
            alt="Sculpted matte obsidian studio surface with subtle violet rim lighting"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
          />
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(139,92,246,0.18),_transparent_58%)]"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/75 to-black/45"
        />

        <div className="relative z-10 p-5 sm:p-8 lg:p-10">
          <p className="text-xs font-medium text-[#A1A1AA]">
            <span>{t.brand}</span>
            <span aria-hidden="true" className="mx-2 text-[#52525B]">
              ·
            </span>
            <span>{t.foundedBy}</span>
          </p>

          <h1 className="mt-3 max-w-2xl text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white leading-[1.2]">
            {getTimeGreeting(t)}, {profile.displayName || t.founderName}
          </h1>
          <p className="mt-2 max-w-xl text-sm sm:text-base text-[#B4B4BE]">
            {t.greeting.subtitle}
          </p>

          {/* Primary AI Prompt Box */}
          <form onSubmit={handleSubmit} className="mt-6 max-w-3xl">
            <label htmlFor="home-ai-prompt" className="sr-only">
              {t.home.promptPlaceholder}
            </label>
            <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.12] bg-black/80 p-2 backdrop-blur-xl transition-colors focus-within:border-violet-400/60 sm:flex-row sm:items-center">
              <input
                id="home-ai-prompt"
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={t.home.promptPlaceholder}
                className="min-h-[48px] w-full bg-transparent px-3.5 text-[15px] text-white placeholder-[#71717A] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-violet-500 active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <span>{t.home.promptSubmit}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>

          {/* Interactive Quick Starter Prompts */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#8E8E98] mr-1">{t.home.quickPromptsLabel}:</span>
            {t.home.quickPrompts.map((starter) => (
              <button
                key={starter}
                type="button"
                onClick={() => onStartChatWithPrompt(starter)}
                className="min-h-[40px] max-w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-2 text-left text-xs text-[#D4D4DC] transition-colors hover:border-violet-400/40 hover:bg-white/[0.08] hover:text-white active:scale-[0.98]"
              >
                <span className="block truncate max-w-[260px] sm:max-w-[320px]">{starter}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Daily 10-Credit Meter + Premium ₹99/month Row */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Daily 10 Credits */}
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium text-[#A1A1AA]">{t.home.dailyCreditsLabel}</p>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold tabular-nums text-white">
                {credits.remaining}/{credits.dailyLimit}
              </span>
              <span className="text-xs text-[#A1A1AA]">{t.home.creditsUnit}</span>
            </div>
            <p className="text-xs leading-relaxed text-[#8E8E98]">
              {credits.remaining > 0 ? t.home.creditsResetsDaily : t.home.creditsExhausted}
            </p>
          </div>

          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
            <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
              <circle
                cx="28"
                cy="28"
                r={ringRadius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="4"
              />
              <circle
                cx="28"
                cy="28"
                r={ringRadius}
                fill="none"
                stroke="#8B5CF6"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-300"
              />
            </svg>
            <span className="absolute font-mono text-xs font-semibold tabular-nums text-white">
              {credits.remaining}
            </span>
          </div>
        </div>

        {/* Premium ₹99/month Upgrade Surface */}
        <button
          type="button"
          onClick={onOpenPremium}
          className="group flex min-h-[104px] w-full items-center justify-between gap-4 rounded-2xl border border-violet-500/25 bg-[#111114] p-5 text-left transition-colors hover:border-violet-400/50 hover:bg-[#16151C] active:scale-[0.99]"
        >
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-violet-400">
              <Crown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.home.premiumPrice}</span>
            </div>
            <h2 className="text-base font-semibold text-white">{t.home.premiumTitle}</h2>
            <p className="text-xs leading-relaxed text-[#A1A1AA] line-clamp-2">
              {t.home.premiumSubtitle}
            </p>
          </div>

          <span className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-white/[0.1] bg-[#18181D] px-3.5 py-2 text-xs font-medium text-white transition-colors group-hover:border-violet-400/50 whitespace-nowrap shrink-0">
            <span>{t.home.premiumAction}</span>
            <ChevronRight className="h-4 w-4 text-violet-400" aria-hidden="true" />
          </span>
        </button>
      </section>

      {/* 5 Feature Cards */}
      <section aria-labelledby="workspace-features-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2
            id="workspace-features-heading"
            className="text-lg font-semibold tracking-tight text-white"
          >
            {t.home.workspaceHeading}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {featureCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={card.onClick}
                className={`group flex min-h-[144px] flex-col justify-between rounded-2xl border p-5 text-left transition-all active:scale-[0.99] ${
                  card.comingSoon
                    ? 'border-white/[0.06] bg-[#0D0D10] hover:border-white/[0.14]'
                    : 'border-white/[0.08] bg-[#111114] hover:border-violet-400/40 hover:bg-[#15151A]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                      card.comingSoon
                        ? 'bg-white/[0.05] text-[#8E8E98]'
                        : 'bg-violet-500/12 text-violet-300'
                    }`}
                    aria-hidden="true"
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <ChevronRight
                    className="h-5 w-5 text-[#52525B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#A1A1AA]"
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-5 space-y-1.5">
                  <h3 className="text-base font-semibold text-white">{card.title}</h3>
                  <p className="text-sm leading-relaxed text-[#A1A1AA]">{card.desc}</p>
                  <p
                    className={`pt-1 text-xs font-medium ${
                      card.comingSoon ? 'text-violet-400' : 'text-[#8E8E98]'
                    }`}
                  >
                    {card.meta}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
