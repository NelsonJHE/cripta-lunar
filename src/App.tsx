import { formatSpanishDate } from './utils/dates';
import { encolar, usePersist } from './utils/persist';
import { cifrar, Contenido, descifrar } from './utils/passwordCrypto';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CuadernoIdeasView } from './components/CuadernoIdeasView';
import { HomeView } from './components/HomeView';
import {
  AtlasView,
  BibliotecaView,
  BorradoresView,
  ColeccionesView,
  InvitadosView,
  LineaDeTiempoView,
} from './components/LibraryViews';
import { ImmersiveReadingView } from './components/ImmersiveReadingView';
import { LiteraryEditorView, plainTextToHtml } from './components/LiteraryEditorView';
import { NewWritingModal } from './components/NewWritingModal';
import { UnlockWritingModal } from './components/PasswordModals';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import {
  COVER_PRESETS,
  INITIAL_COLLECTIONS,
  INITIAL_EMOTIONS,
  INITIAL_GUESTS,
  INITIAL_NOTEBOOK_SECTIONS,
  NOTEBOOK_SECTION_COLORS,
} from './data/initialLibrary';
import {
  Collection,
  CollectionId,
  EmotionConfig,
  EmotionTone,
  GuestReader,
  IdeaPage,
  IdeaSection,
  ManuscriptData,
  NavSection,
  PasswordLock,
  Writing,
} from './types/library';

const STORAGE_KEYS = {
  collections: 'cripta_lunar_collections_v1',
  emotions: 'cripta_lunar_emotions_v1',
  notebook: 'cripta_lunar_notebook_v1',
  guests: 'cripta_lunar_guests_v2',
  theme: 'cripta_lunar_theme_v1',
  profile: 'cripta_lunar_profile_v1',
  manuscripts: 'cripta_lunar_manuscripts_v1',
  localWritings: 'cripta_lunar_local_writings_v1',
};

function generateSecureUniqueId(existingIds: Set<string>): string {
  const createCandidate = (): string => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  };

  let candidate = createCandidate();
  while (existingIds.has(candidate)) {
    candidate = createCandidate();
  }
  return candidate;
}

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      return saved === 'dark';
    } catch {
      return false;
    }
  });

  const [profile, setProfile] = useState<{
    name: string;
    greeting: 'Bienvenido' | 'Bienvenida';
  }>(() => readStored(STORAGE_KEYS.profile, { name: 'Nelson', greeting: 'Bienvenido' }));

  const [collections, setCollections] = useState<Collection[]>(() =>
    readStored(STORAGE_KEYS.collections, INITIAL_COLLECTIONS)
  );
  const [emotions, setEmotions] = useState<EmotionConfig[]>(() =>
    readStored(STORAGE_KEYS.emotions, INITIAL_EMOTIONS)
  );
  const [notebookSections, setNotebookSections] = useState<IdeaSection[]>(() =>
    readStored(STORAGE_KEYS.notebook, INITIAL_NOTEBOOK_SECTIONS)
  );
  const [guests, setGuests] = useState<GuestReader[]>(() =>
    readStored(STORAGE_KEYS.guests, INITIAL_GUESTS)
  );
  const [manuscriptsById, setManuscriptsById] = useState<Record<string, ManuscriptData>>(() =>
    readStored(STORAGE_KEYS.manuscripts, {})
  );
  const [localWritings, setLocalWritings] = useState<Writing[]>(() =>
    readStored(STORAGE_KEYS.localWritings, [])
  );

  const [activeSection, setActiveSection] = useState<NavSection>('inicio');
  const [previousSection, setPreviousSection] = useState<NavSection>('inicio');
  const [libraryFilter, setLibraryFilter] = useState<CollectionId | 'todos' | 'favoritos'>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [readingWriting, setReadingWriting] = useState<Writing | null>(null);
  const [activeEditorWritingId, setActiveEditorWritingId] = useState<string | null>(null);
  // Texto descifrado de los escritos abiertos: solo en memoria, nunca se guarda.
  const [abiertos, setAbiertos] = useState<Record<string, Contenido>>({});
  const abiertosRef = useRef<Record<string, Contenido>>({});
  const escritosRef = useRef(localWritings);
  escritosRef.current = localWritings;
  const unlockedIds = useMemo(() => new Set(Object.keys(abiertos)), [abiertos]);
  const [pendingUnlock, setPendingUnlock] = useState<{
    writing: Writing;
    intent: 'read' | 'edit';
  } | null>(null);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newModalBusy, setNewModalBusy] = useState(false);
  const [newModalError, setNewModalError] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem(STORAGE_KEYS.theme, 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem(STORAGE_KEYS.theme, 'light');
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.removeItem('cripta_lunar_writings_v1');
      localStorage.removeItem('cripta_lunar_guests_v1');
      localStorage.removeItem('cripta_lunar_ideas_v1');
    } catch {
      // ignore
    }
  }, []);

  usePersist(STORAGE_KEYS.profile, profile);
  usePersist(STORAGE_KEYS.collections, collections);
  usePersist(STORAGE_KEYS.emotions, emotions);
  usePersist(STORAGE_KEYS.notebook, notebookSections);
  usePersist(STORAGE_KEYS.guests, guests);
  usePersist(STORAGE_KEYS.manuscripts, manuscriptsById);
  usePersist(STORAGE_KEYS.localWritings, localWritings);

  const allWritings = useMemo(
    () => localWritings.map((w) => {
      const a = abiertos[w.id];
      return a ? { ...w, content: a.content, excerpt: a.excerpt } : w;
    }),
    [localWritings, abiertos]
  );

  const quitarManuscrito = (id: string) =>
    setManuscriptsById((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });

  /** Actualiza el texto de un escrito protegido y lo guarda cifrado. */
  const sellar = useCallback((id: string, lock: PasswordLock, datos: Contenido) => {
    abiertosRef.current = { ...abiertosRef.current, [id]: datos };
    setAbiertos(abiertosRef.current);
    encolar(async () => {
      const cerrado = await cifrar(lock, datos);
      setLocalWritings((prev) =>
        prev.map((w) => (w.id === id ? { ...w, content: '', excerpt: '', passwordLock: cerrado } : w))
      );
      quitarManuscrito(id);
    });
  }, []);

  const olvidar = useCallback((id: string) => {
    const next = { ...abiertosRef.current };
    delete next[id];
    abiertosRef.current = next;
    setAbiertos(next);
  }, []);

  // Candado vigente de cada escrito abierto (puede ir por delante del ya guardado).
  const candados = useRef<Record<string, PasswordLock>>({});
  const publishedWritings = useMemo(
    () => allWritings.filter((w) => !w.isDraft),
    [allWritings]
  );
  const emotionToneOptions = useMemo(() => emotions.map((e) => e.tone), [emotions]);
  const draftCount = useMemo(() => allWritings.filter((w) => w.isDraft).length, [allWritings]);
  const favoritesCount = publishedWritings.filter((w) => w.isFavorite).length;

  const editorWriting = useMemo(
    () => allWritings.find((w) => w.id === activeEditorWritingId) ?? null,
    [allWritings, activeEditorWritingId]
  );

  const handleNavigate = (
    section: NavSection,
    filterCollection?: CollectionId | 'favoritos'
  ) => {
    setActiveSection(section);
    if (section === 'biblioteca') {
      setLibraryFilter(filterCollection ?? 'todos');
    }
  };

  const handleToggleFavorite = (id: string) => {
    const target = localWritings.find((w) => w.id === id);
    if (!target) return;
    const nextFav = !target.isFavorite;
    setLocalWritings((prev) => prev.map((w) => (w.id === id ? { ...w, isFavorite: nextFav } : w)));
    setReadingWriting((prev) => (prev && prev.id === id ? { ...prev, isFavorite: nextFav } : prev));
  };

  const handlePublishDraft = (id: string) => {
    setLocalWritings((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isDraft: false, ...formatSpanishDate() } : w))
    );
  };

  const handleDeleteWriting = (id: string) => {
    const localTarget = localWritings.find((w) => w.id === id);
    if (localTarget) {
      setLocalWritings((prev) => prev.filter((item) => item.id !== id));
      setReadingWriting((prev) => (prev?.id === id ? null : prev));
      setManuscriptsById((prev) => {
        if (!(id in prev)) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
      if (activeEditorWritingId === id) {
        setActiveEditorWritingId(null);
        setActiveSection('biblioteca');
      } else if (activeSection === 'lectura' && readingWriting?.id === id) {
        setActiveSection(
          previousSection === 'lectura' || previousSection === 'nuevo'
            ? 'biblioteca'
            : previousSection
        );
      }
    }
  };

  const handlePersistManuscriptLocal = useCallback(
    (writingId: string, data: ManuscriptData) => {
      const abierto = abiertosRef.current[writingId];
      if (abierto) {
        if (JSON.stringify(abierto.manuscript) !== JSON.stringify(data)) {
          sellar(writingId, candados.current[writingId], { ...abierto, manuscript: data });
        }
      } else if (!escritosRef.current.find((w) => w.id === writingId)?.passwordLock) {
        setManuscriptsById((prev) => ({ ...prev, [writingId]: data }));
      }
    },
    [sellar]
  );

  const createProjectDraftAndOpen = useCallback(
    async (rawTitle: string, initialContent = '') => {
      const cleanTitle = rawTitle.trim() || 'Sin título';
      const { dateISO, displayDate } = formatSpanishDate();
      const defaultCollectionId = collections[0]?.id ?? 'reflexiones';
      const defaultEmotion = emotionToneOptions[0] ?? 'Serenidad';
      const defaultCover = COVER_PRESETS[0].url;
      const initialManuscript: ManuscriptData = {
        introHtml: initialContent ? plainTextToHtml(initialContent) : '',
        divisions: [],
        planningCards: [],
      };
      const excerpt =
        initialContent
          .split('\n')
          .find((l) => l.trim().length > 0)
          ?.trim()
          .slice(0, 145) || 'Manuscrito en blanco.';

      const createLocalFallback = () => {
        const localId = `local-${Date.now()}`;
        const localWriting: Writing = {
          id: localId,
          title: cleanTitle,
          collectionId: defaultCollectionId,
          categoryLabel: 'Borrador',
          dateISO,
          displayDate,
          excerpt,
          content: initialContent,
          coverImage: defaultCover,
          isFavorite: false,
          isDraft: true,
          emotion: defaultEmotion,
        };
        setLocalWritings((prev) => [localWriting, ...prev]);
        setManuscriptsById((prev) => ({ ...prev, [localId]: initialManuscript }));
        setActiveEditorWritingId(localId);
        if (activeSection !== 'nuevo') {
          setPreviousSection(activeSection);
        }
        setNewModalOpen(false);
        setActiveSection('nuevo');
      };

      createLocalFallback();
    },
    [activeSection, collections, emotionToneOptions]
  );

  const handleSaveEditorProject = useCallback(
    async (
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
      silent = false
    ) => {
      const target = allWritings.find((w) => w.id === writingId);
      if (!target) return;

      // La fecha del escrito solo cambia al publicarlo; editar no lo mueve en la línea de tiempo.
      const publicando = target.isDraft && !payload.isDraft;
      const updatedFields: Partial<Writing> = {
        ...(publicando ? formatSpanishDate() : {}),
        updatedAtISO: new Date().toISOString(),
        title: payload.title,
        content: payload.content,
        excerpt: payload.excerpt,
        isDraft: payload.isDraft,
        collectionId: payload.collectionId,
        categoryLabel: payload.categoryLabel,
        emotion: payload.emotion,
        isFavorite: payload.isFavorite,
        coverImage: payload.coverImage,
      };

      const abierto = abiertosRef.current[writingId];
      const guardados = { ...updatedFields };
      if (abierto) {
        // Protegido: el texto no se escribe en claro.
        delete guardados.content;
        delete guardados.excerpt;
        sellar(writingId, candados.current[writingId], {
          ...abierto, content: payload.content, excerpt: payload.excerpt,
        });
      }
      setLocalWritings((prev) =>
        prev.map((w) => (w.id === writingId ? { ...w, ...guardados } : w))
      );
      setReadingWriting((prev) =>
        prev && prev.id === writingId ? { ...prev, ...updatedFields } : prev
      );
    },
    [allWritings, sellar]
  );

  const handleOpenNewWriting = () => {
    setNewModalError(null);
    setNewModalOpen(true);
  };

  const openReadingDirect = useCallback(
    (writing: Writing) => {
      if (activeSection !== 'lectura' && activeSection !== 'nuevo') {
        setPreviousSection(activeSection);
      }
      setReadingWriting(writing);
      setActiveSection('lectura');
    },
    [activeSection]
  );

  const openEditDirect = useCallback(
    (writing: Writing) => {
      if (activeSection !== 'nuevo' && activeSection !== 'lectura') {
        setPreviousSection(activeSection);
      }
      setReadingWriting(null);
      setActiveEditorWritingId(writing.id);
      setActiveSection('nuevo');
    },
    [activeSection]
  );

  const handleOpenReading = (writing: Writing) => {
    if (writing.passwordLock && !unlockedIds.has(writing.id)) {
      setPendingUnlock({ writing, intent: 'read' });
      return;
    }
    openReadingDirect(writing);
  };

  const handleOpenEditWriting = (writing: Writing) => {
    if (writing.passwordLock && !unlockedIds.has(writing.id)) {
      setPendingUnlock({ writing, intent: 'edit' });
      return;
    }
    openEditDirect(writing);
  };

  const handleUnlockedWriting = async (writing: Writing, intent: 'read' | 'edit', lock: PasswordLock) => {
    // Un candado antiguo aún no tiene datos cifrados: se cifra ahora.
    const datos: Contenido = lock.data
      ? await descifrar(lock)
      : { content: writing.content, excerpt: writing.excerpt, manuscript: manuscriptsById[writing.id] ?? null };
    candados.current[writing.id] = lock;
    if (lock.data) {
      abiertosRef.current = { ...abiertosRef.current, [writing.id]: datos };
      setAbiertos(abiertosRef.current);
    } else {
      sellar(writing.id, lock, datos);
    }
    setPendingUnlock(null);
    const abierto = { ...writing, content: datos.content, excerpt: datos.excerpt };
    if (intent === 'edit') {
      openEditDirect(abierto);
    } else {
      openReadingDirect(abierto);
    }
  };

  const handleUpdatePasswordLock = useCallback(
    (writingId: string, nextLock: PasswordLock | undefined) => {
      const target = allWritings.find((w) => w.id === writingId);
      if (!target) return;
      const datos = abiertosRef.current[writingId] ?? {
        content: target.content,
        excerpt: target.excerpt,
        manuscript: manuscriptsById[writingId] ?? null,
      };

      if (nextLock) {
        candados.current[writingId] = nextLock;
        sellar(writingId, nextLock, datos);
      } else {
        olvidar(writingId);
        delete candados.current[writingId];
        encolar(async () => {
          setLocalWritings((prev) =>
            prev.map((w) => (w.id === writingId
              ? { ...w, content: datos.content, excerpt: datos.excerpt, passwordLock: undefined }
              : w))
          );
          if (datos.manuscript) {
            setManuscriptsById((prev) => ({ ...prev, [writingId]: datos.manuscript! }));
          }
        });
      }

      setReadingWriting((prev) =>
        prev && prev.id === writingId ? { ...prev, passwordLock: nextLock } : prev
      );
    },
    [allWritings, manuscriptsById, sellar, olvidar]
  );

  const handleRelockWriting = useCallback(
    (writingId: string) => {
      olvidar(writingId);
      if (activeSection === 'lectura' && readingWriting?.id === writingId) {
        setReadingWriting(null);
        setActiveSection(
          previousSection === 'lectura' || previousSection === 'nuevo'
            ? 'biblioteca'
            : previousSection
        );
      } else if (activeSection === 'nuevo' && activeEditorWritingId === writingId) {
        setActiveEditorWritingId(null);
        setActiveSection(
          previousSection === 'lectura' || previousSection === 'nuevo'
            ? 'biblioteca'
            : previousSection
        );
      }
    },
    [activeSection, readingWriting?.id, activeEditorWritingId, previousSection, olvidar]
  );

  const handleRandomReading = () => {
    if (publishedWritings.length === 0) return;
    const pool =
      publishedWritings.length > 1 && readingWriting
        ? publishedWritings.filter((w) => w.id !== readingWriting.id)
        : publishedWritings;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    handleOpenReading(pick);
  };

  const handleFocusSearch = () => {
    if (activeSection !== 'biblioteca') {
      setActiveSection('biblioteca');
    }
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 60);
  };

  const handleAddCollection = (col: Omit<Collection, 'id'>) => {
    const slug = col.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-');
    setCollections((prev) => [
      ...prev,
      { ...col, id: `${slug || 'col'}-${Date.now()}` },
    ]);
  };

  const handleUpdateCollection = (id: CollectionId, updated: Omit<Collection, 'id'>) => {
    setCollections((prev) =>
      prev.map((c) => (c.id === id ? { ...updated, id } : c))
    );
  };

  const handleDeleteCollection = (id: CollectionId) => {
    setCollections((prev) => prev.filter((c) => c.id !== id));
    setLocalWritings((prev) =>
      prev.map((w) => (w.collectionId === id ? { ...w, collectionId: '' } : w))
    );
    if (libraryFilter === id) {
      setLibraryFilter('todos');
    }
  };

  const handleAddEmotion = (em: Omit<EmotionConfig, 'id'>) => {
    const slug = em.tone
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-');
    setEmotions((prev) => [
      ...prev,
      { ...em, id: `${slug || 'emo'}-${Date.now()}` },
    ]);
  };

  const handleUpdateEmotion = (id: string, updated: Omit<EmotionConfig, 'id'>) => {
    const previous = emotions.find((e) => e.id === id);
    setEmotions((prev) =>
      prev.map((e) => (e.id === id ? { ...updated, id } : e))
    );
    if (previous && previous.tone !== updated.tone) {
      const oldTone = previous.tone;
      setLocalWritings((prev) =>
        prev.map((w) => (w.emotion === oldTone ? { ...w, emotion: updated.tone } : w))
      );
      setReadingWriting((prev) =>
        prev && prev.emotion === oldTone ? { ...prev, emotion: updated.tone } : prev
      );
    }
  };

  const handleDeleteEmotion = (id: string) => {
    setEmotions((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((e) => e.id !== id);
    });
  };

  const formatTimestamp = () => {
    const now = new Date();
    return now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  };

  const handleOpenIdeas = () => {
    if (activeSection !== 'ideas' && activeSection !== 'nuevo') {
      setPreviousSection(activeSection);
    }
    setActiveSection('ideas');
  };

  const handleAddNotebookSection = (name: string): string => {
    const newSecId = `sec-${Date.now()}`;
    const newPageId = `page-${Date.now()}-1`;
    setNotebookSections((prev) => {
      const color = NOTEBOOK_SECTION_COLORS[prev.length % NOTEBOOK_SECTION_COLORS.length];
      return [
        ...prev,
        {
          id: newSecId,
          name,
          color,
          pages: [
            {
              id: newPageId,
              title: 'Página sin título',
              content: '',
              updatedAt: `Hoy ${formatTimestamp()}`,
            },
          ],
        },
      ];
    });
    return newSecId;
  };

  const handleRenameNotebookSection = (sectionId: string, name: string) => {
    setNotebookSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, name } : s))
    );
  };

  const handleDeleteNotebookSection = (sectionId: string) => {
    setNotebookSections((prev) => prev.filter((s) => s.id !== sectionId));
  };

  const handleAddNotebookPage = (sectionId: string): string => {
    const pageId = `page-${Date.now()}`;
    setNotebookSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              pages: [
                ...s.pages,
                {
                  id: pageId,
                  title: 'Página sin título',
                  content: '',
                  updatedAt: `Hoy ${formatTimestamp()}`,
                },
              ],
            }
          : s
      )
    );
    return pageId;
  };

  const handleUpdateNotebookPage = (
    sectionId: string,
    pageId: string,
    patch: Partial<Pick<IdeaPage, 'title' | 'content'>>
  ) => {
    const updatedAt = `Hoy ${formatTimestamp()}`;
    setNotebookSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              pages: s.pages.map((p) =>
                p.id === pageId ? { ...p, ...patch, updatedAt } : p
              ),
            }
          : s
      )
    );
  };

  const handleDeleteNotebookPage = (sectionId: string, pageId: string) => {
    setNotebookSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? { ...s, pages: s.pages.filter((p) => p.id !== pageId) }
          : s
      )
    );
  };

  const handleConvertPageToWriting = (page: IdeaPage) => {
    const title = page.title === 'Página sin título' ? 'Escrito desde notas' : page.title;
    void createProjectDraftAndOpen(title, page.content);
  };

  const handleAddGuest = (guest: Omit<GuestReader, 'id'>) => {
    const id = generateSecureUniqueId(new Set(guests.map((g) => g.id)));
    setGuests((prev) => [...prev, { ...guest, id }]);
  };

  const handleRemoveGuest = (guestId: string) => {
    setGuests((prev) => prev.filter((g) => g.id !== guestId));
  };

  const handleExportLibrary = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      project: 'Cripta Lunar',
      library: 'La biblioteca de Nelson',
      collections,
      writings: localWritings,
      manuscripts: manuscriptsById,
      notebook: notebookSections,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cripta-lunar-biblioteca.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleResetLibrary = () => {
    setCollections(INITIAL_COLLECTIONS);
    setEmotions(INITIAL_EMOTIONS);
    setNotebookSections(INITIAL_NOTEBOOK_SECTIONS);
    setGuests(INITIAL_GUESTS);
    setSearchQuery('');
  };

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    if (q.trim() && activeSection !== 'biblioteca') {
      setActiveSection('biblioteca');
      setLibraryFilter('todos');
    }
  };

  const isFullWorkspace = activeSection === 'nuevo' || activeSection === 'lectura';

  return (
    <div className="min-h-screen flex bg-[#F3ECE1] dark:bg-[#140D0E] text-[#2B1B18] dark:text-[#F3ECE1] parchment-grain transition-colors duration-300">
      {!isFullWorkspace && (
        <Sidebar
          activeSection={activeSection}
          onSelectSection={(sec) => handleNavigate(sec)}
          onOpenIdeas={handleOpenIdeas}
          onNewWriting={handleOpenNewWriting}
          draftCount={draftCount}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          hideMobileMenu={isFullWorkspace}
          totalWritings={publishedWritings.length}
          totalDrafts={draftCount}
          totalFavorites={favoritesCount}
          readerName={profile.name}
          greetingMode={profile.greeting}
          onUpdateReaderProfile={(name, greeting) => setProfile({ name, greeting })}
          onExportLibrary={handleExportLibrary}
          onResetLibrary={handleResetLibrary}
        />

        <main
          className={`flex-1 px-4 sm:px-7 pt-5 w-full mx-auto ${
            isFullWorkspace ? '' : 'max-w-[1440px]'
          }`}
        >
          {activeSection === 'inicio' && (
            <HomeView
              writings={allWritings}
              collections={collections}
              unlockedIds={unlockedIds}
              searchQuery={searchQuery}
              readerName={profile.name}
              greetingMode={profile.greeting}
              onClearSearch={() => setSearchQuery('')}
              onReadWriting={handleOpenReading}
              onEditWriting={handleOpenEditWriting}
              onToggleFavorite={handleToggleFavorite}
              onDeleteWriting={handleDeleteWriting}
              onNavigate={handleNavigate}
              onNewWriting={handleOpenNewWriting}
              onRandomReading={handleRandomReading}
              onFocusSearch={handleFocusSearch}
            />
          )}

          {activeSection === 'biblioteca' && (
            <BibliotecaView
              writings={allWritings}
              collections={collections}
              unlockedIds={unlockedIds}
              activeFilter={libraryFilter}
              onChangeFilter={setLibraryFilter}
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
              searchInputRef={searchInputRef}
              onClearSearch={() => setSearchQuery('')}
              onReadWriting={handleOpenReading}
              onEditWriting={handleOpenEditWriting}
              onToggleFavorite={handleToggleFavorite}
              onDeleteWriting={handleDeleteWriting}
              onNewWriting={handleOpenNewWriting}
            />
          )}

          {activeSection === 'colecciones' && (
            <ColeccionesView
              collections={collections}
              writings={allWritings}
              onOpenCollection={(id) => handleNavigate('biblioteca', id)}
              onAddCollection={handleAddCollection}
              onUpdateCollection={handleUpdateCollection}
              onDeleteCollection={handleDeleteCollection}
            />
          )}

          {activeSection === 'atlas' && (
            <AtlasView
              writings={allWritings}
              emotions={emotions}
              unlockedIds={unlockedIds}
              onReadWriting={handleOpenReading}
              onAddEmotion={handleAddEmotion}
              onUpdateEmotion={handleUpdateEmotion}
              onDeleteEmotion={handleDeleteEmotion}
            />
          )}

          {activeSection === 'linea' && (
            <LineaDeTiempoView
              writings={allWritings}
              unlockedIds={unlockedIds}
              onReadWriting={handleOpenReading}
            />
          )}

          {activeSection === 'invitados' && (
            <InvitadosView
              guests={guests}
              onAddGuest={handleAddGuest}
              onRemoveGuest={handleRemoveGuest}
            />
          )}

          {activeSection === 'borradores' && (
            <BorradoresView
              writings={allWritings}
              unlockedIds={unlockedIds}
              onEditWriting={handleOpenEditWriting}
              onPublishDraft={handlePublishDraft}
              onDeleteWriting={handleDeleteWriting}
              onNewDraft={handleOpenNewWriting}
            />
          )}

          {activeSection === 'ideas' && (
            <CuadernoIdeasView
              sections={notebookSections}
              onBack={() =>
                setActiveSection(
                  previousSection === 'ideas' ||
                    previousSection === 'nuevo' ||
                    previousSection === 'lectura'
                    ? 'inicio'
                    : previousSection
                )
              }
              onAddSection={handleAddNotebookSection}
              onRenameSection={handleRenameNotebookSection}
              onDeleteSection={handleDeleteNotebookSection}
              onAddPage={handleAddNotebookPage}
              onUpdatePage={handleUpdateNotebookPage}
              onDeletePage={handleDeleteNotebookPage}
              onConvertPageToWriting={handleConvertPageToWriting}
            />
          )}

          {activeSection === 'nuevo' && editorWriting && (
            <LiteraryEditorView
              writing={editorWriting}
              initialManuscript={
                abiertos[editorWriting.id]?.manuscript ?? manuscriptsById[editorWriting.id] ?? {
                  introHtml: plainTextToHtml(editorWriting.content),
                  divisions: [],
                  planningCards: [],
                }
              }
              collections={collections}
              emotionOptions={emotionToneOptions}
              onBack={() => {
                setActiveEditorWritingId(null);
                setActiveSection('biblioteca');
              }}
              onPersistManuscriptLocal={handlePersistManuscriptLocal}
              onUpdatePasswordLock={handleUpdatePasswordLock}
              onRelock={handleRelockWriting}
              onSaveProject={handleSaveEditorProject}
            />
          )}

          {activeSection === 'lectura' && readingWriting && (
            <ImmersiveReadingView
              writing={readingWriting}
              manuscript={abiertos[readingWriting.id]?.manuscript ?? manuscriptsById[readingWriting.id] ?? null}
              onBack={() => {
                setReadingWriting(null);
                setActiveSection(
                  previousSection === 'lectura' || previousSection === 'nuevo'
                    ? 'biblioteca'
                    : previousSection
                );
              }}
              onEdit={handleOpenEditWriting}
              onToggleFavorite={handleToggleFavorite}
              onDelete={handleDeleteWriting}
              onRelock={handleRelockWriting}
            />
          )}
        </main>
      </div>

      <NewWritingModal
        isOpen={newModalOpen}
        busy={newModalBusy}
        error={newModalError}
        onClose={() => {
          if (!newModalBusy) {
            setNewModalOpen(false);
            setNewModalError(null);
          }
        }}
        onCreate={(title) => createProjectDraftAndOpen(title)}
      />

      <UnlockWritingModal
        writing={pendingUnlock?.writing ?? null}
        intent={pendingUnlock?.intent ?? 'read'}
        onClose={() => setPendingUnlock(null)}
        onUnlocked={handleUnlockedWriting}
      />

    </div>
  );
}
