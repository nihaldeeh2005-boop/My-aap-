import { useState, type FormEvent } from 'react';
import {
  Check,
  Crown,
  RefreshCw,
  Smartphone,
  Trash2,
} from 'lucide-react';
import type {
  BackendStatus,
  DailyCreditsState,
  Language,
  OutputLanguagePref,
  UserProfile,
} from '../types';
import type { Translations } from '../i18n/translations';

const FOUNDER_EMBLEM_IMAGE = '/src/assets/images/founder_studio_emblem_1796730919885.jpg';

interface ProfileViewProps {
  profile: UserProfile;
  credits: DailyCreditsState;
  language: Language;
  backendStatus: BackendStatus;
  onSetLanguage: (lang: Language) => void;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onRefreshBackendStatus: () => void;
  onClearLocalData: () => void;
  onOpenPremium: () => void;
  t: Translations;
}

export function ProfileView({
  profile,
  credits,
  language,
  backendStatus,
  onSetLanguage,
  onUpdateProfile,
  onRefreshBackendStatus,
  onClearLocalData,
  onOpenPremium,
  t,
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.displayName);
  const [handleDraft, setHandleDraft] = useState(profile.handle);
  const [bioDraft, setBioDraft] = useState(profile.bio);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      displayName: nameDraft.trim() || t.founderName,
      handle: handleDraft.trim() || '@nihal',
      bio: bioDraft.trim(),
    });
    setEditing(false);
  };

  const outputLangOptions: { id: OutputLanguagePref; label: string }[] = [
    { id: 'match', label: t.profile.outputLangOptions.match },
    { id: 'hi', label: t.profile.outputLangOptions.hi },
    { id: 'en', label: t.profile.outputLangOptions.en },
    { id: 'hinglish', label: t.profile.outputLangOptions.hinglish },
  ];

  const serviceRows = [
    {
      label: t.profile.serviceText,
      status: backendStatus.loading
        ? t.profile.backendChecking
        : backendStatus.textAiReady
          ? t.profile.backendReady
          : t.profile.backendNeedsSetup,
      ready: backendStatus.textAiReady,
    },
    {
      label: t.profile.servicePhoto,
      status: backendStatus.loading
        ? t.profile.backendChecking
        : backendStatus.photoAnalysisReady
          ? t.profile.backendReady
          : t.profile.backendNeedsSetup,
      ready: backendStatus.photoAnalysisReady,
    },
    {
      label: t.profile.serviceTools,
      status: backendStatus.loading
        ? t.profile.backendChecking
        : backendStatus.creatorToolsReady
          ? t.profile.backendReady
          : t.profile.backendNeedsSetup,
      ready: backendStatus.creatorToolsReady,
    },
    {
      label: t.profile.serviceImage,
      status: t.profile.backendNeedsSetup,
      ready: false,
    },
    {
      label: t.profile.serviceVideo,
      status: t.profile.backendComingSoon,
      ready: false,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          {t.profile.title}
        </h1>
        <p className="mt-1 text-xs font-medium text-[#A1A1AA]">
          {t.profile.founderCredit}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Identity & Plan */}
        <div className="space-y-6 lg:col-span-5">
          {/* Profile Card */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#18181D]">
                  {!imgFailed ? (
                    <img
                      src={FOUNDER_EMBLEM_IMAGE}
                      alt="CREATOR HUB AI studio prism emblem"
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-lg font-semibold text-violet-300">
                      CH
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold text-white">
                    {profile.displayName}
                  </h2>
                  <p className="truncate text-xs text-violet-400">{profile.handle}</p>
                  {profile.bio ? (
                    <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                      {profile.bio}
                    </p>
                  ) : null}
                </div>
              </div>

              {!editing ? (
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(profile.displayName);
                    setHandleDraft(profile.handle);
                    setBioDraft(profile.bio);
                    setEditing(true);
                  }}
                  className="min-h-[40px] rounded-xl border border-white/[0.1] bg-[#18181D] px-3.5 text-xs font-medium text-white hover:border-violet-400/50 whitespace-nowrap shrink-0"
                >
                  {t.profile.editProfile}
                </button>
              ) : null}
            </div>

            {editing ? (
              <form onSubmit={handleSaveProfile} className="mt-5 space-y-3 border-t border-white/[0.08] pt-4">
                <div className="space-y-1">
                  <label htmlFor="prof-name" className="block text-xs text-[#A1A1AA]">
                    {t.profile.nameLabel}
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-black px-3.5 text-sm text-white focus:border-violet-400/60 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="prof-handle" className="block text-xs text-[#A1A1AA]">
                    {t.profile.handleLabel}
                  </label>
                  <input
                    id="prof-handle"
                    type="text"
                    value={handleDraft}
                    onChange={(e) => setHandleDraft(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-black px-3.5 text-sm text-white focus:border-violet-400/60 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="prof-bio" className="block text-xs text-[#A1A1AA]">
                    {t.profile.bioLabel}
                  </label>
                  <textarea
                    id="prof-bio"
                    rows={2}
                    value={bioDraft}
                    onChange={(e) => setBioDraft(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-black px-3.5 py-2.5 text-sm text-white focus:border-violet-400/60 focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="min-h-[44px] rounded-xl border border-white/[0.1] px-4 text-xs font-medium text-[#D4D4DC]"
                  >
                    {t.profile.cancel}
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] rounded-xl bg-violet-600 px-4 text-xs font-semibold text-white"
                  >
                    {t.profile.saveProfile}
                  </button>
                </div>
              </form>
            ) : null}
          </section>

          {/* Plan & Daily Credits */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#8E8E98]">{t.profile.planLabel}</p>
                <p className="mt-1 text-base font-semibold text-white">{t.profile.freePlan}</p>
              </div>
              <span className="font-mono text-lg font-semibold tabular-nums text-violet-400">
                {credits.remaining}/{credits.dailyLimit}
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenPremium}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
            >
              <Crown className="h-4 w-4" aria-hidden="true" />
              <span>{t.profile.upgradeButton}</span>
            </button>
          </section>

          {/* iPhone Run & Test Guide */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <Smartphone className="h-4 w-4 text-violet-400" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-white">
                {t.profile.iphoneGuideTitle}
              </h2>
            </div>
            <ol className="space-y-2 text-xs leading-relaxed text-[#A1A1AA]">
              {t.profile.iphoneGuideSteps.map((step, index) => (
                <li key={step} className="flex items-start gap-2">
                  <span className="font-mono text-violet-400 tabular-nums">{index + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Right Column: Settings, Language, Backend Capabilities & Data */}
        <div className="space-y-6 lg:col-span-7">
          {/* Preferences & Language */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5 space-y-5">
            <h2 className="text-base font-semibold text-white">
              {t.profile.settingsHeading}
            </h2>

            {/* App Language Switch */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-white/[0.06] pb-4">
              <div>
                <p className="text-sm font-medium text-white">{t.profile.languageLabel}</p>
                <p className="mt-0.5 text-xs text-[#8E8E98]">{t.profile.languageDesc}</p>
              </div>
              <div className="inline-flex rounded-xl border border-white/[0.1] bg-black p-1 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => onSetLanguage('hi')}
                  className={`min-h-[40px] rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                    language === 'hi'
                      ? 'bg-violet-600 text-white'
                      : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  हिन्दी
                </button>
                <button
                  type="button"
                  onClick={() => onSetLanguage('en')}
                  className={`min-h-[40px] rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                    language === 'en'
                      ? 'bg-violet-600 text-white'
                      : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            {/* AI Response Language */}
            <div className="space-y-2.5 border-b border-white/[0.06] pb-4">
              <p className="text-sm font-medium text-white">{t.profile.outputLangLabel}</p>
              <div className="grid grid-cols-2 gap-2">
                {outputLangOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateProfile({ outputLanguage: opt.id })}
                    className={`min-h-[44px] rounded-xl border px-3 text-xs font-medium transition-colors ${
                      profile.outputLanguage === opt.id
                        ? 'border-violet-400/60 bg-violet-500/15 text-white'
                        : 'border-white/[0.08] bg-[#18181D] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Compact Mode Toggle */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white">{t.profile.compactLabel}</p>
                <p className="mt-0.5 text-xs text-[#8E8E98]">{t.profile.compactDesc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={profile.compactMode}
                onClick={() => onUpdateProfile({ compactMode: !profile.compactMode })}
                className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors ${
                  profile.compactMode
                    ? 'border-violet-400/60 bg-violet-600'
                    : 'border-white/[0.15] bg-[#18181D]'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                    profile.compactMode ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </section>

          {/* Real Backend & API Capability Status */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-white">
                {t.profile.backendHeading}
              </h2>
              <button
                type="button"
                onClick={onRefreshBackendStatus}
                aria-label={t.states.retry}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#18181D] text-[#A1A1AA] hover:text-white"
              >
                <RefreshCw
                  className={`h-4 w-4 ${backendStatus.loading ? 'animate-spin' : ''}`}
                />
              </button>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {serviceRows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <span className="text-[#D4D4DC]">{row.label}</span>
                  <span
                    className={`text-xs font-medium whitespace-nowrap ${
                      row.ready ? 'text-violet-400' : 'text-[#8E8E98]'
                    }`}
                  >
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Local Data Controls */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5 space-y-3">
            <h2 className="text-base font-semibold text-white">{t.profile.dataHeading}</h2>

            {clearedNotice ? (
              <div className="flex items-center gap-2 text-xs text-violet-400">
                <Check className="h-4 w-4" />
                <span>{t.chat.saved}</span>
              </div>
            ) : null}

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/[0.1] bg-[#18181D] px-4 text-xs font-medium text-rose-300 hover:border-rose-400/40"
              >
                <Trash2 className="h-4 w-4" />
                <span>{t.profile.clearDataBtn}</span>
              </button>
            ) : (
              <div className="space-y-3 rounded-xl border border-rose-500/25 bg-rose-950/15 p-4">
                <p className="text-xs leading-relaxed text-rose-200">
                  {t.profile.clearDataConfirm}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearLocalData();
                      setConfirmClear(false);
                      setClearedNotice(true);
                      setTimeout(() => setClearedNotice(false), 2400);
                    }}
                    className="min-h-[44px] rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white"
                  >
                    {t.profile.clearDataAction}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="min-h-[44px] rounded-xl border border-white/[0.12] px-4 text-xs font-medium text-[#D4D4DC]"
                  >
                    {t.profile.cancel}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
