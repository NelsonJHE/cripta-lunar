import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { CLIENT_ID, CORREO_DUENO, cargarGoogle, correoDe, hayToken, montarBotonGoogle, olvidarIdentidad, olvidarToken, pedirToken } from './services/google';
import { consultarPortero, Credencial } from './services/portero';
import { CambioRemoto, firma, guardarEnDrive, hayPendientes, K_CARPETA, traerDeDrive } from './services/sync';
import { FleurDeLisDivider } from './components/Ornaments';
import luna from './assets/images/card_noches_silencio_1797103559903.jpg';
import type { EscritoNube, SitioNube } from './types/library';
import { alCambiar, prepararGuardado } from './utils/persist';
import './portada.css';

// El editor completo solo lo descarga el dueño; los invitados bajan únicamente la Sala.
const App = lazy(() => import('./App'));
const Sala = lazy(() => import('./Sala'));

const K_DUENO = 'cripta_lunar_dueno';
const K_LLAVE = 'cripta_lunar_llave';
const ls = {
  leer: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  poner: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } },
  quitar: (k: string) => { try { localStorage.removeItem(k); } catch { /* sin almacenamiento */ } },
};
const mensaje = (e: unknown, por: string) => (e instanceof Error ? e.message : por);

const Cargando = () => (
  <main className="umbral dark">
    <img className="fondo" src={luna} alt="" />
    <p role="status" className="espera"><span aria-hidden="true">☾</span>Encendiendo las velas…</p>
  </main>
);

type Estado = 'guardado' | 'guardando' | 'pendiente' | 'reconectar' | 'otro' | 'sin-sync' | 'error';
const ETIQUETA: Record<Estado, string> = {
  guardado: '', guardando: 'Guardando…', pendiente: 'Guardar cambios', reconectar: 'Reconectar y guardar',
  otro: 'Actualizar', 'sin-sync': 'Sin sincronizar · Reintentar', error: 'Reintentar',
};

export default function Portada() {
  const [dueno, setDueno] = useState(() => Boolean(ls.leer(K_DUENO)));
  const [escritos, setEscritos] = useState<EscritoNube[] | null>(null);
  const [sitio, setSitio] = useState<SitioNube>({});
  const [llave, setLlave] = useState('');
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [fase, setFase] = useState<'puerta' | 'abriendo' | 'dentro'>('puerta');
  const [estado, setEstado] = useState<Estado>('guardado');
  const [menu, setMenu] = useState(false);
  const subiendo = useRef(false);
  const otraVez = useRef(false);
  const firmaGuardada = useRef('');
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [carpeta, setCarpeta] = useState(() => ls.leer(K_CARPETA) || '');
  const botonGoogle = useRef<HTMLDivElement>(null);

  // --- Invitados -------------------------------------------------------------
  const entrar = async (cred: Credencial, recordar = false) => {
    setAviso('Abriendo la biblioteca…');
    setOcupado(true);
    try {
      const r = await consultarPortero(cred);
      if ('llave' in cred && recordar) ls.poner(K_LLAVE, cred.llave);
      setSitio(r.sitio);
      setEscritos(r.escritos);
      setAviso('');
    } catch (e) {
      if ('llave' in cred) ls.quitar(K_LLAVE);
      setAviso(mensaje(e, 'No se pudo abrir la biblioteca.'));
    } finally { setOcupado(false); }
  };

  useEffect(() => {
    cargarGoogle().catch(() => {}); // precarga: la ventana de Google debe abrirse al instante al pulsar
    if (dueno) return;
    const enlace = /^#k=(.+)$/.exec(location.hash); // enlace mágico: https://…/#k=LLAVE
    if (enlace) history.replaceState(null, '', location.pathname + location.search);
    const guardada = enlace ? decodeURIComponent(enlace[1]) : ls.leer(K_LLAVE);
    if (guardada) void entrar({ llave: guardada }, true);
  }, []);

  useEffect(() => {
    if (dueno || escritos || !CLIENT_ID || !botonGoogle.current) return;
    montarBotonGoogle(botonGoogle.current, (idToken) => void entrar({ idToken })).catch(() => {});
  }, [dueno, escritos]);

  const abrirConLlave = (e: React.FormEvent) => { e.preventDefault(); void entrar({ llave: llave.trim() }, true); };

  const salirInvitado = () => {
    ls.quitar(K_LLAVE);
    olvidarIdentidad();
    setEscritos(null);
    setSitio({});
  };

  // --- Dueño -----------------------------------------------------------------
  const abrir = async () => {
    setFase('abriendo');
    setAviso('');
    let e: Estado = 'guardado';
    try {
      if (await traerDeDrive()) e = 'pendiente';
    } catch (err) {
      const m = mensaje(err, 'No se pudo sincronizar.');
      // Primera vez: aún no hay nada en Drive.
      if (!/Todavía no hay|está vacía/.test(m)) { setAviso(m); setFase('puerta'); return; }
    }
    firmaGuardada.current = firma();
    setEstado(e);
    setFase('dentro');
  };

  const entrarDueno = async () => {
    setOcupado(true);
    setAviso('');
    try {
      const token = await pedirToken();
      const correo = await correoDe(token);
      if (CORREO_DUENO && correo !== CORREO_DUENO) { olvidarToken(); throw new Error('Esa cuenta no es la del dueño.'); }
      ls.poner(K_DUENO, correo || '1');
      setDueno(true);
      await abrir();
    } catch (e) { setAviso(mensaje(e, 'No se pudo entrar.')); } finally { setOcupado(false); }
  };

  const entrarSinSincronizar = () => { firmaGuardada.current = firma(); setAviso(''); setEstado('sin-sync'); setFase('dentro'); };

  // Al recargar con el permiso aún vigente, entra y sincroniza sin preguntar.
  useEffect(() => { if (dueno && hayToken()) void abrir(); }, []);

  const subir = async (aMano = false) => {
    clearTimeout(reloj.current);
    reloj.current = undefined;
    if (subiendo.current) { otraVez.current = true; return; }
    if (!aMano && !hayToken()) { setEstado('reconectar'); return; }
    subiendo.current = true;
    setEstado('guardando');
    setAviso('');
    try {
      do {
        otraVez.current = false;
        const antes = firma();
        const r = await guardarEnDrive();
        firmaGuardada.current = antes;
        setCarpeta(r.carpetaId);
        if (r.protegidos) setAviso(`${r.protegidos} con candado antiguo: ábrelos una vez para que puedan verse.`);
      } while (otraVez.current || firma() !== firmaGuardada.current);
      setEstado(await hayPendientes() ? 'pendiente' : 'guardado');
    } catch (e) {
      if (e instanceof CambioRemoto) setEstado('otro');
      else setEstado('error');
      setAviso(mensaje(e, 'No se pudo guardar.'));
    } finally { subiendo.current = false; }
  };

  useEffect(() => {
    if (fase !== 'dentro') return;
    const sinSync = estado === 'sin-sync' || estado === 'otro';
    const quitar = alCambiar(() => {
      if (sinSync) return;
      if (firma() !== firmaGuardada.current) {
        clearTimeout(reloj.current);
        reloj.current = setTimeout(() => void subir(), 1500);
      } else if (!subiendo.current) {
        void hayPendientes().then((p) => p && setEstado((x) => (x === 'guardado' ? 'pendiente' : x)));
      }
    });
    const manual = () => { if (!sinSync) void subir(true); };
    const tecla = (ev: KeyboardEvent) => {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 's') { ev.preventDefault(); manual(); }
    };
    const avisar = (ev: BeforeUnloadEvent) => { if (subiendo.current || reloj.current) ev.preventDefault(); };
    window.addEventListener('cripta:guardar', manual);
    window.addEventListener('keydown', tecla);
    window.addEventListener('beforeunload', avisar);
    return () => {
      quitar();
      window.removeEventListener('cripta:guardar', manual);
      window.removeEventListener('keydown', tecla);
      window.removeEventListener('beforeunload', avisar);
    };
  }, [fase, estado]);

  const pulsar = async () => {
    if (estado === 'otro' || estado === 'sin-sync') {
      // Recargar vuelve a sincronizar, conservando lo escrito aquí.
      try { await pedirToken(); await prepararGuardado(); location.reload(); } catch (e) { setAviso(mensaje(e, 'Sin conexión.')); }
    } else void subir(true);
  };

  const salirDueno = () => {
    if (estado !== 'guardado' && !confirm('Hay cambios sin guardar en Drive (se conservan en este navegador). ¿Salir?')) return;
    clearTimeout(reloj.current);
    ls.quitar(K_DUENO);
    olvidarToken();
    setMenu(false);
    setEstado('guardado');
    setFase('puerta');
    setDueno(false);
  };

  if (fase === 'abriendo') return <Cargando />;

  if (fase === 'dentro') return (
    <>
      <Suspense fallback={<Cargando />}><App /></Suspense>
      <div className="sello no-imprimir">
        {aviso && <p role="status">{aviso}</p>}
        {menu && (
          <nav className="sello-menu" aria-label="Sesión">
            {carpeta && <a href={`https://drive.google.com/drive/folders/${carpeta}`} target="_blank" rel="noopener noreferrer">Ver en Drive</a>}
            <button onClick={salirDueno}>Cerrar la biblioteca</button>
          </nav>
        )}
        <div className="sello-fila">
          {ETIQUETA[estado] && <button className="sello-estado" disabled={estado === 'guardando'} onClick={pulsar}>{ETIQUETA[estado]}</button>}
          <button className="sello-luna" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Sesión y Drive">☾</button>
        </div>
      </div>
    </>
  );

  if (escritos) return <Suspense fallback={<Cargando />}><Sala escritos={escritos} sitio={sitio} salir={salirInvitado} /></Suspense>;

  return (
    <main className="umbral dark">
      <img className="fondo" src={luna} alt="" />
      <form className="puerta" onSubmit={abrirConLlave}>
        <div className="ventana"><img src={luna} alt="" /></div>
        <p className="firma">Cripta Lunar</p>
        <h1>La biblioteca de Nelson</h1>
        <FleurDeLisDivider />
        {dueno ? (
          <>
            <p className="lema">La vela sigue encendida y tus páginas te esperan.</p>
            <button type="button" className="principal" disabled={ocupado} onClick={entrarDueno}>Abrir mi biblioteca</button>
            {aviso && <button type="button" className="discreto" onClick={entrarSinSincronizar}>Entrar sin sincronizar</button>}
            <p role="alert">{aviso}</p>
            <button type="button" className="discreto" onClick={() => { ls.quitar(K_DUENO); olvidarToken(); setAviso(''); setDueno(false); }}>Soy un invitado</button>
          </>
        ) : (
          <>
            <p className="lema">Una colección íntima. Pasa si tienes una llave o una invitación.</p>
            {CLIENT_ID && <div ref={botonGoogle} className="google" />}
            <label htmlFor="llave">Tu llave</label>
            <input id="llave" type="password" value={llave} onChange={(e) => setLlave(e.target.value)} required disabled={ocupado} />
            <button type="submit" className="principal" disabled={ocupado}>Abrir</button>
            <p role="alert">{aviso}</p>
            <button type="button" className="discreto" disabled={ocupado} onClick={entrarDueno}>Soy Nelson</button>
          </>
        )}
      </form>
    </main>
  );
}
