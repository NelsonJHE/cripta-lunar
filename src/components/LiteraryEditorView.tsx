import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bold,
  BookMarked,
  Bookmark,
  Building2,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  Feather,
  Gem,
  Italic,
  ListChecks,
  Lock,
  LockOpen,
  MapPin,
  PanelLeft,
  PanelLeftClose,
  Plus,
  Quote,
  Save,
  ScrollText,
  Search,
  SearchCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  StickyNote,
  Trash2,
  Underline,
  User,
  X,
} from 'lucide-react';
import { COVER_PRESETS } from '../data/initialLibrary';
import {
  Collection,
  DivisionKind,
  EmotionTone,
  ManuscriptData,
  ManuscriptDivision,
  PasswordLock,
  PlanningCard,
  PlanningCardType,
  Writing,
} from '../types/library';
import { FlourishDivider } from './Ornaments';
import { PasswordConfigModal } from './PasswordModals';
import { antesDeGuardar } from '../utils/persist';

/* -------------------------------------------------------------------------- */
/* Helpers & Constants                                                        */
/* -------------------------------------------------------------------------- */
const DIVISION_OPTIONS: {
  kind: DivisionKind;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { kind: 'parte', label: 'Parte', icon: BookMarked },
  { kind: 'seccion', label: 'Sección', icon: Bookmark },
  { kind: 'escena', label: 'Escena', icon: Feather },
  { kind: 'interludio', label: 'Interludio', icon: Sparkles },
];

const PLANNING_OPTIONS: {
  type: PlanningCardType;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { type: 'Personaje', icon: User },
  { type: 'Ubicación', icon: MapPin },
  { type: 'Ítem', icon: Gem },
  { type: 'Organización', icon: Building2 },
  { type: 'Evento', icon: CalendarClock },
  { type: 'Lore', icon: ScrollText },
  { type: 'Plan', icon: ListChecks },
  { type: 'Investigación', icon: SearchCheck },
  { type: 'Nota', icon: StickyNote },
];

const PLANNING_ICON_MAP: Record<PlanningCardType, React.ComponentType<{ className?: string }>> = {
  Personaje: User,
  Ubicación: MapPin,
  Ítem: Gem,
  Organización: Building2,
  Evento: CalendarClock,
  Lore: ScrollText,
  Plan: ListChecks,
  Investigación: SearchCheck,
  Nota: StickyNote,
};

const DIVISION_ICON_MAP: Record<DivisionKind, React.ComponentType<{ className?: string }>> = {
  parte: BookMarked,
  seccion: Bookmark,
  escena: Feather,
  interludio: Sparkles,
};

const DIVISION_LABEL_MAP: Record<DivisionKind, string> = {
  parte: 'Parte',
  seccion: 'Sección',
  escena: 'Escena',
  interludio: 'Interludio',
};

function htmlToPlainText(html: string): string {
  if (!html) return '';
  const preparado = html
    .replace(/<div class="ornamental-break"[^>]*>.*?<\/div>/gi, '\n✦ ❦ ✦\n')
    .replace(/<\/(p|div|blockquote|li|h[1-6])>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n');
  // DOMParser no ejecuta scripts ni manejadores (<img onerror>), a diferencia de innerHTML.
  const doc = new DOMParser().parseFromString(preparado, 'text/html');
  return (doc.body.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
}

export function plainTextToHtml(text: string): string {
  if (!text.trim()) return '';
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped
    .split(/\n{2,}/)
    .map((para) => `<p>${para.replace(/\n/g, '<br>')}</p>`)
    .join('');
}

export function serializeManuscriptToPlainText(data: ManuscriptData): string {
  const parts: string[] = [];
  const introText = htmlToPlainText(data.introHtml);
  if (introText) parts.push(introText);

  data.divisions.forEach((div) => {
    const title = div.title.trim();
    const header = title ? `— ${title} —` : '✦ · ✦';
    const body = htmlToPlainText(div.bodyHtml);
    parts.push(body ? `${header}\n\n${body}` : header);
  });

  return parts.join('\n\n').trim();
}

function countWordsInManuscript(data: ManuscriptData): number {
  const text = [
    htmlToPlainText(data.introHtml),
    ...data.divisions.map((d) => `${d.title} ${htmlToPlainText(d.bodyHtml)}`),
  ]
    .join(' ')
    .trim();
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

/* -------------------------------------------------------------------------- */
/* RichProseBlock — Caret-safe contentEditable prose block                    */
/* -------------------------------------------------------------------------- */
function RichProseBlock({
  blockId,
  initialHtml,
  placeholder,
  registerRef,
  onFocusBlock,
  onChangeHtml,
}: {
  blockId: string;
  initialHtml: string;
  placeholder: string;
  registerRef: (id: string, el: HTMLDivElement | null) => void;
  onFocusBlock: (id: string) => void;
  onChangeHtml: (html: string) => void;
}) {
  const localRef = useRef<HTMLDivElement | null>(null);
  const lastLoadedIdRef = useRef<string>('');

  useEffect(() => {
    if (!localRef.current) return;
    if (lastLoadedIdRef.current !== blockId) {
      localRef.current.innerHTML = initialHtml;
      lastLoadedIdRef.current = blockId;
    }
  }, [blockId, initialHtml]);

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  };

  return (
    <div
      ref={(el) => {
        localRef.current = el;
        registerRef(blockId, el);
      }}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-multiline="true"
      data-placeholder={placeholder}
      onFocus={() => onFocusBlock(blockId)}
      onInput={(e) => onChangeHtml(e.currentTarget.innerHTML)}
      onPaste={handlePaste}
      className="manuscript-prose font-literary text-[20px] leading-[1.82] text-[#221B1C] dark:text-[#EFE5D6] min-h-[120px] py-1"
    />
  );
}

/* -------------------------------------------------------------------------- */
/* LiteraryEditorView                                                         */
/* -------------------------------------------------------------------------- */
interface LiteraryEditorViewProps {
  writing: Writing;
  initialManuscript: ManuscriptData;
  collections: Collection[];
  emotionOptions: EmotionTone[];
  onBack: () => void;
  onPersistManuscriptLocal: (writingId: string, data: ManuscriptData) => void;
  onUpdatePasswordLock: (writingId: string, nextLock: PasswordLock | undefined) => void;
  onRelock: (writingId: string) => void;
  onSaveProject: (
    writingId: string,
    payload: {
      title: string;
      content: string;
      excerpt: string;
      isDraft: boolean;
      collectionId: string;
      categoryLabel: string;
      emotion: EmotionTone;
      isFavorite: boolean;
      coverImage?: string;
    },
    silent?: boolean
  ) => Promise<void>;
}

export function LiteraryEditorView({
  writing,
  initialManuscript,
  collections,
  emotionOptions,
  onBack,
  onPersistManuscriptLocal,
  onUpdatePasswordLock,
  onRelock,
  onSaveProject,
}: LiteraryEditorViewProps) {
  const [title, setTitle] = useState(writing.title);
  const [isDraft, setIsDraft] = useState(writing.isDraft);
  const [collectionId, setCollectionId] = useState(
    collections.some((c) => c.id === writing.collectionId)
      ? writing.collectionId
      : collections[0]?.id ?? ''
  );
  const [emotion, setEmotion] = useState<EmotionTone>(writing.emotion || emotionOptions[0] || 'Serenidad');
  const [isFavorite, setIsFavorite] = useState(writing.isFavorite);
  const [coverImage, setCoverImage] = useState(writing.coverImage || COVER_PRESETS[0].url);

  const [manuscript, setManuscript] = useState<ManuscriptData>(initialManuscript);

  // Explorer & View state
  const [explorerOpen, setExplorerOpen] = useState(true);
  const [mobileExplorerOpen, setMobileExplorerOpen] = useState(false);
  const [projectSearch, setProjectSearch] = useState('');
  const [writingSectionOpen, setWritingSectionOpen] = useState(true);
  const [planningSectionOpen, setPlanningSectionOpen] = useState(true);

  const [showAddDivisionMenu, setShowAddDivisionMenu] = useState(false);
  const [pendingDivisionKind, setPendingDivisionKind] = useState<DivisionKind | null>(null);
  const [pendingDivisionTitle, setPendingDivisionTitle] = useState('');

  const [showAddPlanningMenu, setShowAddPlanningMenu] = useState(false);
  const [activePlanningCardId, setActivePlanningCardId] = useState<string | null>(null);
  const [confirmDeleteCardId, setConfirmDeleteCardId] = useState<string | null>(null);

  const [metadataOpen, setMetadataOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  // Sync / Dirty state
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedLabel, setLastSavedLabel] = useState<string>('Al día');

  // Refs for smooth scroll & focusing divisions
  const proseRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const divisionWrapperRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const activeProseKeyRef = useRef<string>('intro');
  const divisionMenuRef = useRef<HTMLDivElement | null>(null);
  const planningMenuRef = useRef<HTMLDivElement | null>(null);
  const metadataMenuRef = useRef<HTMLDivElement | null>(null);

  // Reset local editor state only when switching to a different writing project
  useEffect(() => {
    setTitle(writing.title);
    setIsDraft(writing.isDraft);
    setCollectionId(
      collections.some((c) => c.id === writing.collectionId)
        ? writing.collectionId
        : collections[0]?.id ?? ''
    );
    setEmotion(writing.emotion || emotionOptions[0] || 'Serenidad');
    setIsFavorite(writing.isFavorite);
    setCoverImage(writing.coverImage || COVER_PRESETS[0].url);
    setManuscript(initialManuscript);
    setActivePlanningCardId(null);
    setIsDirty(false);
    setLastSavedLabel('Al día');
  }, [writing.id]); // intentionally keyed on writing.id only

  // Close popovers on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (divisionMenuRef.current && !divisionMenuRef.current.contains(target)) {
        setShowAddDivisionMenu(false);
      }
      if (planningMenuRef.current && !planningMenuRef.current.contains(target)) {
        setShowAddPlanningMenu(false);
      }
      if (metadataMenuRef.current && !metadataMenuRef.current.contains(target)) {
        setMetadataOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Debounced local persistence of full manuscript structure & planning cards
  useEffect(() => {
    const timer = setTimeout(() => {
      onPersistManuscriptLocal(writing.id, manuscript);
    }, 350);
    return () => clearTimeout(timer);
  }, [writing.id, manuscript, onPersistManuscriptLocal]);

  const singularCategory = useCallback(
    (colId: string) => {
      const col = collections.find((c) => c.id === colId);
      const name = col?.name;
      if (!name) return 'Escrito';
      if (name === 'Poemas') return 'Poema';
      if (name === 'Relatos') return 'Relato';
      if (name === 'Reflexiones') return 'Reflexión';
      if (name === 'Ensayos') return 'Ensayo';
      return name;
    },
    [collections]
  );

  const performSave = useCallback(
    async (silent: boolean, draftOverride?: boolean) => {
      const cleanTitle = title.trim() || 'Sin título';
      const plainContent = serializeManuscriptToPlainText(manuscript);
      const firstLine =
        plainContent
          .split('\n')
          .find((l) => l.trim().length > 0)
          ?.trim()
          .slice(0, 145) || 'Manuscrito en blanco.';

      setIsSaving(true);
      try {
        await onSaveProject(
          writing.id,
          {
            title: cleanTitle,
            content: plainContent,
            excerpt: firstLine,
            isDraft: draftOverride ?? isDraft,
            collectionId,
            categoryLabel: singularCategory(collectionId),
            emotion,
            isFavorite,
            coverImage,
          },
          silent
        );
        setIsDirty(false);
        const now = new Date().toLocaleTimeString('es-ES', {
          hour: '2-digit',
          minute: '2-digit',
        });
        setLastSavedLabel(`Guardado · ${now}`);
      } finally {
        setIsSaving(false);
      }
    },
    [
      title,
      manuscript,
      isDraft,
      collectionId,
      singularCategory,
      emotion,
      isFavorite,
      coverImage,
      onSaveProject,
      writing.id,
    ]
  );

  // Guardado en este navegador poco después de dejar de escribir.
  useEffect(() => {
    if (!isDirty) return;
    const t = setTimeout(() => void performSave(true), 600);
    return () => clearTimeout(t);
  }, [isDirty, performSave]);

  // Y al instante si se guarda en Drive.
  useEffect(
    () => antesDeGuardar(() => {
      onPersistManuscriptLocal(writing.id, manuscript);
      if (isDirty) void performSave(true);
    }),
    [writing.id, manuscript, isDirty, performSave, onPersistManuscriptLocal]
  );

  const handleBackClick = async () => {
    onPersistManuscriptLocal(writing.id, manuscript);
    if (isDirty) {
      await performSave(true);
    }
    onBack();
  };

  const handleToggleDraftStatus = () => {
    const nextDraft = !isDraft;
    setIsDraft(nextDraft);
    void performSave(true, nextDraft);
  };

  /* -------------------- Division & Formatting Actions -------------------- */
  const registerProseRef = useCallback((id: string, el: HTMLDivElement | null) => {
    proseRefs.current[id] = el;
  }, []);

  const handleFocusBlock = useCallback((id: string) => {
    activeProseKeyRef.current = id;
  }, []);

  const ensureActiveProseFocus = (): HTMLDivElement | null => {
    const key = activeProseKeyRef.current;
    const target = proseRefs.current[key] ?? proseRefs.current.intro ?? null;
    if (target && document.activeElement !== target) {
      target.focus();
    }
    return target;
  };

  const applyFormat = (command: 'bold' | 'italic' | 'underline') => {
    const target = ensureActiveProseFocus();
    if (!target) return;
    document.execCommand(command, false);
    if (activeProseKeyRef.current === 'intro') {
      setManuscript((prev) => ({ ...prev, introHtml: target.innerHTML }));
    } else {
      const divId = activeProseKeyRef.current;
      setManuscript((prev) => ({
        ...prev,
        divisions: prev.divisions.map((d) =>
          d.id === divId ? { ...d, bodyHtml: target.innerHTML } : d
        ),
      }));
    }
    setIsDirty(true);
  };

  const applyBlockquote = () => {
    const target = ensureActiveProseFocus();
    if (!target) return;
    const sel = window.getSelection();
    let insideQuote = false;
    if (sel && sel.anchorNode) {
      let node: Node | null = sel.anchorNode;
      while (node && node !== target) {
        if (node.nodeName === 'BLOCKQUOTE') {
          insideQuote = true;
          break;
        }
        node = node.parentNode;
      }
    }
    document.execCommand('formatBlock', false, insideQuote ? 'P' : 'BLOCKQUOTE');
    if (activeProseKeyRef.current === 'intro') {
      setManuscript((prev) => ({ ...prev, introHtml: target.innerHTML }));
    } else {
      const divId = activeProseKeyRef.current;
      setManuscript((prev) => ({
        ...prev,
        divisions: prev.divisions.map((d) =>
          d.id === divId ? { ...d, bodyHtml: target.innerHTML } : d
        ),
      }));
    }
    setIsDirty(true);
  };

  const insertOrnamentalBreak = () => {
    const target = ensureActiveProseFocus();
    if (!target) return;
    const html =
      '<div class="ornamental-break" contenteditable="false">✦ ❦ ✦</div><p><br></p>';
    document.execCommand('insertHTML', false, html);
    if (activeProseKeyRef.current === 'intro') {
      setManuscript((prev) => ({ ...prev, introHtml: target.innerHTML }));
    } else {
      const divId = activeProseKeyRef.current;
      setManuscript((prev) => ({
        ...prev,
        divisions: prev.divisions.map((d) =>
          d.id === divId ? { ...d, bodyHtml: target.innerHTML } : d
        ),
      }));
    }
    setIsDirty(true);
  };

  const handleConfirmAddDivision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingDivisionKind) return;
    const newId = `div-${Date.now()}`;
    const newDivision: ManuscriptDivision = {
      id: newId,
      kind: pendingDivisionKind,
      title: pendingDivisionTitle.trim(),
      bodyHtml: '',
    };

    setManuscript((prev) => {
      const activeIdx = prev.divisions.findIndex((d) => d.id === activeProseKeyRef.current);
      if (activeIdx >= 0) {
        const next = [...prev.divisions];
        next.splice(activeIdx + 1, 0, newDivision);
        return { ...prev, divisions: next };
      }
      return { ...prev, divisions: [...prev.divisions, newDivision] };
    });

    setPendingDivisionKind(null);
    setPendingDivisionTitle('');
    setWritingSectionOpen(true);
    setActivePlanningCardId(null);
    setIsDirty(true);

    setTimeout(() => {
      divisionWrapperRefs.current[newId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      proseRefs.current[newId]?.focus();
    }, 80);
  };

  const handleFocusDivision = (divisionId: string) => {
    setActivePlanningCardId(null);
    setMobileExplorerOpen(false);
    setTimeout(() => {
      divisionWrapperRefs.current[divisionId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      proseRefs.current[divisionId]?.focus();
    }, 60);
  };

  const handleUpdateDivisionTitle = (divisionId: string, newTitle: string) => {
    setManuscript((prev) => ({
      ...prev,
      divisions: prev.divisions.map((d) =>
        d.id === divisionId ? { ...d, title: newTitle } : d
      ),
    }));
    setIsDirty(true);
  };

  const handleRemoveDivision = (divisionId: string) => {
    setManuscript((prev) => {
      const target = prev.divisions.find((d) => d.id === divisionId);
      const idx = prev.divisions.findIndex((d) => d.id === divisionId);
      const remaining = prev.divisions.filter((d) => d.id !== divisionId);
      // Preserve any prose inside the removed division by merging into previous segment
      if (target && htmlToPlainText(target.bodyHtml)) {
        if (idx > 0 && remaining[idx - 1]) {
          remaining[idx - 1] = {
            ...remaining[idx - 1],
            bodyHtml: `${remaining[idx - 1].bodyHtml}${target.bodyHtml}`,
          };
        } else {
          return {
            ...prev,
            introHtml: `${prev.introHtml}${target.bodyHtml}`,
            divisions: remaining,
          };
        }
      }
      return { ...prev, divisions: remaining };
    });
    setIsDirty(true);
  };

  /* -------------------- Planning Card Actions -------------------- */
  const handleCreatePlanningCard = (type: PlanningCardType) => {
    const newId = `plan-${Date.now()}`;
    const card: PlanningCard = {
      id: newId,
      type,
      name: `Nuevo ${type.toLowerCase()}`,
      notes: '',
      updatedAt: 'Ahora',
    };
    setManuscript((prev) => ({
      ...prev,
      planningCards: [...prev.planningCards, card],
    }));
    setShowAddPlanningMenu(false);
    setPlanningSectionOpen(true);
    setActivePlanningCardId(newId);
    setMobileExplorerOpen(false);
  };

  const handleUpdatePlanningCard = (
    cardId: string,
    patch: Partial<Pick<PlanningCard, 'name' | 'type' | 'notes'>>
  ) => {
    setManuscript((prev) => ({
      ...prev,
      planningCards: prev.planningCards.map((c) =>
        c.id === cardId ? { ...c, ...patch, updatedAt: 'Editado' } : c
      ),
    }));
  };

  const handleDeletePlanningCard = (cardId: string) => {
    setManuscript((prev) => ({
      ...prev,
      planningCards: prev.planningCards.filter((c) => c.id !== cardId),
    }));
    if (activePlanningCardId === cardId) {
      setActivePlanningCardId(null);
    }
    setConfirmDeleteCardId(null);
  };

  /* -------------------- Filtered Explorer Items & Stats -------------------- */
  const searchLower = projectSearch.trim().toLowerCase();

  const filteredDivisions = useMemo(() => {
    if (!searchLower) return manuscript.divisions;
    return manuscript.divisions.filter(
      (d) =>
        d.title.toLowerCase().includes(searchLower) ||
        DIVISION_LABEL_MAP[d.kind].toLowerCase().includes(searchLower)
    );
  }, [manuscript.divisions, searchLower]);

  const filteredPlanningCards = useMemo(() => {
    if (!searchLower) return manuscript.planningCards;
    return manuscript.planningCards.filter(
      (c) =>
        c.name.toLowerCase().includes(searchLower) ||
        c.type.toLowerCase().includes(searchLower) ||
        c.notes.toLowerCase().includes(searchLower)
    );
  }, [manuscript.planningCards, searchLower]);

  const activePlanningCard =
    manuscript.planningCards.find((c) => c.id === activePlanningCardId) ?? null;

  const wordCount = useMemo(() => countWordsInManuscript(manuscript), [manuscript]);

  /* -------------------- Explorer Panel Content -------------------- */
  const explorerContent = (
    <div className="h-full flex flex-col bg-[#EFE4D1]/70 dark:bg-[#191012] border-r border-[#D8CBB8] dark:border-[#362426] select-none">
      {/* A. Buscador del proyecto */}
      <div className="p-3 border-b border-[#DFD2BE] dark:border-[#362426]">
        <div className="relative">
          <Search
            className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#7D685E] dark:text-[#A39080] pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={projectSearch}
            onChange={(e) => setProjectSearch(e.target.value)}
            placeholder="Buscar en el proyecto..."
            aria-label="Buscar en el proyecto"
            className="w-full h-8 pl-8 pr-7 rounded-lg text-xs bg-[#FAF6EF] dark:bg-[#140D0E] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F3ECE1] placeholder:text-[#8E7A70] dark:placeholder:text-[#7E6B5E] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#8D6838]/40"
          />
          {projectSearch && (
            <button
              type="button"
              onClick={() => setProjectSearch('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7D685E] hover:text-[#2B1B18] dark:hover:text-[#F3ECE1] cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-4">
        {/* B. SECCIÓN «ESCRITURA» */}
        <div>
          <div className="relative flex items-center justify-between px-1.5 py-1">
            <button
              type="button"
              onClick={() => setWritingSectionOpen((v) => !v)}
              className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5C4740] dark:text-[#C8B7A4] hover:text-[#2B1B18] dark:hover:text-[#F3ECE1] cursor-pointer"
            >
              {writingSectionOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
              <span>Escritura</span>
            </button>

            <div className="relative" ref={divisionMenuRef}>
              <button
                type="button"
                onClick={() => setShowAddDivisionMenu((v) => !v)}
                title="Añadir división al manuscrito"
                aria-label="Añadir división de escritura"
                className="p-1 rounded-md text-[#6A1821] dark:text-[#D4AF74] hover:bg-[#E5D5BC]/75 dark:hover:bg-[#2B1C1F] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>

              {showAddDivisionMenu && (
                <div className="absolute right-0 mt-1 w-40 rounded-xl border border-[#D8CBB8] dark:border-[#473134] bg-[#FAF6EF] dark:bg-[#221618] shadow-lg py-1 z-30">
                  {DIVISION_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.kind}
                        type="button"
                        onClick={() => {
                          setPendingDivisionKind(opt.kind);
                          setPendingDivisionTitle('');
                          setShowAddDivisionMenu(false);
                          setWritingSectionOpen(true);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-[#2B1B18] dark:text-[#F3ECE1] hover:bg-[#EFE3CF] dark:hover:bg-[#312023] cursor-pointer"
                      >
                        <Icon className="w-3.5 h-3.5 text-[#6A1821] dark:text-[#C89E62]" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {pendingDivisionKind && (
            <form
              onSubmit={handleConfirmAddDivision}
              className="mt-1.5 mb-2 p-2.5 rounded-lg border border-[#D8CBB8] dark:border-[#473134] bg-[#FAF6EF] dark:bg-[#1E1416] space-y-2"
            >
              <p className="text-[11px] font-medium text-[#6A1821] dark:text-[#D4AF74]">
                Nueva {DIVISION_LABEL_MAP[pendingDivisionKind]}
              </p>
              <input
                type="text"
                autoFocus
                value={pendingDivisionTitle}
                onChange={(e) => setPendingDivisionTitle(e.target.value)}
                placeholder="Título (o deja vacío)..."
                className="w-full h-8 px-2.5 rounded text-xs bg-[#F3ECE1] dark:bg-[#140D0E] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F3ECE1] focus:outline-none"
              />
              <div className="flex items-center gap-1.5">
                <button
                  type="submit"
                  className="px-2.5 py-1 rounded text-[11px] font-medium bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF] cursor-pointer"
                >
                  Insertar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPendingDivisionKind(null);
                    setPendingDivisionTitle('');
                  }}
                  className="px-2 py-1 text-[11px] text-[#7D685E] dark:text-[#A39080] hover:underline cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          {(writingSectionOpen || searchLower) && (
            <div className="mt-1 space-y-0.5">
              {/* Entrada raíz del manuscrito */}
              {!searchLower && (
                <button
                  type="button"
                  onClick={() => {
                    setActivePlanningCardId(null);
                    setMobileExplorerOpen(false);
                    setTimeout(() => {
                      proseRefs.current.intro?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                      proseRefs.current.intro?.focus();
                    }, 40);
                  }}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                    !activePlanningCardId
                      ? 'bg-[#FAF6EF] dark:bg-[#281A1D] text-[#2B1B18] dark:text-[#F3ECE1] font-medium shadow-2xs'
                      : 'text-[#5C4740] dark:text-[#B8A595] hover:bg-[#FAF6EF]/60 dark:hover:bg-[#211517]'
                  }`}
                >
                  <Feather className="w-3.5 h-3.5 text-[#6A1821] dark:text-[#C89E62] shrink-0" />
                  <span className="truncate">Manuscrito completo</span>
                </button>
              )}

              {filteredDivisions.length === 0 && searchLower ? (
                <p className="px-2.5 py-1.5 text-[11px] text-[#8E7A70] dark:text-[#7E6B5E] italic">
                  Sin coincidencias en escritura.
                </p>
              ) : (
                filteredDivisions.map((div) => {
                  const Icon = DIVISION_ICON_MAP[div.kind];
                  const hierarchyClass =
                    div.kind === 'parte'
                      ? 'pl-2.5 font-literary font-semibold text-[14px]'
                      : div.kind === 'seccion'
                        ? 'pl-4 font-literary font-medium text-[13.5px]'
                        : div.kind === 'escena'
                          ? 'pl-6 text-[12.5px]'
                          : 'pl-4 font-literary italic text-[13.5px]';

                  return (
                    <button
                      key={div.id}
                      type="button"
                      onClick={() => handleFocusDivision(div.id)}
                      className={`w-full flex items-center gap-2 pr-2.5 py-1.5 rounded-lg text-left text-[#4A3530] dark:text-[#DFCFBA] hover:bg-[#FAF6EF] dark:hover:bg-[#26191B] transition-colors cursor-pointer ${hierarchyClass}`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0 text-[#8E735B] dark:text-[#C89E62]" />
                      <span className="truncate">
                        {div.title.trim() ? (
                          div.title
                        ) : (
                          <span className="italic opacity-65">
                            ({DIVISION_LABEL_MAP[div.kind]})
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        <div className="border-t border-[#DFD2BE]/80 dark:border-[#362426]" />

        {/* C. SECCIÓN «PLANIFICACIÓN» */}
        <div>
          <div className="relative flex items-center justify-between px-1.5 py-1">
            <button
              type="button"
              onClick={() => setPlanningSectionOpen((v) => !v)}
              className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5C4740] dark:text-[#C8B7A4] hover:text-[#2B1B18] dark:hover:text-[#F3ECE1] cursor-pointer"
            >
              {planningSectionOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
              <span>Planificación</span>
            </button>

            <div className="relative" ref={planningMenuRef}>
              <button
                type="button"
                onClick={() => setShowAddPlanningMenu((v) => !v)}
                title="Añadir ficha de planificación"
                aria-label="Añadir ficha de planificación"
                className="p-1 rounded-md text-[#6A1821] dark:text-[#D4AF74] hover:bg-[#E5D5BC]/75 dark:hover:bg-[#2B1C1F] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>

              {showAddPlanningMenu && (
                <div className="absolute right-0 mt-1 w-44 rounded-xl border border-[#D8CBB8] dark:border-[#473134] bg-[#FAF6EF] dark:bg-[#221618] shadow-lg py-1 z-30">
                  {PLANNING_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.type}
                        type="button"
                        onClick={() => handleCreatePlanningCard(opt.type)}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-[#2B1B18] dark:text-[#F3ECE1] hover:bg-[#EFE3CF] dark:hover:bg-[#312023] cursor-pointer"
                      >
                        <Icon className="w-3.5 h-3.5 text-[#6A1821] dark:text-[#C89E62]" />
                        <span>{opt.type}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {(planningSectionOpen || searchLower) && (
            <div className="mt-1 space-y-0.5">
              {filteredPlanningCards.length === 0 ? (
                <p className="px-2.5 py-1.5 text-[11px] text-[#8E7A70] dark:text-[#7E6B5E] italic">
                  {searchLower
                    ? 'Sin coincidencias en planificación.'
                    : 'Crea fichas independientes con +'}
                </p>
              ) : (
                filteredPlanningCards.map((card) => {
                  const Icon = PLANNING_ICON_MAP[card.type] ?? StickyNote;
                  const active = activePlanningCardId === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        setActivePlanningCardId(card.id);
                        setConfirmDeleteCardId(null);
                        setMobileExplorerOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FAF6EF] dark:bg-[#281A1D] text-[#2B1B18] dark:text-[#F3ECE1] shadow-2xs'
                          : 'text-[#5C4740] dark:text-[#B8A595] hover:bg-[#FAF6EF]/60 dark:hover:bg-[#211517]'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Icon className="w-3.5 h-3.5 shrink-0 text-[#6A1821] dark:text-[#C89E62]" />
                        <span className="text-xs truncate">
                          {card.name.trim() || 'Ficha sin nombre'}
                        </span>
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#E6D7C1]/70 dark:bg-[#2B1C1F] text-[#6B574E] dark:text-[#A39080] shrink-0">
                        {card.type}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-66px)] -mx-4 sm:-mx-7 -mt-5 overflow-hidden">
      {/* Discrete Editor Top Bar */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-6 py-2.5 border-b border-[#D8CBB8]/80 dark:border-[#3B282A] bg-[#F7F0E5] dark:bg-[#170F11]">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => void handleBackClick()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D8CBB8] dark:border-[#473134] paper-surface text-xs font-medium text-[#4A3530] dark:text-[#DFCFBA] hover:border-[#BFA88B] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Volver a la biblioteca</span>
            <span className="sm:hidden">Volver</span>
          </button>

          {/* Desktop explorer collapse & mobile explorer drawer trigger */}
          <button
            type="button"
            onClick={() => setExplorerOpen((v) => !v)}
            title={explorerOpen ? 'Ocultar explorador' : 'Mostrar explorador'}
            aria-label={explorerOpen ? 'Ocultar explorador' : 'Mostrar explorador'}
            className="hidden lg:inline-flex p-1.5 rounded-lg border border-[#D8CBB8] dark:border-[#473134] text-[#5C4740] dark:text-[#C8B7A4] hover:bg-[#EFE3CF] dark:hover:bg-[#2A1C1F] cursor-pointer shrink-0"
          >
            {explorerOpen ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeft className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileExplorerOpen(true)}
            aria-label="Abrir explorador del proyecto"
            className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D8CBB8] dark:border-[#473134] text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] cursor-pointer shrink-0"
          >
            <PanelLeft className="w-3.5 h-3.5" />
            Proyecto
          </button>

          {/* Editable Title */}
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setIsDirty(true);
            }}
            placeholder="Título del escrito..."
            aria-label="Título del escrito"
            className="min-w-[120px] flex-1 max-w-md px-2 py-1 rounded bg-transparent font-literary text-xl sm:text-2xl font-semibold text-[#2B1B18] dark:text-[#F3ECE1] placeholder:text-[#9C8879] focus:outline-none focus:bg-[#FAF6EF]/70 dark:focus:bg-[#231719]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Status Badge (Borrador / Publicado) */}
          <button
            type="button"
            onClick={handleToggleDraftStatus}
            title="Haz clic para cambiar entre Borrador y Publicado"
            className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium border transition-colors cursor-pointer ${
              isDraft
                ? 'border-[#B48A4E]/50 bg-[#F4EAD7] dark:bg-[#2E2019] text-[#7A5622] dark:text-[#E2B77D]'
                : 'border-[#68856B]/50 bg-[#E6EFE7] dark:bg-[#19281D] text-[#3B593F] dark:text-[#9BC09F]'
            }`}
          >
            {isDraft ? 'Borrador' : 'Publicado'}
          </button>

          {/* Password Protection Control */}
          <button
            type="button"
            onClick={() => setPasswordModalOpen(true)}
            title={
              writing.passwordLock
                ? 'Cambiar o quitar contraseña'
                : 'Proteger escrito con contraseña'
            }
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              writing.passwordLock
                ? 'border-[#B48A4E]/55 bg-[#F4EAD7] dark:bg-[#312119] text-[#7A5622] dark:text-[#E2B77D]'
                : 'border-[#D8CBB8] dark:border-[#473134] text-[#5C4740] dark:text-[#C8B7A4] hover:bg-[#EFE3CF] dark:hover:bg-[#2A1C1F]'
            }`}
          >
            {writing.passwordLock ? (
              <Lock className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <LockOpen className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="hidden md:inline">
              {writing.passwordLock ? 'Protegido' : 'Proteger con contraseña'}
            </span>
          </button>

          {writing.passwordLock && (
            <button
              type="button"
              onClick={async () => {
                onPersistManuscriptLocal(writing.id, manuscript);
                if (isDirty) {
                  await performSave(true);
                }
                onRelock(writing.id);
              }}
              title="Volver a bloquear este escrito ahora"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D8CBB8] dark:border-[#473134] text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] hover:bg-[#EFE3CF] dark:hover:bg-[#2A1C1F] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Volver a bloquear</span>
            </button>
          )}

          {/* Word Counter */}
          <span className="text-xs text-[#7D685E] dark:text-[#A39080] tabular-nums px-1.5">
            {wordCount} {wordCount === 1 ? 'palabra' : 'palabras'}
          </span>

          {/* Sync Status + Manual Save */}
          <span className="hidden md:inline text-[11px] text-[#8E7A70] dark:text-[#988477]">
            {isSaving ? 'Guardando...' : isDirty ? 'Cambios sin guardar' : lastSavedLabel}
          </span>

          <button
            type="button"
            onClick={() => { void performSave(false); window.dispatchEvent(new Event('cripta:guardar')); }}
            disabled={isSaving}
            title="Guardar ahora"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF] text-xs font-medium hover:opacity-92 disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Guardar</span>
          </button>

          {/* Discreet Metadata Popover (Colección, Emoción, Favorito, Portada) */}
          <div className="relative" ref={metadataMenuRef}>
            <button
              type="button"
              onClick={() => setMetadataOpen((v) => !v)}
              title="Ficha del escrito"
              aria-label="Ficha y opciones del escrito"
              className="p-1.5 rounded-lg border border-[#D8CBB8] dark:border-[#473134] text-[#5C4740] dark:text-[#C8B7A4] hover:bg-[#EFE3CF] dark:hover:bg-[#2A1C1F] cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            {metadataOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#D8CBB8] dark:border-[#473134] bg-[#FAF6EF] dark:bg-[#201517] shadow-xl p-4 z-40 space-y-3.5">
                <div className="flex items-center justify-between border-b border-[#E5D8C5] dark:border-[#372528] pb-2">
                  <span className="font-literary text-lg font-semibold">Ficha editorial</span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsFavorite((f) => !f);
                      setIsDirty(true);
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs border cursor-pointer ${
                      isFavorite
                        ? 'border-[#B48A4E]/50 bg-[#F4EAD7] dark:bg-[#312119] text-[#7A5622] dark:text-[#E2B77D]'
                        : 'border-[#D8CBB8] dark:border-[#473134] text-[#5C4740] dark:text-[#C8B7A4]'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
                    Favorito
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1">
                    Colección
                  </label>
                  <select
                    value={collectionId}
                    onChange={(e) => {
                      setCollectionId(e.target.value);
                      setIsDirty(true);
                    }}
                    className="w-full h-9 px-2.5 rounded-lg text-xs bg-[#F3ECE1] dark:bg-[#170F11] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F3ECE1]"
                  >
                    {collections.length === 0 && <option value="">Sin colección</option>}
                    {collections.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1">
                    Tono emocional
                  </label>
                  <select
                    value={emotion}
                    onChange={(e) => {
                      setEmotion(e.target.value as EmotionTone);
                      setIsDirty(true);
                    }}
                    className="w-full h-9 px-2.5 rounded-lg text-xs bg-[#F3ECE1] dark:bg-[#170F11] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F3ECE1]"
                  >
                    {(emotionOptions.includes(emotion)
                      ? emotionOptions
                      : [emotion, ...emotionOptions]
                    ).map((em) => (
                      <option key={em} value={em}>
                        {em}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1.5">
                    Ilustración
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {COVER_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setCoverImage(preset.url);
                          setIsDirty(true);
                        }}
                        className={`rounded-lg overflow-hidden border text-left cursor-pointer ${
                          coverImage === preset.url
                            ? 'border-[#6A1821] dark:border-[#D4AF74] ring-1 ring-[#6A1821]/30'
                            : 'border-[#D8CBB8] dark:border-[#473134] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-10 object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main 2-Panel Workspace */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Desktop Explorer (~270px fixed, collapsible) */}
        {explorerOpen && (
          <aside
            aria-label="Explorador del proyecto"
            className="hidden lg:block w-[270px] shrink-0 h-full overflow-hidden"
          >
            {explorerContent}
          </aside>
        )}

        {/* Mobile/Tablet Explorer Overlay Drawer */}
        {mobileExplorerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
              onClick={() => setMobileExplorerOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 w-[275px] max-w-[85vw] h-full shadow-2xl">
              {explorerContent}
            </aside>
          </div>
        )}

        {/* Right Panel: Planning Card Editor OR Continuous Manuscript Sheet */}
        <div className="flex-1 overflow-y-auto bg-[#F3ECE1] dark:bg-[#140D0E] parchment-grain">
          {activePlanningCard ? (
            /* -------------------- PLANNING CARD VIEW -------------------- */
            <div className="max-w-[760px] mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActivePlanningCardId(null)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D8CBB8] dark:border-[#473134] paper-surface text-xs font-medium text-[#4A3530] dark:text-[#DFCFBA] hover:border-[#BFA88B] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Volver al Manuscrito principal
                </button>

                {confirmDeleteCardId === activePlanningCard.id ? (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-[#7D685E] dark:text-[#A39080]">¿Eliminar ficha?</span>
                    <button
                      type="button"
                      onClick={() => handleDeletePlanningCard(activePlanningCard.id)}
                      className="px-2.5 py-1 rounded bg-[#7A1F28] text-white font-medium cursor-pointer"
                    >
                      Confirmar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteCardId(null)}
                      className="text-[#7D685E] hover:underline cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteCardId(activePlanningCard.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-[#8A232D] dark:text-[#E28A8A] hover:bg-[#F5E4E3] dark:hover:bg-[#341A1D] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Eliminar ficha
                  </button>
                )}
              </div>

              <div className="rounded-xl border border-[#D8CBB8] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1C1315] p-6 sm:p-10 shadow-sm space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-4 items-end border-b border-[#E5D8C5] dark:border-[#372528] pb-5">
                  <div>
                    <label
                      htmlFor="planning-card-name"
                      className="block text-[11px] font-medium uppercase tracking-wider text-[#7D685E] dark:text-[#A39080] mb-1"
                    >
                      Nombre de la ficha
                    </label>
                    <input
                      id="planning-card-name"
                      type="text"
                      value={activePlanningCard.name}
                      onChange={(e) =>
                        handleUpdatePlanningCard(activePlanningCard.id, { name: e.target.value })
                      }
                      placeholder="Nombre..."
                      className="w-full bg-transparent font-literary text-3xl font-semibold text-[#221B1C] dark:text-[#EFE5D6] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="planning-card-type"
                      className="block text-[11px] font-medium uppercase tracking-wider text-[#7D685E] dark:text-[#A39080] mb-1"
                    >
                      Tipo
                    </label>
                    <select
                      id="planning-card-type"
                      value={activePlanningCard.type}
                      onChange={(e) =>
                        handleUpdatePlanningCard(activePlanningCard.id, {
                          type: e.target.value as PlanningCardType,
                        })
                      }
                      className="w-full h-9 px-3 rounded-lg text-xs bg-[#F3ECE1] dark:bg-[#140D0E] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F3ECE1]"
                    >
                      {PLANNING_OPTIONS.map((opt) => (
                        <option key={opt.type} value={opt.type}>
                          {opt.type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="planning-card-notes"
                    className="block text-xs font-medium text-[#6B574E] dark:text-[#A39080] mb-2"
                  >
                    Notas y descripción (archivo independiente del manuscrito)
                  </label>
                  <textarea
                    id="planning-card-notes"
                    rows={14}
                    value={activePlanningCard.notes}
                    onChange={(e) =>
                      handleUpdatePlanningCard(activePlanningCard.id, { notes: e.target.value })
                    }
                    placeholder="Rasgos, historia, vínculos, detalles o apuntes..."
                    className="w-full p-4 rounded-xl font-literary text-[19px] leading-[1.75] bg-[#F3ECE1]/65 dark:bg-[#150E10] border border-[#D8CBB8] dark:border-[#3D2A2C] text-[#221B1C] dark:text-[#EFE5D6] placeholder:text-[#9C8879] dark:placeholder:text-[#7A665C] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ) : (
            /* -------------------- MANUSCRIPT SHEET VIEW -------------------- */
            <div className="px-4 sm:px-8 pb-16 pt-4 space-y-4">
              {/* Minimalist Formatting Toolbar */}
              <div className="sticky top-3 z-20 max-w-[760px] mx-auto flex justify-center">
                <div className="inline-flex flex-wrap items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#D8CBB8] dark:border-[#473134] bg-[#FAF6EF]/95 dark:bg-[#221618]/95 backdrop-blur-xs shadow-sm">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyFormat('bold')}
                    title="Negrita"
                    aria-label="Negrita"
                    className="p-2 rounded-lg text-[#4A3530] dark:text-[#DFCFBA] hover:bg-[#EFE3CF] dark:hover:bg-[#312023] cursor-pointer"
                  >
                    <Bold className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyFormat('italic')}
                    title="Cursiva"
                    aria-label="Cursiva"
                    className="p-2 rounded-lg text-[#4A3530] dark:text-[#DFCFBA] hover:bg-[#EFE3CF] dark:hover:bg-[#312023] cursor-pointer"
                  >
                    <Italic className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyFormat('underline')}
                    title="Subrayado"
                    aria-label="Subrayado"
                    className="p-2 rounded-lg text-[#4A3530] dark:text-[#DFCFBA] hover:bg-[#EFE3CF] dark:hover:bg-[#312023] cursor-pointer"
                  >
                    <Underline className="w-4 h-4" />
                  </button>

                  <span className="h-4 w-[1px] bg-[#D8CBB8] dark:bg-[#473134] mx-1" aria-hidden="true" />

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={applyBlockquote}
                    title="Cita literaria"
                    aria-label="Cita literaria"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-[#4A3530] dark:text-[#DFCFBA] hover:bg-[#EFE3CF] dark:hover:bg-[#312023] cursor-pointer"
                  >
                    <Quote className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Cita</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={insertOrnamentalBreak}
                    title="Separador ornamental"
                    aria-label="Insertar separador ornamental"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-[#4A3530] dark:text-[#DFCFBA] hover:bg-[#EFE3CF] dark:hover:bg-[#312023] cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#8D6838] dark:text-[#C89E62]" />
                    <span className="hidden sm:inline">Separador</span>
                  </button>
                </div>
              </div>

              {/* Centered Editorial Paper Sheet (max-width 760px) */}
              <article className="max-w-[760px] mx-auto rounded-xl border border-[#D8CBB8] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1C1315] text-[#221B1C] dark:text-[#EFE5D6] px-6 sm:px-14 py-10 sm:py-14 shadow-sm min-h-[70vh]">
                {/* Manuscript Sheet Title Header */}
                <header className="text-center space-y-3 mb-8 pb-6 border-b border-[#E5D8C5]/80 dark:border-[#342326]">
                  <h1 className="font-literary text-3xl sm:text-4xl font-semibold text-[#221B1C] dark:text-[#F3ECE1] text-balance">
                    {title.trim() || 'Sin título'}
                  </h1>
                  <FlourishDivider
                    className="max-w-[190px] mx-auto text-[#8E735B] dark:text-[#C89E62]"
                    compact
                  />
                </header>

                {/* Opening continuous prose segment */}
                <RichProseBlock
                  blockId="intro"
                  initialHtml={manuscript.introHtml}
                  placeholder="Comienza aquí tu manuscrito..."
                  registerRef={registerProseRef}
                  onFocusBlock={handleFocusBlock}
                  onChangeHtml={(html) => {
                    setManuscript((prev) => ({ ...prev, introHtml: html }));
                    setIsDirty(true);
                  }}
                />

                {/* Inline Divisions inside the SAME continuous document */}
                {manuscript.divisions.map((div) => {
                  const hasTitle = div.title.trim().length > 0;
                  const headingClass =
                    div.kind === 'parte'
                      ? 'text-center font-literary text-3xl font-semibold tracking-wide'
                      : div.kind === 'seccion'
                        ? 'font-literary text-2xl font-semibold'
                        : div.kind === 'escena'
                          ? 'font-literary italic text-xl font-medium'
                          : 'text-center font-literary italic text-xl';

                  return (
                    <div
                      key={div.id}
                      ref={(el) => {
                        divisionWrapperRefs.current[div.id] = el;
                      }}
                      className="mt-8 pt-2"
                    >
                      <div className="group relative mb-4">
                        <button
                          type="button"
                          onClick={() => handleRemoveDivision(div.id)}
                          title="Quitar división (conserva el texto)"
                          aria-label={`Quitar división ${div.title || DIVISION_LABEL_MAP[div.kind]}`}
                          className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity absolute -right-2 top-1/2 -translate-y-1/2 p-1 rounded text-[#8E7A70] hover:text-[#8A232D] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>

                        {hasTitle ? (
                          <div className="space-y-1.5">
                            {div.kind === 'parte' && (
                              <p className="text-center text-[10.5px] uppercase tracking-[0.22em] text-[#8E735B] dark:text-[#C89E62]">
                                Parte
                              </p>
                            )}
                            <input
                              type="text"
                              value={div.title}
                              onChange={(e) => handleUpdateDivisionTitle(div.id, e.target.value)}
                              aria-label={`Título de ${DIVISION_LABEL_MAP[div.kind]}`}
                              className={`w-full bg-transparent text-[#221B1C] dark:text-[#F3ECE1] focus:outline-none ${headingClass}`}
                            />
                            {(div.kind === 'parte' || div.kind === 'interludio') && (
                              <FlourishDivider
                                className="max-w-[140px] mx-auto text-[#8E735B] dark:text-[#C89E62]"
                                compact
                              />
                            )}
                          </div>
                        ) : (
                          /* Subtle editable editorial break/marker when title is left empty */
                          <div className="flex flex-col items-center gap-1 py-2">
                            <div className="flex items-center gap-3 text-xs tracking-[0.3em] text-[#8E735B] dark:text-[#C89E62] select-none">
                              <span className="h-[1px] w-10 bg-[#D8CBB8] dark:bg-[#473134]" />
                              <span>✦ · ✦</span>
                              <span className="h-[1px] w-10 bg-[#D8CBB8] dark:bg-[#473134]" />
                            </div>
                            <input
                              type="text"
                              value={div.title}
                              onChange={(e) => handleUpdateDivisionTitle(div.id, e.target.value)}
                              placeholder={`(${DIVISION_LABEL_MAP[div.kind]} sin título — escribir título opcional)`}
                              aria-label={`Marcador de ${DIVISION_LABEL_MAP[div.kind]}`}
                              className="w-full max-w-xs text-center bg-transparent text-[11px] font-literary italic text-[#8E7A70] dark:text-[#8E7C6F] opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity focus:outline-none"
                            />
                          </div>
                        )}
                      </div>

                      <RichProseBlock
                        blockId={div.id}
                        initialHtml={div.bodyHtml}
                        placeholder={`Continúa escribiendo en esta ${DIVISION_LABEL_MAP[div.kind].toLowerCase()}...`}
                        registerRef={registerProseRef}
                        onFocusBlock={handleFocusBlock}
                        onChangeHtml={(html) => {
                          setManuscript((prev) => ({
                            ...prev,
                            divisions: prev.divisions.map((d) =>
                              d.id === div.id ? { ...d, bodyHtml: html } : d
                            ),
                          }));
                          setIsDirty(true);
                        }}
                      />
                    </div>
                  );
                })}
              </article>
            </div>
          )}
        </div>
      </div>

      <PasswordConfigModal
        isOpen={passwordModalOpen}
        writingTitle={title.trim() || writing.title}
        currentLock={writing.passwordLock}
        onClose={() => setPasswordModalOpen(false)}
        onSaveLock={(nextLock) => onUpdatePasswordLock(writing.id, nextLock)}
      />
    </div>
  );
}
