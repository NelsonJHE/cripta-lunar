import React from 'react';
import {
  BookOpen,
  Clock,
  Compass,
  Feather,
  Home,
  Library,
  NotebookPen,
  PenLine,
  Users,
  X,
} from 'lucide-react';
import { LIBRARY_ARTWORK } from '../data/initialLibrary';
import { NavSection } from '../types/library';
import { BookQuillEmblem, FlourishDivider } from './Ornaments';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onOpenIdeas: () => void;
  onNewWriting: () => void;
  draftCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  soloLectura?: boolean;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'biblioteca', label: 'Biblioteca', icon: BookOpen },
  { id: 'colecciones', label: 'Colecciones', icon: Library },
  { id: 'atlas', label: 'Atlas emocional', icon: Compass },
  { id: 'linea', label: 'Línea de tiempo', icon: Clock },
  { id: 'invitados', label: 'Invitados', icon: Users },
  { id: 'borradores', label: 'Borradores', icon: PenLine },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  onOpenIdeas,
  onNewWriting,
  draftCount,
  mobileOpen,
  onCloseMobile,
  soloLectura,
}: SidebarProps) {
  const sidebarContent = (
    <aside className="relative flex flex-col justify-between w-[238px] h-full select-none overflow-hidden bg-gradient-to-b from-[#49262B] via-[#2C1417] to-[#1F1214] dark:from-[#261114] dark:via-[#190B0D] dark:to-[#110809] text-[#EFE1CD] border-r border-[#5D3338]/60 dark:border-[#3D2528]/80">
      {/* Top Brand & Nav */}
      <div className="relative z-10 flex flex-col px-4 pt-5 pb-3">
        <div className="flex items-center justify-between lg:justify-center">
          <button
            type="button"
            onClick={() => {
              onSelectSection('inicio');
              onCloseMobile();
            }}
            className="flex flex-col items-center gap-1.5 group cursor-pointer focus:outline-none"
          >
            <BookQuillEmblem className="w-11 h-10 text-[#DFC59A] group-hover:text-[#F3DFBC] transition-colors" />
            <span className="font-literary italic text-[23px] tracking-wide text-[#F3ECE1]">
              Cripta Lunar
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Cerrar menú"
            className="lg:hidden p-2 rounded-lg text-[#DFC59A] hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <FlourishDivider className="mt-3 mb-4 text-[#C9A875]" compact />

        {/* Navigation Links */}
        <nav aria-label="Navegación principal" className="space-y-1">
          {NAV_ITEMS.filter((i) => !soloLectura || (i.id !== 'invitados' && i.id !== 'borradores')).map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[13.5px] transition-all duration-150 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#F5E8D5]/16 text-[#FAF2E6] font-medium shadow-[inset_0_0_0_1px_rgba(235,213,179,0.2)]'
                    : 'text-[#E3D1BA]/85 hover:text-[#FAF2E6] hover:bg-[#F5E8D5]/8 font-normal'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#EBD2A9]' : 'text-[#CFAF89]/85'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'borradores' && draftCount > 0 && (
                  <span className="text-[11px] tabular-nums text-[#D8BC93]/85">
                    {draftCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <FlourishDivider className="my-4 text-[#C9A875]" compact />

        {/* Sidebar Action Buttons */}
        <div className={soloLectura ? 'hidden' : 'space-y-2.5'}>
          <button
            type="button"
            onClick={() => {
              onOpenIdeas();
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-[13px] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              activeSection === 'ideas'
                ? 'border-[#EBD2A9]/70 bg-[#4A2228] text-[#FAF2E6] ring-1 ring-[#C8A26A]/55'
                : 'border-[#C8A87A]/45 bg-[#2A1417]/80 hover:bg-[#3A1B20] text-[#EFE1CD]'
            }`}
          >
            <NotebookPen className="w-4 h-4 text-[#DFC092] shrink-0" />
            <span>Cuaderno de ideas</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onNewWriting();
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-[13px] font-semibold shadow-sm transition-all duration-150 cursor-pointer whitespace-nowrap ${
              activeSection === 'nuevo'
                ? 'bg-[#F5E8D5] text-[#281311] ring-2 ring-[#C8A26A]/65'
                : 'bg-[#E9D7BC] hover:bg-[#F3E5CE] text-[#281311]'
            }`}
          >
            <Feather className="w-4 h-4 text-[#4A1C1F] shrink-0" />
            <span>Nuevo escrito</span>
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* PIE DEL SIDEBAR — Ilustración anterior del Guardián + sello 128      */}
      {/* =================================================================== */}
      <div className="relative mt-auto pt-16 pb-5 px-5 overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56">
          <img
            src={LIBRARY_ARTWORK.sidebarGuardian}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[48%_20%] opacity-85"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #271316 0%, rgba(39,19,22,0.72) 26%, rgba(31,18,20,0.22) 62%, rgba(24,12,14,0.88) 100%)',
            }}
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 pt-24 flex items-center justify-center gap-2.5 text-[#DEC398]">
          <span className="h-[1px] w-8 bg-gradient-to-r from-transparent to-[#DEC398]/75" />
          <span className="w-1 h-1 rotate-45 bg-[#DEC398]/80" />
          <span className="font-literary text-sm tracking-[0.16em] tabular-nums drop-shadow">
            128
          </span>
          <span className="w-1 h-1 rotate-45 bg-[#DEC398]/80" />
          <span className="h-[1px] w-8 bg-gradient-to-l from-transparent to-[#DEC398]/75" />
        </div>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block shrink-0 h-screen sticky top-0 z-30">
        {sidebarContent}
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
