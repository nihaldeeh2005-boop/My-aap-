import { Check, CreditCard, Film, X } from 'lucide-react';
import type { Translations } from '../i18n/translations';

interface PremiumSheetProps {
  open: boolean;
  onClose: () => void;
  t: Translations;
}

export function PremiumSheet({ open, onClose, t }: PremiumSheetProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="premium-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-white/[0.1] bg-[#111114] p-6 pb-safe shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-violet-400">{t.modals.premium.price}</p>
            <h2
              id="premium-modal-title"
              className="mt-1 text-xl font-semibold tracking-tight text-white"
            >
              {t.modals.premium.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
              {t.modals.premium.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modals.premium.close}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#18181D] text-[#A1A1AA] transition-colors hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.08] bg-black/50 p-4">
            <h3 className="text-sm font-semibold text-[#D4D4DC]">
              {t.modals.premium.freeHeading}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#A1A1AA]">
              {t.modals.premium.freeItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#71717A]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-violet-500/30 bg-violet-950/15 p-4">
            <h3 className="text-sm font-semibold text-white">
              {t.modals.premium.proHeading}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#E4E4E7]">
              {t.modals.premium.proItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Honest payment integration notice — never simulates fake checkout */}
        <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#18181D] p-4">
          <div className="flex items-start gap-3">
            <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" aria-hidden="true" />
            <div>
              <h4 className="text-sm font-semibold text-white">
                {t.modals.premium.paymentSetupTitle}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                {t.modals.premium.paymentSetupDesc}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] w-full sm:w-auto rounded-xl bg-white px-6 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-[#E4E4E7] active:scale-[0.98] whitespace-nowrap"
          >
            {t.modals.premium.close}
          </button>
        </div>
      </div>
    </div>
  );
}

interface VideoComingSoonSheetProps {
  open: boolean;
  onClose: () => void;
  onOpenVideoTab: () => void;
  t: Translations;
}

export function VideoComingSoonSheet({
  open,
  onClose,
  onOpenVideoTab,
  t,
}: VideoComingSoonSheetProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-soon-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-white/[0.1] bg-[#111114] p-6 pb-safe shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-500/12 text-violet-300">
            <Film className="h-5 w-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modals.videoSoon.close}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-[#18181D] text-[#A1A1AA] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-xs font-medium text-violet-400">
          {t.modals.videoSoon.status}
        </p>
        <h2
          id="video-soon-title"
          className="mt-1 text-xl font-semibold tracking-tight text-white"
        >
          {t.modals.videoSoon.title}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
          {t.modals.videoSoon.desc}
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenVideoTab();
            }}
            className="min-h-[48px] rounded-xl border border-white/[0.12] bg-[#18181D] px-5 py-2.5 text-sm font-medium text-[#F4F4F6] transition-colors hover:bg-[#222229] whitespace-nowrap"
          >
            {t.modals.videoSoon.openStudio}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] rounded-xl bg-white px-6 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-[#E4E4E7] whitespace-nowrap"
          >
            {t.modals.videoSoon.close}
          </button>
        </div>
      </div>
    </div>
  );
}
