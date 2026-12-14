import { AlertCircle, RefreshCw, ServerOff } from 'lucide-react';
import type { Translations } from '../i18n/translations';

interface StateNoticeProps {
  variant: 'setup' | 'error' | 'credits';
  title?: string;
  description?: string;
  hint?: string;
  t: Translations;
  onRetry?: () => void;
  onUpgrade?: () => void;
}

export function StateNotice({
  variant,
  title,
  description,
  hint,
  t,
  onRetry,
  onUpgrade,
}: StateNoticeProps) {
  const isSetup = variant === 'setup';
  const isCredits = variant === 'credits';

  const resolvedTitle =
    title ??
    (isSetup
      ? t.states.setupTitle
      : isCredits
        ? t.states.creditsEmptyTitle
        : t.states.genericErrorTitle);

  const resolvedDesc =
    description ??
    (isSetup
      ? t.states.setupDesc
      : isCredits
        ? t.states.creditsEmptyDesc
        : '');

  const resolvedHint = hint ?? (isSetup ? t.states.setupHint : undefined);

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-white/[0.1] bg-[#111114] p-5 text-left"
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            isSetup
              ? 'bg-violet-500/12 text-violet-300'
              : isCredits
                ? 'bg-amber-500/12 text-amber-300'
                : 'bg-rose-500/12 text-rose-300'
          }`}
          aria-hidden="true"
        >
          {isSetup ? <ServerOff className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <h3 className="text-[15px] font-semibold leading-snug text-[#F4F4F6]">
            {resolvedTitle}
          </h3>
          {resolvedDesc ? (
            <p className="text-sm leading-relaxed text-[#A1A1AA]">{resolvedDesc}</p>
          ) : null}
          {resolvedHint ? (
            <p className="pt-1 text-xs leading-relaxed text-[#8E8E98]">{resolvedHint}</p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 pt-2.5">
            {onRetry ? (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/[0.12] bg-[#18181D] px-4 py-2 text-sm font-medium text-[#F4F4F6] transition-colors hover:border-white/[0.2] hover:bg-[#202027] active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <RefreshCw className="h-4 w-4" />
                <span>{t.states.retry}</span>
              </button>
            ) : null}

            {isCredits && onUpgrade ? (
              <button
                type="button"
                onClick={onUpgrade}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-violet-500 active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <span>{t.home.premiumAction}</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
