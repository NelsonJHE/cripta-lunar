import { useEffect, useRef } from 'react';

/**
 * Guardado en localStorage con retardo: en vez de serializar todo en cada cambio,
 * espera a que el estado se calme. Se vacía solo al ocultar/cerrar la pestaña
 * y antes de subir a la nube (vaciarPersistencia).
 */
const pendientes = new Map<string, () => void>();
const oyentes = new Set<() => void>();
let congelado = false;

/** Avisa cuando algo del navegador cambió de verdad (para mostrar «cambios sin guardar en Drive»). */
export const alCambiar = (fn: () => void) => { oyentes.add(fn); return () => { oyentes.delete(fn); }; };

export const vaciarPersistencia = () => [...pendientes.values()].forEach((guardar) => guardar());

/** Úsalo justo antes de restaurar desde la nube: evita pisar lo restaurado al recargar. */
export const congelarPersistencia = () => {
  congelado = true;
  pendientes.clear();
};

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', vaciarPersistencia);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') vaciarPersistencia();
  });
}

export function usePersist(key: string, value: unknown, delay = 400) {
  const ultimo = useRef(value);
  ultimo.current = value;

  useEffect(() => {
    const guardar = () => {
      pendientes.delete(key);
      if (congelado) return;
      try {
        const nuevo = JSON.stringify(ultimo.current);
        if (localStorage.getItem(key) === nuevo) return;
        localStorage.setItem(key, nuevo);
        oyentes.forEach((fn) => fn());
      } catch { /* cuota llena o modo privado */ }
    };
    pendientes.set(key, guardar);
    const t = setTimeout(guardar, delay);
    return () => clearTimeout(t);
  }, [key, value, delay]);

  // Al desmontar (p. ej. cerrar sesión) escribe lo pendiente en el momento.
  useEffect(() => () => pendientes.get(key)?.(), [key]);
}

/* Antes de subir a Drive: el editor vuelca lo que tiene en pantalla y se espera al cifrado. */
const volcados = new Set<() => void>();
let cola: Promise<unknown> = Promise.resolve();
export const antesDeGuardar = (fn: () => void) => { volcados.add(fn); return () => { volcados.delete(fn); }; };
export const encolar = (tarea: () => Promise<void>) => { cola = cola.then(tarea).catch((e) => console.error(e)); };
const respiro = () => new Promise((ok) => setTimeout(ok, 60)); // deja que React aplique el estado
export async function prepararGuardado() {
  volcados.forEach((fn) => fn());
  await respiro();
  await cola;
  await respiro();
  vaciarPersistencia();
}
