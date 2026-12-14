import { useCallback, useEffect, useState } from 'react';
import type {
  BackendStatus,
  ChatThread,
  DailyCreditsState,
  Language,
  ProjectCategory,
  SavedProject,
  UserProfile,
} from '../types';
import { fetchBackendStatus } from '../services/api';

const STORAGE_KEYS = {
  language: 'creator_hub_ai_lang_v1',
  profile: 'creator_hub_ai_profile_v1',
  credits: 'creator_hub_ai_credits_v1',
  threads: 'creator_hub_ai_threads_v1',
  projects: 'creator_hub_ai_projects_v1',
};

const DAILY_CREDIT_LIMIT = 10;

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

const DEFAULT_PROFILE: UserProfile = {
  displayName: 'निहाल',
  handle: '@nihal',
  bio: 'CREATOR HUB AI के संस्थापक और डिजिटल क्रिएटर',
  outputLanguage: 'match',
  compactMode: false,
};

export function useAppState() {
  const [language, setLanguageState] = useState<Language>(() => {
    const stored = safeReadJson<string>(STORAGE_KEYS.language, 'hi');
    return stored === 'en' ? 'en' : 'hi';
  });

  const [profile, setProfileState] = useState<UserProfile>(() =>
    safeReadJson<UserProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE)
  );

  const [credits, setCreditsState] = useState<DailyCreditsState>(() => {
    const today = getTodayKey();
    const stored = safeReadJson<DailyCreditsState | null>(STORAGE_KEYS.credits, null);
    if (!stored || stored.dateKey !== today) {
      return { dateKey: today, remaining: DAILY_CREDIT_LIMIT, dailyLimit: DAILY_CREDIT_LIMIT };
    }
    return {
      dateKey: today,
      remaining: Math.max(0, Math.min(DAILY_CREDIT_LIMIT, Number(stored.remaining) || 0)),
      dailyLimit: DAILY_CREDIT_LIMIT,
    };
  });

  const [threads, setThreadsState] = useState<ChatThread[]>(() =>
    safeReadJson<ChatThread[]>(STORAGE_KEYS.threads, [])
  );

  const [projects, setProjectsState] = useState<SavedProject[]>(() =>
    safeReadJson<SavedProject[]>(STORAGE_KEYS.projects, [])
  );

  const [backendStatus, setBackendStatus] = useState<BackendStatus>({
    loading: true,
    reachable: false,
    textAiReady: false,
    photoAnalysisReady: false,
    creatorToolsReady: false,
    imageAiReady: false,
    videoAiReady: false,
  });

  useEffect(() => {
    document.documentElement.lang = language;
    safeWriteJson(STORAGE_KEYS.language, language);
  }, [language]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.profile, profile);
  }, [profile]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.credits, credits);
  }, [credits]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.threads, threads);
  }, [threads]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.projects, projects);
  }, [projects]);

  useEffect(() => {
    let active = true;
    fetchBackendStatus().then((status) => {
      if (active) setBackendStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const refreshBackendStatus = useCallback(async () => {
    setBackendStatus((prev) => ({ ...prev, loading: true }));
    const next = await fetchBackendStatus();
    setBackendStatus(next);
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === 'hi' ? 'en' : 'hi'));
  }, []);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setProfileState((prev) => ({ ...prev, ...patch }));
  }, []);

  const consumeCredit = useCallback((amount = 1): boolean => {
    const today = getTodayKey();
    let consumed = false;
    setCreditsState((prev) => {
      const currentRemaining = prev.dateKey === today ? prev.remaining : DAILY_CREDIT_LIMIT;
      if (currentRemaining < amount) {
        consumed = false;
        return { dateKey: today, remaining: currentRemaining, dailyLimit: DAILY_CREDIT_LIMIT };
      }
      consumed = true;
      return {
        dateKey: today,
        remaining: currentRemaining - amount,
        dailyLimit: DAILY_CREDIT_LIMIT,
      };
    });
    return consumed;
  }, []);

  const saveProject = useCallback(
    (input: {
      title: string;
      category: ProjectCategory;
      content: string;
      meta?: string;
    }): SavedProject => {
      const now = new Date().toISOString();
      const project: SavedProject = {
        id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        title: input.title.trim(),
        category: input.category,
        content: input.content.trim(),
        meta: input.meta,
        createdAt: now,
        updatedAt: now,
      };
      setProjectsState((prev) => [project, ...prev]);
      return project;
    },
    []
  );

  const updateProject = useCallback((id: string, patch: { title: string; content: string }) => {
    const now = new Date().toISOString();
    setProjectsState((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, title: patch.title.trim(), content: patch.content.trim(), updatedAt: now }
          : item
      )
    );
  }, []);

  const deleteProject = useCallback((id: string) => {
    setProjectsState((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const upsertThread = useCallback((thread: ChatThread) => {
    setThreadsState((prev) => {
      const exists = prev.some((t) => t.id === thread.id);
      if (exists) {
        return [thread, ...prev.filter((t) => t.id !== thread.id)];
      }
      return [thread, ...prev];
    });
  }, []);

  const deleteThread = useCallback((id: string) => {
    setThreadsState((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearLocalData = useCallback(() => {
    setThreadsState([]);
    setProjectsState([]);
  }, []);

  const resolvedOutputLanguage: 'hi' | 'en' | 'hinglish' =
    profile.outputLanguage === 'match' ? language : profile.outputLanguage;

  return {
    language,
    setLanguage,
    toggleLanguage,
    profile,
    updateProfile,
    credits,
    consumeCredit,
    threads,
    upsertThread,
    deleteThread,
    projects,
    saveProject,
    updateProject,
    deleteProject,
    clearLocalData,
    backendStatus,
    refreshBackendStatus,
    resolvedOutputLanguage,
  };
}
