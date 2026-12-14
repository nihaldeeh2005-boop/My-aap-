import { useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  FolderKanban,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { Language, ProjectCategory, SavedProject } from '../types';
import type { Translations } from '../i18n/translations';

interface ProjectsViewProps {
  projects: SavedProject[];
  language: Language;
  onCreateProject: (title: string, category: ProjectCategory, content: string) => void;
  onUpdateProject: (id: string, patch: { title: string; content: string }) => void;
  onDeleteProject: (id: string) => void;
  t: Translations;
}

type FilterId = 'all' | ProjectCategory;

export function ProjectsView({
  projects,
  language,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
  t,
}: ProjectsViewProps) {
  const [filter, setFilter] = useState<FilterId>('all');
  const [query, setQuery] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<SavedProject | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (filter !== 'all' && p.category !== filter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        (p.meta?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [projects, filter, query]);

  const openCreateModal = () => {
    setEditingProject(null);
    setDraftTitle('');
    setDraftContent('');
    setEditorOpen(true);
  };

  const openEditModal = (project: SavedProject) => {
    setEditingProject(project);
    setDraftTitle(project.title);
    setDraftContent(project.content);
    setEditorOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftContent.trim()) return;
    if (editingProject) {
      onUpdateProject(editingProject.id, { title: draftTitle, content: draftContent });
    } else {
      onCreateProject(draftTitle, 'note', draftContent);
    }
    setEditorOpen(false);
  };

  const handleCopy = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
        day: 'numeric',
        month: 'short',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  const filters: { id: FilterId; label: string }[] = [
    { id: 'all', label: t.projects.filters.all },
    { id: 'chat', label: t.projects.filters.chat },
    { id: 'creator_tool', label: t.projects.filters.creator_tool },
    { id: 'photo_analysis', label: t.projects.filters.photo_analysis },
    { id: 'note', label: t.projects.filters.note },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Primary New Project Action */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {t.projects.title}
          </h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">{t.projects.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500 active:scale-[0.98] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t.projects.newProject}</span>
        </button>
      </div>

      {/* Search + Category Filter Tabs */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
            aria-hidden="true"
          />
          <label htmlFor="projects-search" className="sr-only">
            {t.projects.searchPlaceholder}
          </label>
          <input
            id="projects-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.projects.searchPlaceholder}
            className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#111114] pl-10 pr-4 text-sm text-white placeholder-[#71717A] focus:border-violet-400/60 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-xl border border-white/[0.08] bg-[#111114] p-1">
          {filters.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-violet-600 text-white'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Projects Grid or Empty State */}
      {projects.length === 0 ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.1] bg-[#0B0B0E] p-8 text-center">
          <FolderKanban className="h-8 w-8 text-[#52525B]" aria-hidden="true" />
          <h2 className="mt-4 text-base font-semibold text-white">
            {t.projects.emptyTitle}
          </h2>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#8E8E98]">
            {t.projects.emptyDesc}
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/[0.12] bg-[#141418] px-4 py-2 text-sm font-medium text-white hover:border-violet-400/50"
          >
            <Plus className="h-4 w-4 text-violet-400" />
            <span>{t.projects.newProject}</span>
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-8 text-center text-sm text-[#A1A1AA]">
          {t.projects.noResults}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <article
              key={project.id}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111114] p-5"
            >
              <div>
                <p className="text-xs text-[#8E8E98]">
                  <span>{t.projects.filters[project.category]}</span>
                  <span aria-hidden="true" className="mx-1.5">
                    ·
                  </span>
                  <span>{formatDate(project.updatedAt)}</span>
                  {project.meta ? (
                    <>
                      <span aria-hidden="true" className="mx-1.5">
                        ·
                      </span>
                      <span>{project.meta}</span>
                    </>
                  ) : null}
                </p>
                <h2 className="mt-2 text-base font-semibold text-white line-clamp-2">
                  {project.title}
                </h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#A1A1AA] line-clamp-5">
                  {project.content}
                </p>
              </div>

              {confirmDeleteId === project.id ? (
                <div className="mt-4 space-y-2.5 border-t border-white/[0.08] pt-3">
                  <p className="text-xs text-rose-300">{t.projects.confirmDelete}</p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteProject(project.id);
                        setConfirmDeleteId(null);
                      }}
                      className="min-h-[40px] rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white"
                    >
                      {t.projects.delete}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[40px] rounded-lg border border-white/[0.1] px-3 text-xs text-[#D4D4DC]"
                    >
                      {t.projects.cancel}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex items-center justify-between gap-1 border-t border-white/[0.08] pt-3">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void handleCopy(project.id, project.content)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-xs text-[#A1A1AA] hover:bg-white/[0.05] hover:text-white"
                    >
                      {copiedId === project.id ? (
                        <Check className="h-3.5 w-3.5 text-violet-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedId === project.id ? t.projects.copied : t.projects.copy}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(project)}
                      aria-label={t.projects.editModalTitle}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-[#A1A1AA] hover:bg-white/[0.05] hover:text-white"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(project.id)}
                    aria-label={t.projects.delete}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-[#8E8E98] hover:bg-white/[0.05] hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Project Modal */}
      {editorOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-editor-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
          onClick={() => setEditorOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-white/[0.1] bg-[#111114] p-6 pb-safe space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 id="project-editor-title" className="text-lg font-semibold text-white">
                {editingProject ? t.projects.editModalTitle : t.projects.createModalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label={t.projects.cancel}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#18181D] text-[#A1A1AA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="proj-title" className="block text-xs font-medium text-[#D4D4DC]">
                {t.projects.fieldTitle}
              </label>
              <input
                id="proj-title"
                type="text"
                required
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder={t.projects.fieldTitlePlaceholder}
                className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-black px-3.5 text-sm text-white placeholder-[#71717A] focus:border-violet-400/60 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="proj-content" className="block text-xs font-medium text-[#D4D4DC]">
                {t.projects.fieldContent}
              </label>
              <textarea
                id="proj-content"
                rows={6}
                required
                value={draftContent}
                onChange={(e) => setDraftContent(e.target.value)}
                placeholder={t.projects.fieldContentPlaceholder}
                className="w-full rounded-xl border border-white/[0.1] bg-black px-3.5 py-3 text-sm text-white placeholder-[#71717A] focus:border-violet-400/60 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="min-h-[48px] rounded-xl border border-white/[0.1] px-5 text-sm font-medium text-[#D4D4DC]"
              >
                {t.projects.cancel}
              </button>
              <button
                type="submit"
                className="min-h-[48px] rounded-xl bg-violet-600 px-6 text-sm font-semibold text-white hover:bg-violet-500"
              >
                {t.projects.save}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
