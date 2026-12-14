import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Edit3,
  Feather,
  Library,
  Lock,
  Moon,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { LIBRARY_ARTWORK } from '../data/initialLibrary';
import { Collection, CollectionId, NavSection, Writing } from '../types/library';
import {
  CollectionEmblem,
  FlourishDivider,
  GuardianAmbigramN,
  GuardianDiceIcon,
  VictorianCorner,
  WatercolorLeavesCorner,
} from './Ornaments';

interface HomeViewProps {
  writings: Writing[];
  collections: Collection[];
  unlockedIds: Set<string>;
  searchQuery: string;
  readerName: string;
  greetingMode: string;
  onClearSearch: () => void;
  onReadWriting: (writing: Writing) => void;
  onEditWriting: (writing: Writing) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteWriting: (id: string) => void;
  onNavigate: (section: NavSection, filterCollection?: CollectionId | 'favoritos') => void;
  onNewWriting: () => void;
  onRandomReading: () => void;
  onFocusSearch: () => void;
}

export function HomeView({
  writings,
  collections,
  unlockedIds,
  searchQuery,
  readerName,
  greetingMode,
  onClearSearch,
  onReadWriting,
  onEditWriting,
  onToggleFavorite,
  onDeleteWriting,
  onNavigate,
  onNewWriting,
  onRandomReading,
  onFocusSearch,
}: HomeViewProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const publishedWritings = writings.filter((w) => !w.isDraft);
  const favoritesCount = publishedWritings.filter((w) => w.isFavorite).length;

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const filteredWritings = trimmedQuery
    ? publishedWritings.filter((w) => {
        const isLocked = Boolean(w.passwordLock) && !unlockedIds.has(w.id);
        return (
          w.title.toLowerCase().includes(trimmedQuery) ||
          w.categoryLabel.toLowerCase().includes(trimmedQuery) ||
          w.emotion.toLowerCase().includes(trimmedQuery) ||
          (!isLocked &&
            (w.excerpt.toLowerCase().includes(trimmedQuery) ||
              w.content.toLowerCase().includes(trimmedQuery)))
        );
      })
    : publishedWritings.slice(0, 3);

  const collectionCardStyle = (surface: Collection['surface']) => {
    if (surface === 'burgundy') {
      return {
        outer:
          'bg-[#3D1B20] dark:bg-[#2F1418] text-[#F3ECE1] border-[#6B3B40] dark:border-[#8C735B]/55',
        innerFrame: 'border-[#C8A169]/42 dark:border-[#C8A169]/34',
        emblem: 'text-[#DFBE8C]',
        muted: 'text-[#DEC8A9]/85',
      };
    }
    if (surface === 'forest') {
      return {
        outer:
          'bg-[#1E2A23] dark:bg-[#17221B] text-[#EDE2CF] border-[#425A48] dark:border-[#8BA078]/40',
        innerFrame: 'border-[#C2A470]/38 dark:border-[#C2A470]/30',
        emblem: 'text-[#D6BD8D]',
        muted: 'text-[#D3CBB9]/85',
      };
    }
    return {
      outer:
        'bg-[#EADBC8] dark:bg-[#271C1D] text-[#2F1D19] dark:text-[#F3ECE1] border-[#BFA88B] dark:border-[#5D4441]',
      innerFrame: 'border-[#8C735B]/45 dark:border-[#C89E62]/32',
      emblem: 'text-[#5A3D31] dark:text-[#CFA972]',
      muted: 'text-[#5E493F] dark:text-[#B8A594]',
    };
  };

  return (
    <div className="space-y-6 pb-8">
      {/* =================================================================== */}
      {/* BANNER DE BIENVENIDA — Bloque fácil de sustituir / ajustar imagen    */}
      {/* =================================================================== */}
      <section className="relative rounded-xl overflow-hidden border border-[#D8CBB8] dark:border-[#3D2A2C] bg-[#EFE6D8] dark:bg-[#1B1113] min-h-[222px] sm:min-h-[246px] flex items-center shadow-sm transition-colors duration-300">
        {/* Imagen de fondo del banner (ajustar object-position o cambiar LIBRARY_ARTWORK.heroDesk) */}
        <img
          src={LIBRARY_ARTWORK.heroDesk}
          alt="Escritorio literario con libro antiguo cerrado y separador 128, flor vino tinto, taza de café, pluma y borde de laptop"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-[92%_55%] dark:brightness-[0.72] dark:contrast-[1.06] dark:saturate-[0.88] transition-all duration-300"
        />

        {/* Degradado suave hacia marfil #EFE6D8 a la izquierda (Modo claro) */}
        <div
          className="absolute inset-0 dark:hidden"
          style={{
            background:
              'linear-gradient(90deg, #EFE6D8 0%, rgba(239,230,216,0.96) 28%, rgba(239,230,216,0.58) 44%, rgba(239,230,216,0.08) 66%, transparent 100%)',
          }}
          aria-hidden="true"
        />

        {/* Degradado nocturno cálido (Modo oscuro) */}
        <div
          className="absolute inset-0 hidden dark:block"
          style={{
            background:
              'linear-gradient(90deg, #170E10 0%, rgba(23,14,16,0.95) 33%, rgba(23,14,16,0.7) 54%, rgba(20,13,14,0.32) 82%, rgba(20,13,14,0.18) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Hero Calligraphic Typography */}
        <div className="relative z-10 px-6 sm:px-9 py-6 max-w-xl">
          <h2 className="font-script text-[48px] sm:text-[52px] leading-[1.02] text-[#2A1916] dark:text-[#F3ECE1] text-balance drop-shadow-[0_1px_0_rgba(255,255,255,0.25)] dark:drop-shadow-none">
            {greetingMode} {readerName}
          </h2>
          <p className="font-literary italic text-[17px] sm:text-[19px] leading-snug text-[#46312C] dark:text-[#DFCFBA] mt-2.5 max-w-md">
            “No sé expresar mis emociones, así que les presto estas páginas para que hablen.”
          </p>
          <div className="my-3.5 max-w-[260px] text-[#7D6048] dark:text-[#C89E62]">
            <FlourishDivider compact />
          </div>
          <p className="text-[13.5px] font-medium text-[#523D36] dark:text-[#C8B7A4]">
            Pensamientos, ideas y pequeñas historias.
          </p>
        </div>
      </section>

      {/* WORKSPACE GRID: Central Column + Tarjeta del Guardián */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_276px] gap-6 items-stretch">
        {/* LEFT / CENTER COLUMN */}
        <div className="space-y-6 min-w-0">
          {/* 3 Stat Cards — Iconos lineales limpios (Pluma, Libros, Estrella) + acuarela botánica */}
          <section aria-label="Resumen de la biblioteca" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('biblioteca')}
              className="group relative overflow-hidden text-left rounded-xl border border-[#D8CBB8] dark:border-[#3D2A2C] paper-surface hover:border-[#BFA88B] dark:hover:border-[#624739] px-5 py-4.5 transition-colors duration-200 cursor-pointer"
            >
              <div className="relative z-10 flex items-center gap-3.5">
                <Feather
                  strokeWidth={1.6}
                  className="w-6 h-6 text-[#5A2C27] dark:text-[#D1A86E] shrink-0"
                />
                <div>
                  <p className="font-literary text-[32px] font-semibold leading-none tabular-nums text-[#2B1B18] dark:text-[#F3ECE1]">
                    {publishedWritings.length}
                  </p>
                  <p className="text-xs font-medium text-[#6B574E] dark:text-[#AA9788] mt-1">
                    Escritos
                  </p>
                </div>
              </div>
              <WatercolorLeavesCorner
                variant={1}
                className="pointer-events-none absolute -bottom-1 -right-1 w-28 h-20 opacity-85 dark:opacity-35 group-hover:scale-105 transition-transform duration-300"
              />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('colecciones')}
              className="group relative overflow-hidden text-left rounded-xl border border-[#D8CBB8] dark:border-[#3D2A2C] paper-surface hover:border-[#BFA88B] dark:hover:border-[#624739] px-5 py-4.5 transition-colors duration-200 cursor-pointer"
            >
              <div className="relative z-10 flex items-center gap-3.5">
                <Library
                  strokeWidth={1.6}
                  className="w-6 h-6 text-[#5A2C27] dark:text-[#D1A86E] shrink-0"
                />
                <div>
                  <p className="font-literary text-[32px] font-semibold leading-none tabular-nums text-[#2B1B18] dark:text-[#F3ECE1]">
                    {collections.length}
                  </p>
                  <p className="text-xs font-medium text-[#6B574E] dark:text-[#AA9788] mt-1">
                    Colecciones
                  </p>
                </div>
              </div>
              <WatercolorLeavesCorner
                variant={2}
                className="pointer-events-none absolute -bottom-1 -right-1 w-28 h-20 opacity-85 dark:opacity-35 group-hover:scale-105 transition-transform duration-300"
              />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('biblioteca', 'favoritos')}
              className="group relative overflow-hidden text-left rounded-xl border border-[#D8CBB8] dark:border-[#3D2A2C] paper-surface hover:border-[#BFA88B] dark:hover:border-[#624739] px-5 py-4.5 transition-colors duration-200 cursor-pointer"
            >
              <div className="relative z-10 flex items-center gap-3.5">
                <Star
                  strokeWidth={1.6}
                  className="w-6 h-6 text-[#7A1F28] dark:text-[#D1A86E] shrink-0"
                />
                <div>
                  <p className="font-literary text-[32px] font-semibold leading-none tabular-nums text-[#2B1B18] dark:text-[#F3ECE1]">
                    {favoritesCount}
                  </p>
                  <p className="text-xs font-medium text-[#6B574E] dark:text-[#AA9788] mt-1">
                    Favoritos
                  </p>
                </div>
              </div>
              <WatercolorLeavesCorner
                variant={3}
                className="pointer-events-none absolute -bottom-1 -right-1 w-28 h-20 opacity-85 dark:opacity-35 group-hover:scale-105 transition-transform duration-300"
              />
            </button>
          </section>

          {/* MIS ESCRITOS RECIENTES */}
          <section aria-labelledby="recent-writings-heading" className="space-y-3.5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <Sparkles className="w-4 h-4 text-[#5E2825] dark:text-[#C89E62] shrink-0" />
                <h3
                  id="recent-writings-heading"
                  className="font-literary text-[22px] font-semibold text-[#2B1B18] dark:text-[#F3ECE1] truncate"
                >
                  {trimmedQuery
                    ? `Resultados para “${searchQuery.trim()}” (${filteredWritings.length})`
                    : 'Mis escritos recientes'}
                </h3>
              </div>

              {trimmedQuery ? (
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="text-[13px] font-medium text-[#6A1821] dark:text-[#D4AF74] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Limpiar búsqueda
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('biblioteca')}
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5C4740] dark:text-[#C8B6A3] hover:text-[#2B1B18] dark:hover:text-[#F3ECE1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Ver todos</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {filteredWritings.length === 0 ? (
              trimmedQuery ? (
                <div className="rounded-xl border border-[#D8CBB8] dark:border-[#3D2A2C] paper-surface p-8 text-center space-y-3">
                  <p className="font-literary text-xl text-[#2B1B18] dark:text-[#F3ECE1]">
                    No se encontraron escritos que coincidan con “{searchQuery.trim()}”.
                  </p>
                  <p className="text-sm text-[#7D685E] dark:text-[#A39080]">
                    Prueba con otro título, emoción, o limpia el filtro para volver a tus escritos recientes.
                  </p>
                  <button
                    type="button"
                    onClick={onClearSearch}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#3D1B20] dark:bg-[#8E2E38] text-[#FAF6EF] text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Mostrar todos los escritos
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-[#D8CBB8] dark:border-[#3D2A2C] paper-surface p-8 text-center space-y-3">
                  <p className="font-literary text-xl text-[#2B1B18] dark:text-[#F3ECE1]">
                    Tu biblioteca aún está vacía
                  </p>
                  <p className="text-sm text-[#7D685E] dark:text-[#A39080]">
                    Crea tu primer escrito y publícalo para verlo aquí.
                  </p>
                    <button data-editar
                      type="button"
                      onClick={onNewWriting}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#3D1B20] dark:bg-[#8E2E38] text-[#FAF6EF] text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      Crear primer escrito
                    </button>
                </div>
              )
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {filteredWritings.map((writing) => {
                  const isLocked = Boolean(writing.passwordLock) && !unlockedIds.has(writing.id);
                  return (
                  <article
                    key={writing.id}
                    className="group relative flex flex-col rounded-xl border border-[#D8CBB8] dark:border-[#3D2A2C] paper-surface hover:border-[#BFA88B] dark:hover:border-[#624739] transition-colors duration-200"
                  >
                    <button
                      type="button"
                      onClick={() => onReadWriting(writing)}
                      className="text-left focus:outline-none cursor-pointer flex-1 flex flex-col"
                    >
                      <div className="relative aspect-[4/2.45] w-full overflow-hidden rounded-t-[11px] bg-gradient-to-br from-[#3D1519] to-[#210A0D]">
                        {writing.coverImage ? (
                          <img
                            src={writing.coverImage}
                            alt={writing.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-[1.03] dark:brightness-[0.88] transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#DFC092]/70">
                            <BookOpen className="w-8 h-8" />
                          </div>
                        )}
                      </div>

                      <div className="px-4 pt-3.5 pb-1.5 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-literary text-[19px] font-semibold leading-snug text-[#2B1B18] dark:text-[#F3ECE1] group-hover:text-[#6A1821] dark:group-hover:text-[#D9B37A] transition-colors line-clamp-1">
                            {writing.title}
                          </h4>
                          {isLocked && (
                            <Lock
                              className="w-3.5 h-3.5 shrink-0 text-[#8D6838] dark:text-[#D4AF74]"
                              aria-label="Escrito protegido con contraseña"
                            />
                          )}
                        </div>
                        {isLocked && (
                          <p className="text-[11.5px] italic text-[#7D685E] dark:text-[#A39080] mt-1">
                            Escrito protegido · Requiere contraseña
                          </p>
                        )}
                      </div>
                    </button>

                    <div className="px-4 pb-3.5 pt-1 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-[12px] text-[#7A645B] dark:text-[#A39080] min-w-0 truncate">
                        {writing.categoryLabel === 'Poema' ? (
                          <Moon className="w-3.5 h-3.5 shrink-0 text-[#6A4A3E] dark:text-[#C89E62]" />
                        ) : writing.categoryLabel === 'Relato' ? (
                          <Feather className="w-3.5 h-3.5 shrink-0 text-[#6A4A3E] dark:text-[#C89E62]" />
                        ) : (
                          <BookOpen className="w-3.5 h-3.5 shrink-0 text-[#6A4A3E] dark:text-[#C89E62]" />
                        )}
                        <span>{writing.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{writing.displayDate}</span>
                      </div>

                      <div className="relative flex items-center gap-1 shrink-0">
                        {writing.isFavorite && (
                          <Star
                            className="w-3.5 h-3.5 text-[#9B6A2B] dark:text-[#D4AF74] fill-current"
                            aria-label="Favorito"
                          />
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(openMenuId === writing.id ? null : writing.id);
                          }}
                          aria-label={`Opciones para ${writing.title}`}
                          className="p-1 rounded-md text-[#7D685E] dark:text-[#A39080] hover:bg-[#EFE3CF] dark:hover:bg-[#2C1D20] hover:text-[#2B1B18] dark:hover:text-[#F3ECE1] cursor-pointer"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>

                        {openMenuId === writing.id && (
                          <div
                            className="absolute right-0 bottom-7 w-44 rounded-lg border border-[#D8CBB8] dark:border-[#473134] bg-[#FAF6EF] dark:bg-[#241719] shadow-lg py-1 z-30"
                            onMouseLeave={() => setOpenMenuId(null)}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onReadWriting(writing);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-[#2B1B18] dark:text-[#F3ECE1] hover:bg-[#EFE3CF] dark:hover:bg-[#312023] cursor-pointer"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              Leer escrito
                            </button>
                            <button data-editar
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onEditWriting(writing);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-[#2B1B18] dark:text-[#F3ECE1] hover:bg-[#EFE3CF] dark:hover:bg-[#312023] cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Editar
                            </button>
                            <button data-editar
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onToggleFavorite(writing.id);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-[#2B1B18] dark:text-[#F3ECE1] hover:bg-[#EFE3CF] dark:hover:bg-[#312023] cursor-pointer"
                            >
                              <Star className="w-3.5 h-3.5" />
                              {writing.isFavorite ? 'Quitar de favoritos' : 'Marcar favorito'}
                            </button>
                            <button data-editar
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onDeleteWriting(writing.id);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-[#8A232D] dark:text-[#E28A8A] hover:bg-[#EFE3CF] dark:hover:bg-[#312023] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Eliminar
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* MIS COLECCIONES — 5 tarjetas compactas */}
          <section aria-labelledby="collections-heading" className="space-y-3.5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Library className="w-4 h-4 text-[#5E2825] dark:text-[#C89E62]" />
                <h3
                  id="collections-heading"
                  className="font-literary text-[22px] font-semibold text-[#2B1B18] dark:text-[#F3ECE1]"
                >
                  Mis colecciones
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('colecciones')}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5C4740] dark:text-[#C8B6A3] hover:text-[#2B1B18] dark:hover:text-[#F3ECE1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Ver todas</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
              {collections.slice(0, 5).map((col) => {
                const count = publishedWritings.filter((w) => w.collectionId === col.id).length;
                const styles = collectionCardStyle(col.surface);
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => onNavigate('biblioteca', col.id)}
                    className={`group relative rounded-xl border p-1.5 text-center transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer shadow-sm ${styles.outer}`}
                  >
                    <div
                      className={`relative rounded-[9px] border px-2.5 py-4 flex flex-col items-center justify-center min-h-[128px] ${styles.innerFrame}`}
                    >
                      <VictorianCorner position="tl" className={`absolute top-1 left-1 w-3.5 h-3.5 opacity-65 ${styles.emblem}`} />
                      <VictorianCorner position="tr" className={`absolute top-1 right-1 w-3.5 h-3.5 opacity-65 ${styles.emblem}`} />
                      <VictorianCorner position="bl" className={`absolute bottom-1 left-1 w-3.5 h-3.5 opacity-65 ${styles.emblem}`} />
                      <VictorianCorner position="br" className={`absolute bottom-1 right-1 w-3.5 h-3.5 opacity-65 ${styles.emblem}`} />

                      <CollectionEmblem
                        type={col.emblem}
                        className={`w-10 h-10 mb-2 group-hover:scale-105 transition-transform duration-200 ${styles.emblem}`}
                      />
                      <span className="font-literary italic text-[19px] font-medium leading-tight">
                        {col.name}
                      </span>
                      <span className={`font-literary italic text-[12.5px] tabular-nums mt-0.5 ${styles.muted}`}>
                        {count} {count === 1 ? 'escrito' : 'escritos'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* TARJETA DEL GUARDIÁN (Ilustración sombría + Ambigrama N 180° + 4 botones con Brújula) */}
        <aside aria-label="Tarjeta del Guardián" className="flex flex-col">
          <div className="relative flex-1 rounded-xl overflow-hidden border-[1.5px] border-[#7D6149] dark:border-[#8C735B]/70 bg-[#1B0A0D] text-[#F3ECE1] p-2 shadow-md flex flex-col min-h-[456px]">
            <div className="relative flex-1 rounded-[9px] border border-[#C8A169]/45 overflow-hidden flex flex-col justify-between">
              <VictorianCorner position="tl" className="pointer-events-none absolute top-1.5 left-1.5 w-5 h-5 text-[#D4AF7A]/75 z-20" />
              <VictorianCorner position="tr" className="pointer-events-none absolute top-1.5 right-1.5 w-5 h-5 text-[#D4AF7A]/75 z-20" />
              <VictorianCorner position="bl" className="pointer-events-none absolute bottom-1.5 left-1.5 w-5 h-5 text-[#D4AF7A]/75 z-20" />
              <VictorianCorner position="br" className="pointer-events-none absolute bottom-1.5 right-1.5 w-5 h-5 text-[#D4AF7A]/75 z-20" />

              {/* =============================================================== */}
              {/* ILUSTRACIÓN DEL GUARDIÁN — Bloque fácil de sustituir            */}
              {/* =============================================================== */}
              <img
                src={LIBRARY_ARTWORK.hoodedMuse}
                alt="Guardián ilustrado en sombra con ojos ámbar y lirio vino tinto"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(20,7,9,0.04) 0%, rgba(20,7,9,0.18) 44%, rgba(20,7,9,0.8) 68%, rgba(17,6,8,0.96) 100%)',
                }}
                aria-hidden="true"
              />

              {/* Espacio superior para el arco celeste, capucha y ojos ámbar */}
              <div className="relative z-10 h-36 sm:h-40 shrink-0" aria-hidden="true" />

              {/* Contenido central y pie de la Tarjeta del Guardián */}
              <div className="relative z-10 px-4 pb-6 pt-2 flex flex-col items-center text-center">
                {/* Ambigrama SVG de la N con rotación continua de +180deg cada 12s */}
                <GuardianAmbigramN />

                {/* 4 botones circulares: + (Nuevo escrito), Dado, Brújula (Atlas emocional), Lupa (Buscar) */}
                <div className="flex items-center justify-center gap-2.5 mt-3">
                  <button data-editar
                    type="button"
                    onClick={onNewWriting}
                    title="Nuevo escrito"
                    aria-label="Abrir vista completa de Nuevo escrito"
                    className="group relative w-10 h-10 rounded-full border border-[#8C735B] bg-[#241013]/85 hover:bg-[#3D1B20] hover:-translate-y-0.5 text-[#E5D5BC] flex items-center justify-center transition-all duration-200 cursor-pointer shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#140A0B] border border-[#8C735B]/60 text-[10.5px] text-[#F3ECE1] whitespace-nowrap">
                      Nuevo escrito
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onRandomReading}
                    title="Lectura aleatoria"
                    aria-label="Abrir un escrito aleatorio"
                    className="group relative w-10 h-10 rounded-full border border-[#8C735B] bg-[#241013]/85 hover:bg-[#3D1B20] hover:-translate-y-0.5 text-[#E5D5BC] flex items-center justify-center transition-all duration-200 cursor-pointer shadow-sm"
                  >
                    <GuardianDiceIcon className="w-4 h-4" />
                    <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#140A0B] border border-[#8C735B]/60 text-[10.5px] text-[#F3ECE1] whitespace-nowrap">
                      Lectura al azar
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('atlas')}
                    title="Atlas emocional"
                    aria-label="Ir al Atlas emocional"
                    className="group relative w-10 h-10 rounded-full border border-[#8C735B] bg-[#241013]/85 hover:bg-[#3D1B20] hover:-translate-y-0.5 text-[#E5D5BC] flex items-center justify-center transition-all duration-200 cursor-pointer shadow-sm"
                  >
                    <Compass className="w-4 h-4" />
                    <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#140A0B] border border-[#8C735B]/60 text-[10.5px] text-[#F3ECE1] whitespace-nowrap">
                      Atlas emocional
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onFocusSearch}
                    title="Buscar en tu biblioteca"
                    aria-label="Enfocar búsqueda superior"
                    className="group relative w-10 h-10 rounded-full border border-[#8C735B] bg-[#241013]/85 hover:bg-[#3D1B20] hover:-translate-y-0.5 text-[#E5D5BC] flex items-center justify-center transition-all duration-200 cursor-pointer shadow-sm"
                  >
                    <Search className="w-4 h-4" />
                    <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#140A0B] border border-[#8C735B]/60 text-[10.5px] text-[#F3ECE1] whitespace-nowrap">
                      Buscar
                    </span>
                  </button>
                </div>

                {/* Separador ornamental dorado */}
                <FlourishDivider className="w-full max-w-[185px] my-4 text-[#C8A26A]" compact />

                {/* Frase centrada en Cormorant Garamond Italic 16px #D9C5A7 */}
                <p className="font-literary italic text-[16px] leading-snug text-[#D9C5A7] max-w-[205px]">
                  “Escribir también es una forma de existir.”
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
