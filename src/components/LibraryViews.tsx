import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Clock,
  Compass,
  Copy,
  Edit3,
  Feather,
  FolderPlus,
  Lock,
  PenLine,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Star,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  Collection,
  CollectionId,
  CollectionSurface,
  EmblemId,
  EmotionConfig,
  GuestReader,
  GuestSex,
  Writing,
} from '../types/library';
import { EmblemPicker, EmblemSvg } from './IconRepertoire';
import { CollectionEmblem, FlourishDivider } from './Ornaments';

const EMOTION_COLORS = [
  { label: 'Salvia', hex: '#7D927A' },
  { label: 'Ámbar', hex: '#B48A4E' },
  { label: 'Vino', hex: '#8E3842' },
  { label: 'Tierra', hex: '#7C6258' },
  { label: 'Ocre', hex: '#9D7B4A' },
  { label: 'Bosque', hex: '#68856B' },
  { label: 'Niebla', hex: '#5E6E7D' },
  { label: 'Ciruela', hex: '#7C4B62' },
];

function estimateReadingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

/* -------------------------------------------------------------------------- */
/* 1. BIBLIOTECA COMPLETA (Unificada con Cripta Lunar)                        */
/* -------------------------------------------------------------------------- */
export function BibliotecaView({
  writings,
  collections,
  unlockedIds,
  activeFilter,
  onChangeFilter,
  searchQuery,
  onSearchChange,
  searchInputRef,
  onClearSearch,
  onReadWriting,
  onEditWriting,
  onToggleFavorite,
  onDeleteWriting,
  onNewWriting,
}: {
  writings: Writing[];
  collections: Collection[];
  unlockedIds: Set<string>;
  activeFilter: CollectionId | 'todos' | 'favoritos';
  onChangeFilter: (f: CollectionId | 'todos' | 'favoritos') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onClearSearch: () => void;
  onReadWriting: (w: Writing) => void;
  onEditWriting: (w: Writing) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteWriting: (id: string) => void;
  onNewWriting: () => void;
}) {
  const [sortBy, setSortBy] = useState<'recent' | 'oldest' | 'title'>('recent');

  const published = useMemo(() => writings.filter((w) => !w.isDraft), [writings]);
  const favoritesCount = useMemo(
    () => published.filter((w) => w.isFavorite).length,
    [published]
  );

  const activeCollection =
    activeFilter !== 'todos' && activeFilter !== 'favoritos'
      ? collections.find((c) => c.id === activeFilter)
      : undefined;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = published.filter((w) => {
      if (activeFilter === 'favoritos' && !w.isFavorite) return false;
      if (activeFilter !== 'todos' && activeFilter !== 'favoritos' && w.collectionId !== activeFilter) {
        return false;
      }
      if (!q) return true;
      const isLocked = Boolean(w.passwordLock) && !unlockedIds.has(w.id);
      return (
        w.title.toLowerCase().includes(q) ||
        w.categoryLabel.toLowerCase().includes(q) ||
        w.emotion.toLowerCase().includes(q) ||
        (!isLocked &&
          (w.excerpt.toLowerCase().includes(q) ||
            w.content.toLowerCase().includes(q)))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title, 'es');
      if (sortBy === 'oldest') return a.dateISO.localeCompare(b.dateISO);
      return b.dateISO.localeCompare(a.dateISO);
    });
  }, [published, activeFilter, searchQuery, sortBy]);

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8CBB8]/70 dark:border-[#3B282A] pb-4">
        <div>
          <h2 className="font-literary text-3xl font-semibold text-[#2B1B18] dark:text-[#F2E8D9]">
            Biblioteca
          </h2>
          <p className="text-sm text-[#6B574E] dark:text-[#A39080] mt-1">
            Explora tus escritos, filtra por favoritos o busca por título, emoción o contenido.
          </p>
        </div>

          <button data-editar
            type="button"
            onClick={onNewWriting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] hover:opacity-92 text-[#FAF4EB] text-xs font-medium transition-opacity cursor-pointer whitespace-nowrap"
          >
            <Feather className="w-3.5 h-3.5" />
            Nuevo escrito
          </button>
      </div>

              {/* Filter Bar (Only Favoritos / Todos) + Search + Sort + Nuevo escrito */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-2.5 rounded-xl bg-[#EFE4D1]/85 dark:bg-[#1E1416] border border-[#D8CBB8]/80 dark:border-[#3B282A]">
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="tablist"
                    aria-label="Filtrar biblioteca"
                    className="flex items-center gap-1"
                  >
                    <button
                      type="button"
                      onClick={() => onChangeFilter('todos')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        activeFilter === 'todos'
                          ? 'bg-[#FAF6EF] dark:bg-[#2E1E21] text-[#2B1B18] dark:text-[#F2E8D9] shadow-sm'
                          : 'text-[#6B574E] dark:text-[#A39080] hover:text-[#2B1B18] dark:hover:text-[#F2E8D9]'
                      }`}
                    >
                      Todos ({published.length})
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeFilter(activeFilter === 'favoritos' ? 'todos' : 'favoritos')
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        activeFilter === 'favoritos'
                          ? 'bg-[#FAF6EF] dark:bg-[#2E1E21] text-[#6A1821] dark:text-[#E2B77D] shadow-sm'
                          : 'text-[#6B574E] dark:text-[#A39080] hover:text-[#2B1B18] dark:hover:text-[#F2E8D9]'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${activeFilter === 'favoritos' ? 'fill-current' : ''}`} />
                      Favoritos ({favoritesCount})
                    </button>
                  </div>

                  {activeCollection && (
                    <button
                      type="button"
                      onClick={() => onChangeFilter('todos')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF6EF] dark:bg-[#2E1E21] border border-[#D8CBB8] dark:border-[#473134] text-xs font-medium text-[#5A2C27] dark:text-[#D4AF74] cursor-pointer"
                    >
                      <span>{activeCollection.name}</span>
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 flex-1 lg:justify-end">
                  <div className="relative flex-1 sm:max-w-[290px] min-w-[180px]">
                    <Search
                      className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7D685E] dark:text-[#B39C89] pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={searchQuery}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder="Buscar en tu biblioteca..."
                      aria-label="Buscar en tu biblioteca"
                      className="w-full h-9 pl-9 pr-8 rounded-full text-[13px] bg-[#FAF6EF] dark:bg-[#211517] border border-[#D8CBB8] dark:border-[#463033] text-[#2B1B18] dark:text-[#F3ECE1] placeholder:text-[#867267] dark:placeholder:text-[#988477] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8D6838]/40 dark:focus-visible:ring-[#C89E62]/45 transition-colors duration-200"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={onClearSearch}
                        aria-label="Limpiar búsqueda"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-[#7D685E] dark:text-[#B39C89] hover:text-[#2B1B18] dark:hover:text-[#F3ECE1] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <select
                    id="library-sort"
                    aria-label="Ordenar escritos"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'recent' | 'oldest' | 'title')}
                    className="h-9 px-3 rounded-lg text-xs bg-[#FAF6EF] dark:bg-[#201517] border border-[#D8CBB8] dark:border-[#3D2A2C] text-[#2B1B18] dark:text-[#F2E8D9] focus:outline-none cursor-pointer"
                  >
                    <option value="recent">Más recientes</option>
                    <option value="oldest">Más antiguos</option>
                    <option value="title">Título (A–Z)</option>
                  </select>

                  <button data-editar
                    type="button"
                    onClick={onNewWriting}
                    className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] hover:opacity-92 text-[#FAF4EB] text-xs font-medium transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Feather className="w-3.5 h-3.5" />
                    Nuevo escrito
                  </button>
                </div>
              </div>

              {filtered.length === 0 ? (
                <div className="rounded-xl border border-[#DFD2BE] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1E1416] p-10 text-center space-y-3">
                  <FlourishDivider className="max-w-[180px] mx-auto text-[#8E735B] dark:text-[#C89E62]" compact />
                  <p className="font-literary text-2xl text-[#2B1B18] dark:text-[#F2E8D9]">
                    No hay escritos en esta selección
                  </p>
                  <p className="text-sm text-[#7D685E] dark:text-[#A39080]">
                    {searchQuery
                      ? `No hubo coincidencias para “${searchQuery}”.`
                      : activeFilter === 'favoritos'
                        ? 'Aún no has marcado escritos como favoritos.'
                        : 'Aún no hay escritos en tu biblioteca.'}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={onClearSearch}
                        className="px-4 py-2 rounded-lg border border-[#D8CBB8] dark:border-[#4B3436] text-xs font-medium text-[#2B1B18] dark:text-[#F2E8D9] cursor-pointer"
                      >
                        Limpiar búsqueda
                      </button>
                    )}
                    <button data-editar
                      type="button"
                      onClick={onNewWriting}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF] text-xs font-medium cursor-pointer"
                    >
                      <Feather className="w-3.5 h-3.5" />
                      Nuevo escrito
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filtered.map((w) => {
                    const isLocked = Boolean(w.passwordLock) && !unlockedIds.has(w.id);
                    return (
                    <article
                      key={w.id}
                      className="group flex flex-col rounded-xl border border-[#DFD2BE] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1E1416] hover:border-[#C5B195] dark:hover:border-[#624739] transition-colors overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => onReadWriting(w)}
                        className="text-left flex-1 flex flex-col cursor-pointer focus:outline-none"
                      >
                        <div className="aspect-[4/2.3] w-full overflow-hidden bg-[#281214]">
                          {w.coverImage ? (
                            <img
                              src={w.coverImage}
                              alt={w.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-[1.03] dark:brightness-[0.86] transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#DFC092]/70">
                              <BookOpen className="w-8 h-8" />
                            </div>
                          )}
                        </div>
                        <div className="p-4 flex-1 flex flex-col">
                          <div className="text-[11.5px] text-[#7D685E] dark:text-[#A39080] flex items-center gap-1.5">
                            <span>{w.categoryLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>{w.displayDate}</span>
                            <span aria-hidden="true">·</span>
                            <span>{w.emotion}</span>
                            {isLocked && (
                              <>
                                <span aria-hidden="true">·</span>
                                <Lock
                                  className="w-3 h-3 text-[#8D6838] dark:text-[#D4AF74]"
                                  aria-label="Escrito protegido"
                                />
                              </>
                            )}
                          </div>
                          <h3 className="font-literary text-xl font-semibold text-[#2B1B18] dark:text-[#F2E8D9] group-hover:text-[#6A1821] dark:group-hover:text-[#D4AF74] transition-colors mt-1 flex items-center gap-2">
                            <span className="truncate">{w.title}</span>
                          </h3>
                          {isLocked ? (
                            <p className="text-[13px] italic text-[#7D685E] dark:text-[#A39080] mt-1.5 leading-relaxed">
                              Escrito protegido · Requiere contraseña
                            </p>
                          ) : (
                            <p className="text-[13px] text-[#5C4740] dark:text-[#C4B2A0] mt-1.5 line-clamp-2 leading-relaxed">
                              {w.excerpt}
                            </p>
                          )}
                        </div>
                      </button>

                      <div className="px-4 pb-3.5 pt-2 border-t border-[#EBDCCB]/60 dark:border-[#332224] flex items-center justify-between text-xs text-[#7D685E] dark:text-[#A39080]">
                        <span className="tabular-nums">
                          {isLocked ? 'Protegido' : `${estimateReadingMinutes(w.content)} min lectura`}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button data-editar
                            type="button"
                            onClick={() => onToggleFavorite(w.id)}
                            aria-label={w.isFavorite ? 'Quitar de favoritos' : 'Marcar como favorito'}
                            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                              w.isFavorite
                                ? 'text-[#9B6A2B] dark:text-[#D4AF74]'
                                : 'hover:text-[#2B1B18] dark:hover:text-[#F2E8D9]'
                            }`}
                          >
                            <Star className={`w-4 h-4 ${w.isFavorite ? 'fill-current' : ''}`} />
                          </button>
                          <button data-editar
                            type="button"
                            onClick={() => onEditWriting(w)}
                            aria-label={`Editar ${w.title}`}
                            className="p-1.5 rounded-md hover:text-[#2B1B18] dark:hover:text-[#F2E8D9] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button data-editar
                            type="button"
                            onClick={() => onDeleteWriting(w.id)}
                            aria-label={`Eliminar ${w.title}`}
                            className="p-1.5 rounded-md hover:text-[#8A232D] dark:hover:text-[#E28A8A] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onReadWriting(w)}
                            className="inline-flex items-center gap-1 ml-1 font-medium text-[#5A2C27] dark:text-[#D4AF74] hover:underline cursor-pointer"
                          >
                            Leer <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                    );
                  })}
                </div>
              )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. COLECCIONES (Crear, Modificar, Eliminar + Repertorio de iconos)         */
/* -------------------------------------------------------------------------- */
export function ColeccionesView({
  collections,
  writings,
  onOpenCollection,
  onAddCollection,
  onUpdateCollection,
  onDeleteCollection,
}: {
  collections: Collection[];
  writings: Writing[];
  onOpenCollection: (id: CollectionId) => void;
  onAddCollection: (col: Omit<Collection, 'id'>) => void;
  onUpdateCollection: (id: CollectionId, col: Omit<Collection, 'id'>) => void;
  onDeleteCollection: (id: CollectionId) => void;
}) {
  const [formMode, setFormMode] = useState<'closed' | 'create' | 'edit'>('closed');
  const [editingId, setEditingId] = useState<CollectionId | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<CollectionId | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [surface, setSurface] = useState<CollectionSurface>('burgundy');
  const [emblem, setEmblem] = useState<EmblemId>('feather');

  const published = writings.filter((w) => !w.isDraft);

  const openCreate = () => {
    setFormMode('create');
    setEditingId(null);
    setName('');
    setDescription('');
    setSurface('burgundy');
    setEmblem('feather');
  };

  const openEdit = (col: Collection) => {
    setFormMode('edit');
    setEditingId(col.id);
    setName(col.name);
    setDescription(col.description);
    setSurface(col.surface);
    setEmblem(col.emblem);
    setConfirmDeleteId(null);
  };

  const closeForm = () => {
    setFormMode('closed');
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      description: description.trim() || 'Colección personal de escritos.',
      surface,
      emblem,
    };
    if (formMode === 'edit' && editingId) {
      onUpdateCollection(editingId, payload);
    } else {
      onAddCollection(payload);
    }
    closeForm();
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8CBB8]/70 dark:border-[#3B282A] pb-4">
        <div>
          <h2 className="font-literary text-3xl font-semibold text-[#2B1B18] dark:text-[#F2E8D9]">
            Mis colecciones
          </h2>
          <p className="text-sm text-[#6B574E] dark:text-[#A39080] mt-1">
            Crea, edita o elimina estantes temáticos y personalízalos con el repertorio completo de iconos.
          </p>
        </div>

        <button data-editar
          type="button"
          onClick={() => (formMode === 'create' ? closeForm() : openCreate())}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF4EB] text-xs font-medium cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          Nueva colección
        </button>
      </div>

      {formMode !== 'closed' && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#D8CBB8] dark:border-[#473134] bg-[#FAF6EF] dark:bg-[#1E1416] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-literary text-2xl font-semibold text-[#2B1B18] dark:text-[#F2E8D9]">
              {formMode === 'edit' ? 'Modificar colección' : 'Crear nuevo estante'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className="text-xs text-[#7D685E] dark:text-[#A39080] hover:underline cursor-pointer"
            >
              Cerrar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1">
                Nombre de la colección
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Cartas de invierno"
                className="w-full h-10 px-3 rounded-lg text-sm bg-[#F6EFE2] dark:bg-[#26191B] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F2E8D9] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1">
                Encuadernación
              </label>
              <select
                value={surface}
                onChange={(e) => setSurface(e.target.value as CollectionSurface)}
                className="w-full h-10 px-3 rounded-lg text-sm bg-[#F6EFE2] dark:bg-[#26191B] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F2E8D9]"
              >
                <option value="burgundy">Vino tinto</option>
                <option value="parchment">Pergamino</option>
                <option value="forest">Bosque nocturno</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1">
              Descripción breve
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Qué tipo de páginas habitan este estante..."
              className="w-full h-10 px-3 rounded-lg text-sm bg-[#F6EFE2] dark:bg-[#26191B] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F2E8D9] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1.5">
              Emblema de la colección
            </label>
            <EmblemPicker value={emblem} onChange={setEmblem} />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF] text-xs font-medium cursor-pointer"
            >
              {formMode === 'edit' ? 'Guardar cambios' : 'Guardar colección'}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2 rounded-lg text-xs text-[#6B574E] dark:text-[#A39080] hover:underline cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {collections.length === 0 ? (
        <div className="rounded-xl border border-[#DFD2BE] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1E1416] p-10 text-center space-y-3">
          <FlourishDivider className="max-w-[180px] mx-auto text-[#8E735B] dark:text-[#C89E62]" compact />
          <p className="font-literary text-2xl text-[#2B1B18] dark:text-[#F2E8D9]">
            Aún no hay colecciones creadas
          </p>
          <button data-editar
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF] text-xs font-medium cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Crear primera colección
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {collections.map((col) => {
            const items = published.filter((w) => w.collectionId === col.id);
            const isDeleting = confirmDeleteId === col.id;
            const surfaceClass =
              col.surface === 'burgundy'
                ? 'bg-[#3D1B20] dark:bg-[#2F1418] text-[#F3ECE1] border-[#6B3B40] dark:border-[#8C735B]/55'
                : col.surface === 'forest'
                  ? 'bg-[#1E2A23] dark:bg-[#17221B] text-[#EDE2CF] border-[#425A48] dark:border-[#8BA078]/40'
                  : 'bg-[#EADBC8] dark:bg-[#271C1D] text-[#2F1D19] dark:text-[#F3ECE1] border-[#BFA88B] dark:border-[#5D4441]';

            return (
              <article
                key={col.id}
                className={`group text-left rounded-xl border p-2 transition-transform duration-200 hover:-translate-y-0.5 shadow-sm ${surfaceClass}`}
              >
                <div className="rounded-[9px] border border-current/25 p-5 flex flex-col justify-between min-h-[200px]">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenCollection(col.id)}
                      aria-label={`Abrir colección ${col.name}`}
                      className="cursor-pointer focus:outline-none"
                    >
                      <CollectionEmblem type={col.emblem} className="w-11 h-11 opacity-90 group-hover:scale-105 transition-transform" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      <span className="font-literary italic text-sm tabular-nums opacity-80 mr-1">
                        {items.length} {items.length === 1 ? 'escrito' : 'escritos'}
                      </span>
                      <button data-editar
                        type="button"
                        onClick={() => openEdit(col)}
                        title={`Editar ${col.name}`}
                        aria-label={`Editar colección ${col.name}`}
                        className="p-1.5 rounded-md opacity-75 hover:opacity-100 hover:bg-black/15 dark:hover:bg-white/10 transition-all cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button data-editar
                        type="button"
                        onClick={() => setConfirmDeleteId(isDeleting ? null : col.id)}
                        title={`Eliminar ${col.name}`}
                        aria-label={`Eliminar colección ${col.name}`}
                        className="p-1.5 rounded-md opacity-75 hover:opacity-100 hover:bg-black/15 dark:hover:bg-white/10 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {isDeleting ? (
                    <div className="mt-4 rounded-lg border border-current/30 bg-black/15 dark:bg-black/30 p-3 space-y-2">
                      <p className="text-xs leading-snug">
                        ¿Eliminar <strong>«{col.name}»</strong>?
                        {items.length > 0 && ' Los escritos quedarán sin asignar a este estante.'}
                      </p>
                      <div className="flex items-center gap-2">
                        <button data-editar
                          type="button"
                          onClick={() => {
                            onDeleteCollection(col.id);
                            setConfirmDeleteId(null);
                            if (editingId === col.id) closeForm();
                          }}
                          className="px-2.5 py-1 rounded text-[11px] font-medium bg-[#8E2E38] text-white cursor-pointer"
                        >
                          Confirmar
                        </button>
                        <button data-editar
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 text-[11px] opacity-85 hover:underline cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenCollection(col.id)}
                      className="mt-4 text-left cursor-pointer focus:outline-none"
                    >
                      <h3 className="font-literary italic text-2xl font-semibold group-hover:underline decoration-current/40 underline-offset-4">
                        {col.name}
                      </h3>
                      <p className="text-xs opacity-80 mt-1.5 leading-relaxed">{col.description}</p>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. ATLAS EMOCIONAL (Iconos personalizables + Emociones editables)          */
/* -------------------------------------------------------------------------- */
export function AtlasView({
  writings,
  emotions,
  unlockedIds,
  onReadWriting,
  onAddEmotion,
  onUpdateEmotion,
  onDeleteEmotion,
}: {
  writings: Writing[];
  emotions: EmotionConfig[];
  unlockedIds: Set<string>;
  onReadWriting: (w: Writing) => void;
  onAddEmotion: (em: Omit<EmotionConfig, 'id'>) => void;
  onUpdateEmotion: (id: string, em: Omit<EmotionConfig, 'id'>) => void;
  onDeleteEmotion: (id: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(() => emotions[0]?.id ?? '');
  const [editorMode, setEditorMode] = useState<'closed' | 'create' | 'edit'>('closed');
  const [editingEmotionId, setEditingEmotionId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [tone, setTone] = useState('');
  const [nuance, setNuance] = useState('');
  const [accent, setAccent] = useState(EMOTION_COLORS[0].hex);
  const [emblem, setEmblem] = useState<EmblemId>('heart');

  useEffect(() => {
    if (emotions.length > 0 && !emotions.some((e) => e.id === selectedId)) {
      setSelectedId(emotions[0].id);
    }
  }, [emotions, selectedId]);

  const selectedEmotion = emotions.find((e) => e.id === selectedId) ?? emotions[0];
  const published = writings.filter((w) => !w.isDraft);

  const emotionCounts = useMemo(() => {
    const map = new Map<string, Writing[]>();
    emotions.forEach((e) => map.set(e.tone, []));
    published.forEach((w) => {
      const current = map.get(w.emotion) ?? [];
      current.push(w);
      map.set(w.emotion, current);
    });
    return map;
  }, [published, emotions]);

  const matching = selectedEmotion ? emotionCounts.get(selectedEmotion.tone) ?? [] : [];

  const openCreate = () => {
    setEditorMode('create');
    setEditingEmotionId(null);
    setTone('');
    setNuance('');
    setAccent(EMOTION_COLORS[0].hex);
    setEmblem('heart');
  };

  const openEdit = (em: EmotionConfig) => {
    setEditorMode('edit');
    setEditingEmotionId(em.id);
    setTone(em.tone);
    setNuance(em.nuance);
    setAccent(em.accent);
    setEmblem(em.emblem);
    setConfirmDeleteId(null);
  };

  const handleSubmitEmotion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tone.trim()) return;
    const payload = {
      tone: tone.trim(),
      nuance: nuance.trim() || 'Matiz emocional personal',
      accent,
      emblem,
    };
    if (editorMode === 'edit' && editingEmotionId) {
      onUpdateEmotion(editingEmotionId, payload);
    } else {
      onAddEmotion(payload);
    }
    setEditorMode('closed');
    setEditingEmotionId(null);
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8CBB8]/70 dark:border-[#3B282A] pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-[#6A1821] dark:text-[#C89E62]" />
            <h2 className="font-literary text-3xl font-semibold text-[#2B1B18] dark:text-[#F2E8D9]">
              Atlas emocional
            </h2>
          </div>
          <p className="text-sm text-[#6B574E] dark:text-[#A39080] mt-1">
            Cartografía íntima de tus estados de ánimo; personaliza cada emoción con cualquier icono del repertorio.
          </p>
        </div>

        <button data-editar
          type="button"
          onClick={() => (editorMode === 'create' ? setEditorMode('closed') : openCreate())}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF4EB] text-xs font-medium cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          Nueva emoción
        </button>
      </div>

      {editorMode !== 'closed' && (
        <form
          onSubmit={handleSubmitEmotion}
          className="rounded-xl border border-[#D8CBB8] dark:border-[#473134] bg-[#FAF6EF] dark:bg-[#1E1416] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-literary text-2xl font-semibold text-[#2B1B18] dark:text-[#F2E8D9]">
              {editorMode === 'edit' ? 'Editar emoción e icono' : 'Agregar estado emocional'}
            </h3>
            <button
              type="button"
              onClick={() => setEditorMode('closed')}
              className="text-xs text-[#7D685E] dark:text-[#A39080] hover:underline cursor-pointer"
            >
              Cerrar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1">
                Nombre de la emoción
              </label>
              <input
                type="text"
                required
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                placeholder="Ej. Calma nocturna, Euforia, Duelo..."
                className="w-full h-10 px-3 rounded-lg text-sm bg-[#F6EFE2] dark:bg-[#26191B] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F2E8D9] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1">
                Descripción o matiz
              </label>
              <input
                type="text"
                value={nuance}
                onChange={(e) => setNuance(e.target.value)}
                placeholder="Breve descripción poética..."
                className="w-full h-10 px-3 rounded-lg text-sm bg-[#F6EFE2] dark:bg-[#26191B] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F2E8D9] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1.5">
              Color en la brújula
            </label>
            <div className="flex flex-wrap gap-2">
              {EMOTION_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setAccent(c.hex)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer ${
                    accent === c.hex
                      ? 'border-[#2B1B18] dark:border-[#F3ECE1] bg-[#EFE3CF] dark:bg-[#2C1C1F] font-medium'
                      : 'border-[#D8CBB8] dark:border-[#473134]'
                  }`}
                >
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: c.hex }} />
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1.5">
              Icono de la emoción
            </label>
            <EmblemPicker value={emblem} onChange={setEmblem} compact />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF] text-xs font-medium cursor-pointer"
            >
              {editorMode === 'edit' ? 'Guardar emoción' : 'Añadir al Atlas'}
            </button>
            <button
              type="button"
              onClick={() => setEditorMode('closed')}
              className="px-4 py-2 text-xs text-[#6B574E] dark:text-[#A39080] hover:underline cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
        {/* Compass selector */}
        <div className="rounded-xl border border-[#DFD2BE] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1E1416] p-5 space-y-4">
          <div className="relative mx-auto w-52 h-52 flex items-center justify-center">
            <svg viewBox="0 0 220 220" className="w-full h-full text-[#8E735B] dark:text-[#C89E62]">
              <circle cx="110" cy="110" r="96" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeDasharray="3 4" />
              <circle cx="110" cy="110" r="64" fill="none" stroke="currentColor" strokeOpacity="0.3" />
              <line x1="110" y1="8" x2="110" y2="212" stroke="currentColor" strokeOpacity="0.18" />
              <line x1="8" y1="110" x2="212" y2="110" stroke="currentColor" strokeOpacity="0.18" />
              {emotions.map((e, idx) => {
                const angle = (idx * Math.PI * 2) / Math.max(emotions.length, 1) - Math.PI / 2;
                const count = (emotionCounts.get(e.tone) ?? []).length;
                const r = 44 + Math.min(count, 4) * 11;
                const x = 110 + Math.cos(angle) * r;
                const y = 110 + Math.sin(angle) * r;
                const isSelected = selectedEmotion?.id === e.id;
                return (
                  <g
                    key={e.id}
                    onClick={() => setSelectedId(e.id)}
                    className="cursor-pointer"
                  >
                    <line
                      x1="110"
                      y1="110"
                      x2={x}
                      y2={y}
                      stroke={isSelected ? '#8E2E38' : 'currentColor'}
                      strokeOpacity={isSelected ? 0.85 : 0.35}
                      strokeWidth={isSelected ? 2 : 1.2}
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 10 : 6.5}
                      fill={e.accent}
                      stroke="#FAF6EF"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })}
              <circle cx="110" cy="110" r="5" fill="currentColor" />
            </svg>
          </div>

          <div className="space-y-1.5">
            {emotions.map((e) => {
              const count = (emotionCounts.get(e.tone) ?? []).length;
              const active = selectedEmotion?.id === e.id;
              const isConfirming = confirmDeleteId === e.id;
              return (
                <div
                  key={e.id}
                  className={`rounded-lg transition-colors ${
                    active
                      ? 'bg-[#EFE3CF] dark:bg-[#2C1C1F] text-[#2B1B18] dark:text-[#F2E8D9]'
                      : 'text-[#5C4740] dark:text-[#B8A595] hover:bg-[#F3E9D8] dark:hover:bg-[#25181A]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedId(e.id)}
                      className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-current/15 bg-[#FAF6EF]/80 dark:bg-[#191012]"
                        style={{ color: e.accent }}
                      >
                        <EmblemSvg type={e.emblem} className="w-6 h-6" />
                      </span>
                      <div className="min-w-0">
                        <p className={`text-sm truncate ${active ? 'font-medium' : ''}`}>{e.tone}</p>
                        <p className="text-[11px] opacity-75 truncate">{e.nuance}</p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <span className="font-literary text-lg tabular-nums mr-1">{count}</span>
                      <button data-editar
                        type="button"
                        onClick={() => openEdit(e)}
                        title={`Personalizar ${e.tone}`}
                        aria-label={`Personalizar ${e.tone}`}
                        className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 opacity-70 hover:opacity-100 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {emotions.length > 1 && (
                        <button data-editar
                          type="button"
                          onClick={() => setConfirmDeleteId(isConfirming ? null : e.id)}
                          title={`Eliminar ${e.tone}`}
                          aria-label={`Eliminar ${e.tone}`}
                          className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 opacity-70 hover:opacity-100 hover:text-[#8A232D] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isConfirming && (
                    <div className="px-3 pb-2.5 flex items-center justify-between gap-2 text-[11px]">
                      <span>¿Quitar «{e.tone}» del Atlas?</span>
                      <div className="flex items-center gap-2">
                        <button data-editar
                          type="button"
                          onClick={() => {
                            onDeleteEmotion(e.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2 py-0.5 rounded bg-[#7A1F28] text-white font-medium cursor-pointer"
                        >
                          Eliminar
                        </button>
                        <button data-editar
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="opacity-75 hover:underline cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected emotion writings */}
        {selectedEmotion && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="w-11 h-11 rounded-xl border border-[#DFD2BE] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1E1416] flex items-center justify-center shrink-0"
                  style={{ color: selectedEmotion.accent }}
                >
                  <EmblemSvg type={selectedEmotion.emblem} className="w-8 h-8" />
                </span>
                <div>
                  <h3 className="font-literary text-2xl font-semibold text-[#2B1B18] dark:text-[#F2E8D9]">
                    Páginas bajo “{selectedEmotion.tone}”
                  </h3>
                  <p className="text-xs text-[#7D685E] dark:text-[#A39080]">
                    {selectedEmotion.nuance}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button data-editar
                  type="button"
                  onClick={() => openEdit(selectedEmotion)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8CBB8] dark:border-[#473134] bg-[#FAF6EF] dark:bg-[#1E1416] text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] hover:border-[#BFA88B] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Cambiar icono
                </button>
                <span className="text-xs text-[#7D685E] dark:text-[#A39080] tabular-nums">
                  {matching.length} {matching.length === 1 ? 'escrito' : 'escritos'}
                </span>
              </div>
            </div>

            {matching.length === 0 ? (
              <div className="rounded-xl border border-[#DFD2BE] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1E1416] p-8 text-center">
                <p className="font-literary text-xl text-[#2B1B18] dark:text-[#F2E8D9]">
                  Aún no hay escritos etiquetados con {selectedEmotion.tone}.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {matching.map((w) => {
                  const isLocked = Boolean(w.passwordLock) && !unlockedIds.has(w.id);
                  return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onReadWriting(w)}
                    className="w-full text-left rounded-xl border border-[#DFD2BE] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1E1416] hover:border-[#C5B195] dark:hover:border-[#624739] p-5 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#7D685E] dark:text-[#A39080]">
                      <span className="flex items-center gap-1.5">
                        {w.categoryLabel} · {w.displayDate}
                        {isLocked && (
                          <Lock
                            className="w-3 h-3 text-[#8D6838] dark:text-[#D4AF74]"
                            aria-label="Escrito protegido"
                          />
                        )}
                      </span>
                      <span className="tabular-nums">
                        {isLocked ? 'Protegido' : `${estimateReadingMinutes(w.content)} min lectura`}
                      </span>
                    </div>
                    <h4 className="font-literary text-2xl font-semibold text-[#2B1B18] dark:text-[#F2E8D9] mt-1">
                      {w.title}
                    </h4>
                    <p
                      className={`text-sm mt-1.5 leading-relaxed ${
                        isLocked
                          ? 'italic text-[#7D685E] dark:text-[#A39080]'
                          : 'text-[#5C4740] dark:text-[#C4B2A0]'
                      }`}
                    >
                      {isLocked ? 'Escrito protegido · Requiere contraseña' : w.excerpt}
                    </p>
                  </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. LÍNEA DE TIEMPO                                                         */
/* -------------------------------------------------------------------------- */
export function LineaDeTiempoView({
  writings,
  unlockedIds,
  onReadWriting,
}: {
  writings: Writing[];
  unlockedIds: Set<string>;
  onReadWriting: (w: Writing) => void;
}) {
  const sorted = useMemo(
    () =>
      [...writings]
        .filter((w) => !w.isDraft)
        .sort((a, b) => b.dateISO.localeCompare(a.dateISO)),
    [writings]
  );

  return (
    <div className="space-y-6 pb-8">
      <div className="border-b border-[#D8CBB8]/70 dark:border-[#3B282A] pb-4">
        <div className="flex items-center gap-2.5">
          <Clock className="w-5 h-5 text-[#6A1821] dark:text-[#C89E62]" />
          <h2 className="font-literary text-3xl font-semibold text-[#2B1B18] dark:text-[#F2E8D9]">
            Línea de tiempo
          </h2>
        </div>
        <p className="text-sm text-[#6B574E] dark:text-[#A39080] mt-1">
          Recorrido cronológico por tus manuscritos y estaciones de escritura.
        </p>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-xl border border-[#DFD2BE] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1E1416] p-10 text-center space-y-2">
          <FlourishDivider className="max-w-[180px] mx-auto text-[#8E735B] dark:text-[#C89E62]" compact />
          <p className="font-literary text-2xl text-[#2B1B18] dark:text-[#F2E8D9]">
            Aún no hay escritos en tu línea de tiempo
          </p>
          <p className="text-sm text-[#7D685E] dark:text-[#A39080]">
            Publica tu primer escrito para verlo aquí cronológicamente.
          </p>
        </div>
      ) : (
        <div className="relative pl-6 sm:pl-8 space-y-5 before:content-[''] before:absolute before:left-2.5 sm:before:left-3 before:top-2 before:bottom-2 before:w-[1px] before:bg-[#D8CBB8] dark:before:bg-[#473134]">
          {sorted.map((w) => {
            const isLocked = Boolean(w.passwordLock) && !unlockedIds.has(w.id);
            return (
            <div key={w.id} className="relative">
              <span
                className="absolute -left-[22px] sm:-left-[24px] top-6 w-2.5 h-2.5 rotate-45 bg-[#6A1821] dark:bg-[#C89E62] border border-[#FAF6EF] dark:border-[#140D0E]"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => onReadWriting(w)}
                className="w-full text-left rounded-xl border border-[#DFD2BE] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1E1416] hover:border-[#C5B195] dark:hover:border-[#624739] p-5 transition-colors cursor-pointer"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7D685E] dark:text-[#A39080]">
                  <span className="font-medium text-[#5A2C27] dark:text-[#D4AF74] flex items-center gap-1.5">
                    {w.displayDate}
                    {isLocked && (
                      <Lock
                        className="w-3 h-3 text-[#8D6838] dark:text-[#D4AF74]"
                        aria-label="Escrito protegido"
                      />
                    )}
                  </span>
                  <span>
                    {w.categoryLabel} · {w.emotion}
                  </span>
                </div>
                <h3 className="font-literary text-2xl font-semibold text-[#2B1B18] dark:text-[#F2E8D9] mt-1">
                  {w.title}
                </h3>
                <p
                  className={`text-sm mt-1.5 leading-relaxed ${
                    isLocked
                      ? 'italic text-[#7D685E] dark:text-[#A39080]'
                      : 'text-[#5C4740] dark:text-[#C4B2A0]'
                  }`}
                >
                  {isLocked ? 'Escrito protegido · Requiere contraseña' : w.excerpt}
                </p>
              </button>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. INVITADOS (Lista estática con ID seguro, Nombre, Gmail y Sexo)          */
/* -------------------------------------------------------------------------- */
const GMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;

export function InvitadosView({
  guests,
  onAddGuest,
  onRemoveGuest,
}: {
  guests: GuestReader[];
  onAddGuest: (g: Omit<GuestReader, 'id'>) => void;
  onRemoveGuest: (guestId: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [gmail, setGmail] = useState('');
  const [sex, setSex] = useState<GuestSex | ''>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const resetForm = () => {
    setName('');
    setGmail('');
    setSex('');
    setFormError(null);
    setShowForm(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanGmail = gmail.trim().toLowerCase();

    if (!cleanName) {
      setFormError('Ingresa el nombre de la persona.');
      return;
    }
    if (!GMAIL_REGEX.test(cleanGmail)) {
      setFormError('El correo debe ser una dirección válida de Gmail (@gmail.com).');
      return;
    }
    if (guests.some((g) => g.gmail.toLowerCase() === cleanGmail)) {
      setFormError('Ese correo de Gmail ya está registrado en la lista.');
      return;
    }
    if (!sex) {
      setFormError('Selecciona el sexo de la persona.');
      return;
    }

    onAddGuest({
      name: cleanName,
      gmail: cleanGmail,
      sex,
    });
    resetForm();
  };

  const handleCopyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(`${location.origin}${location.pathname}#k=${encodeURIComponent(id)}`); // enlace de acceso
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8CBB8]/70 dark:border-[#3B282A] pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#6A1821] dark:text-[#C89E62]" />
            <h2 className="font-literary text-3xl font-semibold text-[#2B1B18] dark:text-[#F2E8D9]">
              Invitados
            </h2>
          </div>
          <p className="text-sm text-[#6B574E] dark:text-[#A39080] mt-1">
            Registro estático de personas con nombre, correo Gmail, sexo e identificador único seguro.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setShowForm((v) => !v);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF4EB] text-xs font-medium cursor-pointer whitespace-nowrap"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Agregar persona
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#D8CBB8] dark:border-[#473134] bg-[#FAF6EF] dark:bg-[#1E1416] p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-literary text-xl font-semibold text-[#2B1B18] dark:text-[#F2E8D9]">
              Registrar nueva persona
            </h3>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#6B574E] dark:text-[#A39080]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#6A1821] dark:text-[#C89E62]" />
              El ID único seguro se generará automáticamente
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div>
              <label
                htmlFor="guest-name"
                className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1"
              >
                Nombre
              </label>
              <input
                id="guest-name"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setFormError(null);
                }}
                placeholder="Nombre completo"
                className="w-full h-10 px-3 rounded-lg text-sm bg-[#F6EFE2] dark:bg-[#26191B] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F2E8D9] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="guest-gmail"
                className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1"
              >
                Correo electrónico de Gmail
              </label>
              <input
                id="guest-gmail"
                type="email"
                required
                value={gmail}
                onChange={(e) => {
                  setGmail(e.target.value);
                  setFormError(null);
                }}
                placeholder="nombre@gmail.com"
                className="w-full h-10 px-3 rounded-lg text-sm bg-[#F6EFE2] dark:bg-[#26191B] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F2E8D9] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="guest-sex"
                className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1"
              >
                Sexo
              </label>
              <select
                id="guest-sex"
                required
                value={sex}
                onChange={(e) => {
                  setSex(e.target.value as GuestSex | '');
                  setFormError(null);
                }}
                className="w-full h-10 px-3 rounded-lg text-sm bg-[#F6EFE2] dark:bg-[#26191B] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F2E8D9] focus:outline-none"
              >
                <option value="">Seleccionar sexo...</option>
                <option value="Femenino">Femenino</option>
                <option value="Masculino">Masculino</option>
                <option value="Otro">Otro</option>
              </select>
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-[#8A232D] dark:text-[#E28A8A]">
              {formError}
            </p>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF] text-xs font-medium cursor-pointer"
            >
              Guardar en la lista
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 text-xs text-[#7D685E] dark:text-[#A39080] hover:underline cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {guests.length === 0 ? (
        <div className="rounded-xl border border-[#DFD2BE] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1E1416] p-10 text-center space-y-3">
          <FlourishDivider className="max-w-[180px] mx-auto text-[#8E735B] dark:text-[#C89E62]" compact />
          <p className="font-literary text-2xl text-[#2B1B18] dark:text-[#F2E8D9]">
            La lista de invitados está vacía
          </p>
          <p className="text-sm text-[#7D685E] dark:text-[#A39080] max-w-md mx-auto">
            Agrega a una persona con su nombre, correo de Gmail y sexo; se generará un identificador único seguro y aparecerá en la tabla.
          </p>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF] text-xs font-medium cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Agregar primera persona
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-[#DFD2BE] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1E1416] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DFD2BE] dark:border-[#3B282A] bg-[#F3E9D8]/80 dark:bg-[#25181A] text-[11.5px] uppercase tracking-wider text-[#6B574E] dark:text-[#B8A595]">
                  <th scope="col" className="py-3 px-4 font-semibold">
                    ID único seguro
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Nombre
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Correo Gmail
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Sexo
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold text-right">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBDCCB]/75 dark:divide-[#332224] text-sm">
                {guests.map((guest) => {
                  const isDeleting = confirmDeleteId === guest.id;
                  return (
                    <tr
                      key={guest.id}
                      className="hover:bg-[#F5ECE0]/60 dark:hover:bg-[#241719] transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono text-xs text-[#5C4740] dark:text-[#D4AF74] whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <span>{guest.id}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopyId(guest.id)}
                            title="Copiar enlace de acceso"
                            aria-label={`Copiar enlace de acceso de ${guest.name}`}
                            className="p-1 rounded hover:bg-[#E7D8C3] dark:hover:bg-[#352326] text-[#7D685E] dark:text-[#A39080] cursor-pointer"
                          >
                            {copiedId === guest.id ? (
                              <Check className="w-3.5 h-3.5 text-[#4E7A51] dark:text-[#8BA078]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-literary text-lg font-semibold text-[#2B1B18] dark:text-[#F2E8D9] whitespace-nowrap">
                        {guest.name}
                      </td>
                      <td className="py-3.5 px-4 text-[#4A3530] dark:text-[#DFCFBA] whitespace-nowrap">
                        {guest.gmail}
                      </td>
                      <td className="py-3.5 px-4 text-[#5C4740] dark:text-[#C8B7A4] whitespace-nowrap">
                        {guest.sex}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {isDeleting ? (
                          <span className="inline-flex items-center gap-2 text-xs">
                            <button data-editar
                              type="button"
                              onClick={() => {
                                onRemoveGuest(guest.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 rounded bg-[#7A1F28] text-white font-medium cursor-pointer"
                            >
                              Confirmar
                            </button>
                            <button data-editar
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[#7D685E] dark:text-[#A39080] hover:underline cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </span>
                        ) : (
                          <button data-editar
                            type="button"
                            onClick={() => setConfirmDeleteId(guest.id)}
                            aria-label={`Eliminar a ${guest.name}`}
                            className="p-1.5 rounded-lg text-[#7D685E] dark:text-[#A39080] hover:text-[#8A232D] dark:hover:text-[#E28A8A] hover:bg-[#EFE3CF] dark:hover:bg-[#2C1D20] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. BORRADORES                                                              */
/* -------------------------------------------------------------------------- */
export function BorradoresView({
  writings,
  unlockedIds,
  onEditWriting,
  onPublishDraft,
  onDeleteWriting,
  onNewDraft,
}: {
  writings: Writing[];
  unlockedIds: Set<string>;
  onEditWriting: (w: Writing) => void;
  onPublishDraft: (id: string) => void;
  onDeleteWriting: (id: string) => void;
  onNewDraft: () => void;
}) {
  const drafts = writings.filter((w) => w.isDraft);

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8CBB8]/70 dark:border-[#3B282A] pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <PenLine className="w-5 h-5 text-[#6A1821] dark:text-[#C89E62]" />
            <h2 className="font-literary text-3xl font-semibold text-[#2B1B18] dark:text-[#F2E8D9]">
              Borradores en curso
            </h2>
          </div>
          <p className="text-sm text-[#6B574E] dark:text-[#A39080] mt-1">
            Páginas en reposo antes de pasar al catálogo principal.
          </p>
        </div>

        <button
          type="button"
          onClick={onNewDraft}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF4EB] text-xs font-medium cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          Nuevo borrador
        </button>
      </div>

      {drafts.length === 0 ? (
        <div className="rounded-xl border border-[#DFD2BE] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1E1416] p-10 text-center space-y-3">
          <FlourishDivider className="max-w-[180px] mx-auto text-[#8E735B] dark:text-[#C89E62]" compact />
          <p className="font-literary text-2xl text-[#2B1B18] dark:text-[#F2E8D9]">
            Tu mesa de borradores está despejada
          </p>
          <p className="text-sm text-[#7D685E] dark:text-[#A39080]">
            Puedes comenzar un borrador aquí o guardar cualquier escrito sin terminar.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {drafts.map((d) => {
            const words = d.content.trim().split(/\s+/).filter(Boolean).length;
            const isLocked = Boolean(d.passwordLock) && !unlockedIds.has(d.id);
            return (
              <div
                key={d.id}
                className="rounded-xl border border-[#DFD2BE] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1E1416] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="text-xs text-[#7D685E] dark:text-[#A39080] flex items-center gap-1.5">
                    <span>{d.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{d.displayDate}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {isLocked ? 'Protegido' : `${words} palabras`}
                    </span>
                    {isLocked && (
                      <Lock
                        className="w-3 h-3 text-[#8D6838] dark:text-[#D4AF74]"
                        aria-label="Borrador protegido"
                      />
                    )}
                  </div>
                  <h3 className="font-literary text-2xl font-semibold text-[#2B1B18] dark:text-[#F2E8D9]">
                    {d.title}
                  </h3>
                  <p
                    className={`text-sm line-clamp-2 ${
                      isLocked
                        ? 'italic text-[#7D685E] dark:text-[#A39080]'
                        : 'text-[#5C4740] dark:text-[#C4B2A0]'
                    }`}
                  >
                    {isLocked ? 'Escrito protegido · Requiere contraseña' : d.excerpt || d.content}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button data-editar
                    type="button"
                    onClick={() => onEditWriting(d)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D8CBB8] dark:border-[#4B3436] bg-[#F6EFE2] dark:bg-[#26191B] text-xs font-medium text-[#2B1B18] dark:text-[#F2E8D9] hover:bg-[#EFE3CF] dark:hover:bg-[#312124] cursor-pointer whitespace-nowrap"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Continuar
                  </button>
                  <button
                    type="button"
                    onClick={() => onPublishDraft(d.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-xs font-medium text-[#FAF6EF] hover:opacity-90 cursor-pointer whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Publicar
                  </button>
                  <button data-editar
                    type="button"
                    onClick={() => onDeleteWriting(d.id)}
                    aria-label={`Eliminar borrador ${d.title}`}
                    className="p-2 rounded-lg text-[#7D685E] dark:text-[#A39080] hover:text-[#8A232D] dark:hover:text-[#E28A8A] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
