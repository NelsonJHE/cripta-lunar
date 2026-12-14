import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Menu,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { FleurDeLisDivider } from './Ornaments';

interface TopHeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  hideMobileMenu?: boolean;
  totalWritings: number;
  totalDrafts: number;
  totalFavorites: number;
  readerName: string;
  greetingMode: 'Bienvenido' | 'Bienvenida';
  onUpdateReaderProfile: (name: string, greeting: 'Bienvenido' | 'Bienvenida') => void;
  onExportLibrary: () => void;
  onResetLibrary: () => void;
}

export function TopHeader({
  isDark,
  onToggleTheme,
  onOpenMobileMenu,
  hideMobileMenu = false,
  totalWritings,
  totalDrafts,
  totalFavorites,
  readerName,
  greetingMode,
  onUpdateReaderProfile,
  onExportLibrary,
  onResetLibrary,
}: TopHeaderProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
        setConfirmReset(false);
      }
    }
    if (profileOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [profileOpen]);

  const initialLetter = (readerName.trim()[0] || 'N').toUpperCase();

  return (
    <header className="relative z-20 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 sm:gap-5 px-4 sm:px-7 pt-4 pb-3 border-b border-[#D8CBB8]/65 dark:border-[#3B282A]/80 transition-colors duration-300">
      {/* Izquierda: Menú móvil + Título "La biblioteca de Nelson" en Cormorant Garamond 24px */}
      <div className="flex items-center gap-3 shrink-0">
        {!hideMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Abrir menú de navegación"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#D8CBB8] dark:border-[#3B282A] bg-[#FAF6EF] dark:bg-[#201517] text-[#3B231E] dark:text-[#EADBC8] hover:bg-[#EFE3CF] dark:hover:bg-[#2B1D20] transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <h1 className="font-literary text-[24px] leading-none font-semibold tracking-tight text-[#2B1B18] dark:text-[#F3ECE1] whitespace-nowrap">
          La biblioteca de Nelson
        </h1>
      </div>

      {/* Centro: Línea horizontal fina con ornamento de flor de lis */}
      <div className="hidden md:flex flex-1 min-w-[80px] max-w-[420px] px-2 items-center">
        <FleurDeLisDivider />
      </div>

      {/* Derecha: Switch de tema y avatar circular N */}
      <div className="flex items-center gap-2.5 sm:gap-3 justify-end shrink-0">

        {/* Switch compacto de tema (sol / luna) */}
        <button
          type="button"
          role="switch"
          aria-checked={isDark}
          onClick={onToggleTheme}
          title={isDark ? 'Cambiar a modo pergamino (día)' : 'Cambiar a modo vigilia nocturna (oscuro)'}
          aria-label={isDark ? 'Activar modo día' : 'Activar modo oscuro'}
          className="relative inline-flex items-center w-[56px] h-[30px] p-1 rounded-full border border-[#D8CBB8] dark:border-[#4B3436] bg-[#EFE5D4] dark:bg-[#26181B] transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A98146]/50 cursor-pointer shrink-0"
        >
          <span className="flex w-full items-center justify-between px-1 pointer-events-none">
            <Sun
              className={`w-3.5 h-3.5 transition-opacity duration-300 ${
                isDark ? 'text-[#9B8574] opacity-55' : 'text-[#8C5B23] opacity-0'
              }`}
            />
            <Moon
              className={`w-3.5 h-3.5 transition-opacity duration-300 ${
                isDark ? 'text-[#E3BE86] opacity-0' : 'text-[#6D554B] opacity-70'
              }`}
            />
          </span>
          <span
            className={`absolute top-[3px] left-[3px] w-[22px] h-[22px] rounded-full flex items-center justify-center shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isDark
                ? 'translate-x-[26px] bg-[#3C1A20] border border-[#C89E62]/65 text-[#E8C589]'
                : 'translate-x-0 bg-[#FAF6EF] border border-[#C8B294] text-[#9A6A28]'
            }`}
          >
            {isDark ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
          </span>
        </button>

        {/* Avatar circular oscuro con borde dorado fino y la letra N serif */}
        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            aria-label={`Perfil de ${readerName}`}
            aria-expanded={profileOpen}
            className="w-9 h-9 rounded-full bg-[#241012] dark:bg-[#190C0E] border-[1.5px] border-[#C8A26A] dark:border-[#D4AF74] flex items-center justify-center text-[#F3ECE1] font-literary text-[19px] font-semibold leading-none shadow-sm hover:scale-[1.03] active:scale-[0.98] transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A26A] cursor-pointer"
          >
            {initialLetter}
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2.5 w-76 rounded-xl border border-[#D8CBB8] dark:border-[#452F32] bg-[#FAF6EF] dark:bg-[#201517] shadow-xl p-4 z-50 text-left">
              <div className="flex items-center gap-3 pb-3 border-b border-[#E5D8C5] dark:border-[#372528]">
                <div className="w-10 h-10 rounded-full bg-[#241012] border border-[#C8A26A] flex items-center justify-center text-[#F3ECE1] font-literary text-xl font-semibold shrink-0">
                  {initialLetter}
                </div>
                <div className="min-w-0">
                  <p className="font-literary text-lg font-semibold text-[#2B1B18] dark:text-[#F3ECE1] leading-tight">
                    {readerName}
                  </p>
                  <p className="text-xs text-[#7D685E] dark:text-[#A39080]">
                    Cripta Lunar · Cuaderno N.º 128
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 py-3 text-center border-b border-[#E5D8C5] dark:border-[#372528]">
                <div>
                  <p className="font-literary text-xl font-semibold tabular-nums text-[#2B1B18] dark:text-[#F3ECE1]">
                    {totalWritings}
                  </p>
                  <p className="text-[11px] text-[#7D685E] dark:text-[#A39080]">Escritos</p>
                </div>
                <div>
                  <p className="font-literary text-xl font-semibold tabular-nums text-[#2B1B18] dark:text-[#F3ECE1]">
                    {totalFavorites}
                  </p>
                  <p className="text-[11px] text-[#7D685E] dark:text-[#A39080]">Favoritos</p>
                </div>
                <div>
                  <p className="font-literary text-xl font-semibold tabular-nums text-[#2B1B18] dark:text-[#F3ECE1]">
                    {totalDrafts}
                  </p>
                  <p className="text-[11px] text-[#7D685E] dark:text-[#A39080]">Borradores</p>
                </div>
              </div>

              {/* Greeting selector (Bienvenido / Bienvenida) */}
              <div className="py-3 border-b border-[#E5D8C5] dark:border-[#372528] space-y-2">
                <label className="block text-[11px] font-medium text-[#6B574E] dark:text-[#B5A190]">
                  Saludo en portada
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['Bienvenido', 'Bienvenida'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onUpdateReaderProfile(readerName, mode)}
                      className={`py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                        greetingMode === mode
                          ? 'bg-[#3D1B20] text-[#F3ECE1] border-transparent font-medium'
                          : 'bg-[#F3ECE1] dark:bg-[#26191B] border-[#D8CBB8] dark:border-[#473134] text-[#5C4740] dark:text-[#C4B2A0]'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={readerName}
                  onChange={(e) => onUpdateReaderProfile(e.target.value || 'Nelson', greetingMode)}
                  placeholder="Nombre"
                  aria-label="Nombre del autor"
                  className="w-full h-8 px-2.5 rounded-lg text-xs bg-[#F3ECE1] dark:bg-[#26191B] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F3ECE1]"
                />
              </div>

              <div className="pt-3 space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onExportLibrary();
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#3A2723] dark:text-[#E7D8C5] hover:bg-[#EFE4D1] dark:hover:bg-[#2C1D20] transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#7A1F28] dark:text-[#C89E62]" />
                  Exportar Cripta Lunar (JSON)
                </button>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#7D685E] dark:text-[#A39080] hover:bg-[#EFE4D1] dark:hover:bg-[#2C1D20] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restaurar preferencias locales
                  </button>
                ) : (
                  <div className="p-2.5 rounded-lg bg-[#F0E4D0] dark:bg-[#2B1B1E] border border-[#D8CBB8] dark:border-[#4B3337] space-y-2">
                    <p className="text-[11px] text-[#4E3933] dark:text-[#D5C6B4]">
                      ¿Restaurar colecciones y preferencias locales? Tus escritos no se verán afectados.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetLibrary();
                          setConfirmReset(false);
                          setProfileOpen(false);
                        }}
                        className="px-2.5 py-1 rounded text-[11px] font-medium bg-[#3D1B20] text-[#FBF5EC] hover:opacity-90 cursor-pointer"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="px-2.5 py-1 rounded text-[11px] font-medium text-[#5C4740] dark:text-[#C4B2A0] hover:underline cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
