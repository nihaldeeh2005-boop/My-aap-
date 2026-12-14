import type { ReactNode } from 'react';
import {
  FolderKanban,
  Home,
  Languages,
  MessageSquare,
  Sparkles,
  User,
} from 'lucide-react';
import type { AppTab, Language } from '../types';
import type { Translations } from '../i18n/translations';

interface AppShellProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  language: Language;
  onToggleLanguage: () => void;
  compactMode: boolean;
  t: Translations;
  children: ReactNode;
}

export function AppShell({
  activeTab,
  onTabChange,
  language,
  onToggleLanguage,
  compactMode,
  t,
  children,
}: AppShellProps) {
  const navItems: { id: AppTab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'chat', label: t.nav.chat, icon: MessageSquare },
    { id: 'create', label: t.nav.create, icon: Sparkles },
    { id: 'projects', label: t.nav.projects, icon: FolderKanban },
    { id: 'profile', label: t.nav.profile, icon: User },
  ];

  return (
    <div className="min-h-dvh bg-black text-[#F4F4F6] flex flex-col">
      {/* Sticky Top Header — Compact 52px on iPhone, 3-zone contract on desktop */}
      <header className="sticky top-0 z-30 h-[52px] md:h-16 border-b border-white/[0.08] bg-black/85 backdrop-blur-xl pt-safe">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onTabChange('home')}
            className="min-h-[44px] flex items-center text-[15px] md:text-base font-semibold tracking-[-0.01em] text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-85"
          >
            {t.brand}
          </button>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-violet-400"
                    />
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Language Switch */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label={
                language === 'hi'
                  ? 'Switch language to English'
                  : 'भाषा को हिन्दी में बदलें'
              }
              className="inline-flex min-h-[40px] md:min-h-[40px] items-center gap-2 rounded-xl border border-white/[0.12] bg-[#111114] px-3.5 py-2 text-xs md:text-sm font-medium text-[#F4F4F6] transition-colors hover:border-violet-400/50 hover:bg-[#18181D] active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <Languages className="h-4 w-4 text-violet-400" aria-hidden="true" />
              <span>{t.langToggleLabel}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Scrollable Canvas */}
      <main
        className={`mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 ${
          compactMode ? 'py-4 md:py-6' : 'py-6 md:py-10'
        } pb-28 md:pb-12`}
      >
        {children}
      </main>

      {/* Mobile iPhone-First Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/[0.08] bg-[#08080A]/92 backdrop-blur-xl pb-safe md:hidden"
      >
        <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl transition-colors active:scale-[0.96] ${
                  isActive ? 'text-violet-400' : 'text-[#8E8E98] hover:text-[#D4D4DC]'
                }`}
              >
                <Icon
                  className="h-[21px] w-[21px]"
                  strokeWidth={isActive ? 2.25 : 1.75}
                  aria-hidden="true"
                />
                <span className="max-w-[68px] truncate text-[11px] font-medium leading-none tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
