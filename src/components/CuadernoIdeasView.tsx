import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Edit3,
  FileText,
  NotebookPen,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { IdeaPage, IdeaSection } from '../types/library';

interface CuadernoIdeasViewProps {
  sections: IdeaSection[];
  onBack: () => void;
  onAddSection: (name: string) => string;
  onRenameSection: (sectionId: string, name: string) => void;
  onDeleteSection: (sectionId: string) => void;
  onAddPage: (sectionId: string) => string;
  onUpdatePage: (sectionId: string, pageId: string, patch: Partial<Pick<IdeaPage, 'title' | 'content'>>) => void;
  onDeletePage: (sectionId: string, pageId: string) => void;
  onConvertPageToWriting: (page: IdeaPage) => void;
}

export function CuadernoIdeasView({
  sections,
  onBack,
  onAddSection,
  onRenameSection,
  onDeleteSection,
  onAddPage,
  onUpdatePage,
  onDeletePage,
  onConvertPageToWriting,
}: CuadernoIdeasViewProps) {
  const [selectedSectionId, setSelectedSectionId] = useState<string>(() => sections[0]?.id ?? '');
  const [selectedPageId, setSelectedPageId] = useState<string>(() => sections[0]?.pages[0]?.id ?? '');

  const [creatingSection, setCreatingSection] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');

  const [renamingSectionId, setRenamingSectionId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const [confirmDeleteSectionId, setConfirmDeleteSectionId] = useState<string | null>(null);
  const [confirmDeletePageId, setConfirmDeletePageId] = useState<string | null>(null);

  const activeSection =
    sections.find((s) => s.id === selectedSectionId) ?? sections[0] ?? null;

  const activePages = activeSection?.pages ?? [];
  const activePage =
    activePages.find((p) => p.id === selectedPageId) ?? activePages[0] ?? null;

  useEffect(() => {
    if (sections.length === 0) {
      if (selectedSectionId) setSelectedSectionId('');
      if (selectedPageId) setSelectedPageId('');
      return;
    }
    const sec = sections.find((s) => s.id === selectedSectionId) ?? sections[0];
    if (sec.id !== selectedSectionId) {
      setSelectedSectionId(sec.id);
    }
    if (sec.pages.length === 0) {
      if (selectedPageId) setSelectedPageId('');
    } else if (!sec.pages.some((p) => p.id === selectedPageId)) {
      setSelectedPageId(sec.pages[0].id);
    }
  }, [sections, selectedSectionId, selectedPageId]);

  const handleSelectSection = (sec: IdeaSection) => {
    setSelectedSectionId(sec.id);
    setSelectedPageId(sec.pages[0]?.id ?? '');
    setConfirmDeleteSectionId(null);
    setConfirmDeletePageId(null);
  };

  const handleCreateSectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSectionName.trim();
    if (!clean) return;
    const createdId = onAddSection(clean);
    setSelectedSectionId(createdId);
    setNewSectionName('');
    setCreatingSection(false);
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingSectionId) return;
    const clean = renameValue.trim();
    if (clean) {
      onRenameSection(renamingSectionId, clean);
    }
    setRenamingSectionId(null);
    setRenameValue('');
  };

  const handleCreatePage = () => {
    if (!activeSection) return;
    const createdPageId = onAddPage(activeSection.id);
    setSelectedPageId(createdPageId);
    setConfirmDeletePageId(null);
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8CBB8]/75 dark:border-[#3B282A] pb-3.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8CBB8] dark:border-[#473134] paper-surface text-xs font-medium text-[#4A3530] dark:text-[#DFCFBA] hover:border-[#BFA88B] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver
          </button>
          <div className="flex items-center gap-2.5">
            <NotebookPen className="w-5 h-5 text-[#6A1821] dark:text-[#C89E62]" />
            <div>
              <h2 className="font-literary text-2xl sm:text-3xl font-semibold text-[#2B1B18] dark:text-[#F3ECE1] leading-none">
                Cuaderno de ideas
              </h2>
              <p className="text-xs text-[#6B574E] dark:text-[#A39080] mt-1">
                Organiza tus notas por secciones y páginas en texto plano.
              </p>
            </div>
          </div>
        </div>

        {activePage && (activePage.title.trim() || activePage.content.trim()) && (
          <button
            type="button"
            onClick={() => onConvertPageToWriting(activePage)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#C8A169]/60 bg-[#F4EAD7]/80 dark:bg-[#2A1A1D] text-xs font-medium text-[#5A2C27] dark:text-[#E2B77D] hover:opacity-90 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Pasar a Nuevo escrito
          </button>
        )}
      </div>

      {/* Simplified OneNote 3-Pane Workspace */}
      <div className="rounded-xl border border-[#D8CBB8] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1A1113] overflow-hidden shadow-sm flex flex-col md:flex-row min-h-[560px] md:h-[calc(100vh-200px)]">
        {/* PANE 1: SECCIONES */}
        <section
          aria-label="Secciones del cuaderno"
          className="w-full md:w-[220px] shrink-0 border-b md:border-b-0 md:border-r border-[#DFD2BE] dark:border-[#362426] bg-[#EFE4D1]/70 dark:bg-[#150D0F] flex flex-col"
        >
          <div className="px-3.5 py-2.5 border-b border-[#DFD2BE] dark:border-[#362426] flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider uppercase text-[#6B574E] dark:text-[#A39080]">
              Secciones
            </span>
            <button
              type="button"
              onClick={() => {
                setCreatingSection((v) => !v);
                setNewSectionName('');
              }}
              title="Nueva sección"
              aria-label="Nueva sección"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-[#5A2C27] dark:text-[#D4AF74] hover:bg-[#E5D5BC]/70 dark:hover:bg-[#2B1C1F] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Sección
            </button>
          </div>

          {creatingSection && (
            <form
              onSubmit={handleCreateSectionSubmit}
              className="p-2.5 border-b border-[#DFD2BE] dark:border-[#362426] bg-[#FAF6EF] dark:bg-[#1E1416] space-y-2"
            >
              <input
                type="text"
                autoFocus
                value={newSectionName}
                onChange={(e) => setNewSectionName(e.target.value)}
                placeholder="Nombre de sección..."
                className="w-full h-8 px-2.5 rounded-md text-xs bg-[#F3ECE1] dark:bg-[#140D0E] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F3ECE1] focus:outline-none"
              />
              <div className="flex items-center gap-1.5">
                <button
                  type="submit"
                  className="px-2.5 py-1 rounded text-[11px] font-medium bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF] cursor-pointer"
                >
                  Crear
                </button>
                <button
                  type="button"
                  onClick={() => setCreatingSection(false)}
                  className="px-2 py-1 text-[11px] text-[#7D685E] dark:text-[#A39080] hover:underline cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <div className="flex md:flex-col overflow-x-auto md:overflow-y-auto p-1.5 gap-1">
            {sections.length === 0 ? (
              <p className="p-3 text-xs text-[#7D685E] dark:text-[#A39080]">
                Sin secciones aún.
              </p>
            ) : (
              sections.map((sec) => {
                const isSelected = activeSection?.id === sec.id;
                const isRenaming = renamingSectionId === sec.id;
                const isConfirmingDelete = confirmDeleteSectionId === sec.id;

                if (isRenaming) {
                  return (
                    <form
                      key={sec.id}
                      onSubmit={handleRenameSubmit}
                      className="flex items-center gap-1 p-1.5 rounded-lg bg-[#FAF6EF] dark:bg-[#231618] border border-[#C8A169]/50"
                    >
                      <input
                        type="text"
                        autoFocus
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        className="min-w-0 flex-1 h-7 px-2 rounded text-xs bg-[#F3ECE1] dark:bg-[#140D0E] text-[#2B1B18] dark:text-[#F3ECE1] focus:outline-none"
                      />
                      <button
                        type="submit"
                        aria-label="Guardar nombre"
                        className="p-1 text-[#4E7A51] dark:text-[#8BA078] cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setRenamingSectionId(null)}
                        aria-label="Cancelar"
                        className="p-1 text-[#7D685E] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  );
                }

                return (
                  <div
                    key={sec.id}
                    className={`group relative shrink-0 md:shrink rounded-lg transition-colors ${
                      isSelected
                        ? 'bg-[#FAF6EF] dark:bg-[#26191B] text-[#2B1B18] dark:text-[#F3ECE1] shadow-xs'
                        : 'text-[#5C4740] dark:text-[#B8A595] hover:bg-[#FAF6EF]/60 dark:hover:bg-[#211517]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 pl-3 pr-1.5 py-2">
                      <span
                        className="absolute left-1 top-1.5 bottom-1.5 w-1 rounded-full"
                        style={{ backgroundColor: sec.color }}
                        aria-hidden="true"
                      />
                      <button
                        type="button"
                        onClick={() => handleSelectSection(sec)}
                        className="flex-1 min-w-0 text-left flex items-center justify-between gap-2 pl-1 cursor-pointer focus:outline-none"
                      >
                        <span className={`text-[13px] truncate ${isSelected ? 'font-semibold' : ''}`}>
                          {sec.name}
                        </span>
                        <span className="text-[11px] tabular-nums opacity-65 shrink-0">
                          {sec.pages.length}
                        </span>
                      </button>

                      <div className="flex items-center gap-0.5 opacity-80 md:opacity-0 md:group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingSectionId(sec.id);
                            setRenameValue(sec.name);
                          }}
                          title="Renombrar sección"
                          aria-label={`Renombrar sección ${sec.name}`}
                          className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDeleteSectionId(isConfirmingDelete ? null : sec.id)
                          }
                          title="Eliminar sección"
                          aria-label={`Eliminar sección ${sec.name}`}
                          className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 hover:text-[#8A232D] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {isConfirmingDelete && (
                      <div className="px-2.5 pb-2 pt-1 flex items-center justify-between gap-1 text-[11px] border-t border-[#DFD2BE]/70 dark:border-[#362426]">
                        <span>¿Eliminar?</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteSection(sec.id);
                              setConfirmDeleteSectionId(null);
                            }}
                            className="px-2 py-0.5 rounded bg-[#7A1F28] text-white font-medium cursor-pointer"
                          >
                            Sí
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteSectionId(null)}
                            className="opacity-75 hover:underline cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* PANE 2: PÁGINAS */}
        <section
          aria-label="Páginas de la sección"
          className="w-full md:w-[235px] shrink-0 border-b md:border-b-0 md:border-r border-[#DFD2BE] dark:border-[#362426] bg-[#F5ECE0]/70 dark:bg-[#191012] flex flex-col"
        >
          <div className="px-3.5 py-2.5 border-b border-[#DFD2BE] dark:border-[#362426] flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider uppercase text-[#6B574E] dark:text-[#A39080] truncate">
              Páginas
            </span>
            {activeSection && (
              <button
                type="button"
                onClick={handleCreatePage}
                title="Nueva página"
                aria-label="Nueva página"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-[#5A2C27] dark:text-[#D4AF74] hover:bg-[#E5D5BC]/70 dark:hover:bg-[#2B1C1F] cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Página
              </button>
            )}
          </div>

          <div className="flex md:flex-col overflow-x-auto md:overflow-y-auto p-1.5 gap-1">
            {!activeSection ? (
              <p className="p-3 text-xs text-[#7D685E] dark:text-[#A39080]">
                Crea o elige una sección.
              </p>
            ) : activePages.length === 0 ? (
              <div className="p-3 space-y-2">
                <p className="text-xs text-[#7D685E] dark:text-[#A39080]">
                  Esta sección no tiene páginas.
                </p>
                <button
                  type="button"
                  onClick={handleCreatePage}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF] text-xs font-medium cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Agregar página
                </button>
              </div>
            ) : (
              activePages.map((page) => {
                const isSelected = activePage?.id === page.id;
                const isConfirming = confirmDeletePageId === page.id;
                const displayTitle = page.title.trim() || 'Página sin título';
                const preview = page.content.trim().split('\n')[0] || 'Texto vacío...';

                return (
                  <div
                    key={page.id}
                    className={`group shrink-0 md:shrink min-w-[165px] md:min-w-0 rounded-lg transition-colors ${
                      isSelected
                        ? 'bg-[#FAF6EF] dark:bg-[#26191B] text-[#2B1B18] dark:text-[#F3ECE1] shadow-xs border border-[#D8CBB8]/80 dark:border-[#473134]'
                        : 'text-[#5C4740] dark:text-[#B8A595] hover:bg-[#FAF6EF]/60 dark:hover:bg-[#211517] border border-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1.5 px-2.5 py-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPageId(page.id);
                          setConfirmDeletePageId(null);
                        }}
                        className="flex-1 min-w-0 text-left cursor-pointer focus:outline-none"
                      >
                        <div className="flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 shrink-0 opacity-65" />
                          <span className={`text-[13px] truncate ${isSelected ? 'font-semibold' : ''}`}>
                            {displayTitle}
                          </span>
                        </div>
                        <p className="text-[11px] opacity-65 truncate mt-0.5 pl-5">
                          {preview}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!page.content.trim() && (!page.title.trim() || page.title === 'Página sin título')) {
                            onDeletePage(activeSection.id, page.id);
                          } else {
                            setConfirmDeletePageId(isConfirming ? null : page.id);
                          }
                        }}
                        title="Eliminar página"
                        aria-label={`Eliminar página ${displayTitle}`}
                        className="p-1 rounded opacity-75 md:opacity-0 md:group-hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/10 hover:text-[#8A232D] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>

                    {isConfirming && (
                      <div className="px-2.5 pb-2 pt-1 flex items-center justify-between gap-1 text-[11px] border-t border-[#DFD2BE]/70 dark:border-[#362426]">
                        <span>¿Eliminar página?</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDeletePage(activeSection.id, page.id);
                              setConfirmDeletePageId(null);
                            }}
                            className="px-2 py-0.5 rounded bg-[#7A1F28] text-white font-medium cursor-pointer"
                          >
                            Sí
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePageId(null)}
                            className="opacity-75 hover:underline cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* PANE 3: ÁREA DE TEXTO PLANO */}
        <section
          aria-label="Hoja de texto plano"
          className="flex-1 flex flex-col min-w-0 bg-[#FAF6EF] dark:bg-[#1E1416]"
        >
          {!activeSection ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
              <p className="font-literary text-2xl text-[#2B1B18] dark:text-[#F3ECE1]">
                Crea una sección para empezar
              </p>
              <button
                type="button"
                onClick={() => setCreatingSection(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF] text-xs font-medium cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Nueva sección
              </button>
            </div>
          ) : !activePage ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
              <p className="font-literary text-2xl text-[#2B1B18] dark:text-[#F3ECE1]">
                Sin páginas en «{activeSection.name}»
              </p>
              <button
                type="button"
                onClick={handleCreatePage}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF] text-xs font-medium cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Nueva página
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col p-5 sm:p-7 min-h-[420px]">
              <div className="border-b border-[#E5D8C5] dark:border-[#372528] pb-3 mb-4 space-y-1">
                <input
                  type="text"
                  value={activePage.title}
                  onChange={(e) =>
                    onUpdatePage(activeSection.id, activePage.id, { title: e.target.value })
                  }
                  placeholder="Título de la página..."
                  aria-label="Título de la página"
                  className="w-full bg-transparent text-2xl sm:text-3xl font-semibold text-[#2B1B18] dark:text-[#F3ECE1] placeholder:text-[#9D897B] dark:placeholder:text-[#78655A] focus:outline-none"
                />
                <div className="flex items-center justify-between text-[11px] text-[#7D685E] dark:text-[#A39080]">
                  <span>
                    {activeSection.name} · Texto plano
                  </span>
                  <span>{activePage.updatedAt}</span>
                </div>
              </div>

              <textarea
                value={activePage.content}
                onChange={(e) =>
                  onUpdatePage(activeSection.id, activePage.id, { content: e.target.value })
                }
                placeholder="Escribe aquí en texto plano..."
                aria-label="Contenido en texto plano"
                spellCheck
                className="flex-1 w-full bg-transparent font-sans text-[15px] leading-[1.7] text-[#2B1B18] dark:text-[#EAE0D0] placeholder:text-[#9C8879] dark:placeholder:text-[#7A665C] resize-none focus:outline-none"
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
