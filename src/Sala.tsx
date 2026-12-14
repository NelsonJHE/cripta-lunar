import React, { useEffect, useRef, useState } from 'react';
import { Menu, Moon, Sun } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { HomeView } from './components/HomeView';
import { AtlasView, BibliotecaView, ColeccionesView, LineaDeTiempoView } from './components/LibraryViews';
import { ImmersiveReadingView } from './components/ImmersiveReadingView';
import { UnlockWritingModal } from './components/PasswordModals';
import { descifrar } from './utils/passwordCrypto';
import type { CollectionId, EscritoNube, NavSection, SitioNube, Writing } from './types/library';

const nada = () => {};

export default function Sala({ escritos, sitio, salir }: { escritos: EscritoNube[]; sitio: SitioNube; salir: () => void }) {
  const [seccion, setSeccion] = useState<NavSection>('inicio');
  const [menu, setMenu] = useState(false);
  const [leyendo, setLeyendo] = useState<EscritoNube | null>(null);
  const [pendiente, setPendiente] = useState<EscritoNube | null>(null);
  const [abiertos, setAbiertos] = useState<Record<string, EscritoNube>>({});
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<CollectionId | 'todos' | 'favoritos'>('todos');
  const [oscuro, setOscuro] = useState(() => {
    try { return localStorage.getItem('sala_tema') === 'dark'; } catch { return false; }
  });
  useEffect(() => {
    document.documentElement.classList.toggle('dark', oscuro);
    try { localStorage.setItem('sala_tema', oscuro ? 'dark' : 'light'); } catch {}
  }, [oscuro]);
  const buscador = useRef<HTMLInputElement>(null);
  const { colecciones = [], emociones = [], invitado } = sitio;
  const saludo = invitado?.sexo === 'Femenino' ? 'Bienvenida'
    : invitado?.sexo === 'Masculino' ? 'Bienvenido' : 'Te damos la bienvenida,';

  const ir = (s: NavSection, coleccion?: CollectionId | 'favoritos') => {
    if (['borradores', 'invitados', 'ideas', 'nuevo'].includes(s)) return;
    setSeccion(s); setLeyendo(null);
    if (coleccion) setFiltro(coleccion);
  };
  const leer = (w: Writing) => (w.passwordLock && !abiertos[w.id] ? setPendiente(w) : setLeyendo(abiertos[w.id] ?? w));
  const comun = { writings: escritos.map((w) => abiertos[w.id] ?? w), unlockedIds: new Set(Object.keys(abiertos)), onReadWriting: leer };
  const acciones = { onEditWriting: nada, onDeleteWriting: nada, onToggleFavorite: nada, onNewWriting: nada };

  return (
    <div className="solo-lectura min-h-screen flex bg-[#F3ECE1] dark:bg-[#140D0E] text-[#2B1B18] dark:text-[#F3ECE1] parchment-grain">
      {!leyendo && (
        <Sidebar soloLectura activeSection={seccion} onSelectSection={ir} onOpenIdeas={nada} onNewWriting={nada}
          draftCount={0} mobileOpen={menu} onCloseMobile={() => setMenu(false)} />
      )}
      <main className="flex-1 min-w-0 px-4 sm:px-7 py-5 max-w-[1440px] mx-auto">
        <nav className="no-imprimir flex gap-4 justify-end mb-4">
          {!leyendo && <button className="lg:hidden mr-auto" aria-label="Abrir menú" onClick={() => setMenu(true)}><Menu /></button>}
          {leyendo && <button onClick={() => window.print()}>Exportar a PDF</button>}
          <button onClick={() => setOscuro((v) => !v)} aria-label={oscuro ? 'Activar modo claro' : 'Activar modo oscuro'}>
            {oscuro ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button onClick={salir}>Salir</button>
        </nav>
        {leyendo ? (
          <ImmersiveReadingView writing={leyendo} manuscript={leyendo.manuscrito ?? null} onBack={() => setLeyendo(null)}
            onEdit={nada} onDelete={nada} onToggleFavorite={nada}
            onRelock={(id) => { setAbiertos((p) => { const n = { ...p }; delete n[id]; return n; }); setLeyendo(null); }} />
        ) : seccion === 'inicio' ? (
          <HomeView {...comun} {...acciones} collections={colecciones} searchQuery={busqueda}
            readerName={invitado?.nombre || ''} greetingMode={saludo} onClearSearch={() => setBusqueda('')}
            onNavigate={ir} onRandomReading={() => escritos.length && leer(escritos[Math.floor(Math.random() * escritos.length)])}
            onFocusSearch={() => { ir('biblioteca'); setTimeout(() => buscador.current?.focus()); }} />
        ) : seccion === 'biblioteca' ? (
          <BibliotecaView {...comun} {...acciones} collections={colecciones} activeFilter={filtro} onChangeFilter={setFiltro}
            searchQuery={busqueda} onSearchChange={setBusqueda} searchInputRef={buscador} onClearSearch={() => setBusqueda('')} />
        ) : seccion === 'colecciones' ? (
          <ColeccionesView collections={colecciones} writings={escritos} onOpenCollection={(id) => ir('biblioteca', id)}
            onAddCollection={nada} onUpdateCollection={nada} onDeleteCollection={nada} />
        ) : seccion === 'atlas' ? (
          <AtlasView {...comun} emotions={emociones} onAddEmotion={nada} onUpdateEmotion={nada} onDeleteEmotion={nada} />
        ) : (
          <LineaDeTiempoView {...comun} />
        )}
      </main>
      <UnlockWritingModal writing={pendiente} intent="read" onClose={() => setPendiente(null)}
        onUnlocked={async (w, _, lock) => {
          const d = await descifrar(lock);
          const claro = { ...w, content: d.content, excerpt: d.excerpt, manuscrito: d.manuscript };
          setAbiertos((p) => ({ ...p, [w.id]: claro })); setPendiente(null); setLeyendo(claro);
        }} />
    </div>
  );
}
