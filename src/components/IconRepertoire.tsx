import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { EmblemId } from '../types/library';

export type EmblemCategory =
  | 'Todos'
  | 'Emociones'
  | 'Lunas y Cielo'
  | 'Naturaleza'
  | 'Fauna'
  | 'Escritura y Refugio'
  | 'Cotidiano';

export interface EmblemMeta {
  id: EmblemId;
  label: string;
  category: Exclude<EmblemCategory, 'Todos'>;
  keywords: string;
}

export const EMBLEM_CATEGORIES: EmblemCategory[] = [
  'Todos',
  'Emociones',
  'Lunas y Cielo',
  'Naturaleza',
  'Fauna',
  'Escritura y Refugio',
  'Cotidiano',
];

export const EMBLEM_CATALOG: EmblemMeta[] = [
  // Emociones
  { id: 'heart', label: 'Corazón', category: 'Emociones', keywords: 'amor afecto pecho latido' },
  { id: 'heart-broken', label: 'Corazón quebrado', category: 'Emociones', keywords: 'duelo herida tristeza ruptura' },
  { id: 'heart-bloom', label: 'Corazón floreciente', category: 'Emociones', keywords: 'esperanza ternura brote renacer' },
  { id: 'drop', label: 'Gota / Lágrima', category: 'Emociones', keywords: 'llanto lluvia agua nostalgia' },
  { id: 'raindrops', label: 'Lluvia serena', category: 'Emociones', keywords: 'gotas melancolía tormenta' },
  { id: 'brain', label: 'Mente / Cerebro', category: 'Emociones', keywords: 'pensamiento idea memoria razón' },
  { id: 'eye', label: 'Ojo vigilante', category: 'Emociones', keywords: 'mirada vigilia intuición verdad' },
  { id: 'mask', label: 'Máscara', category: 'Emociones', keywords: 'teatro secreto rostro silencio' },
  { id: 'broken-chain', label: 'Cadena rota', category: 'Emociones', keywords: 'libertad alivio desahogo' },

  // Lunas y Cielo
  { id: 'moon-new', label: 'Luna nueva', category: 'Lunas y Cielo', keywords: 'eclipse sombra inicio misterio' },
  { id: 'moon-crescent', label: 'Luna creciente', category: 'Lunas y Cielo', keywords: 'noche vigilia media' },
  { id: 'moon-quarter', label: 'Cuarto lunar', category: 'Lunas y Cielo', keywords: 'mitad equilibrio nocturno' },
  { id: 'moon-gibbous', label: 'Luna gibosa', category: 'Lunas y Cielo', keywords: 'casi llena espera' },
  { id: 'moon-full', label: 'Luna llena', category: 'Lunas y Cielo', keywords: 'plenitud claridad noche halo' },
  { id: 'sun', label: 'Sol radiante', category: 'Lunas y Cielo', keywords: 'día luz calor esperanza' },
  { id: 'eclipse', label: 'Eclipse', category: 'Lunas y Cielo', keywords: 'sol luna penumbra asombro' },
  { id: 'star', label: 'Estrella', category: 'Lunas y Cielo', keywords: 'deseo faro brillo guía' },
  { id: 'constellation', label: 'Constelación', category: 'Lunas y Cielo', keywords: 'estrellas cosmos cielo destino' },
  { id: 'cloud', label: 'Nube', category: 'Lunas y Cielo', keywords: 'calma cielo ensueño niebla' },
  { id: 'storm-cloud', label: 'Nube de tormenta', category: 'Lunas y Cielo', keywords: 'tempestad rayo tristeza' },
  { id: 'lightning', label: 'Relámpago', category: 'Lunas y Cielo', keywords: 'epifanía chispa furia' },
  { id: 'hourglass', label: 'Reloj de arena', category: 'Lunas y Cielo', keywords: 'tiempo espera memoria fugaz' },

  // Naturaleza
  { id: 'flower', label: 'Lirio clásico', category: 'Naturaleza', keywords: 'flor botánica lirio poesía' },
  { id: 'rose', label: 'Rosa con espinas', category: 'Naturaleza', keywords: 'flor pasión dolor belleza' },
  { id: 'withered-flower', label: 'Flor marchita', category: 'Naturaleza', keywords: 'otoño despedida nostalgia' },
  { id: 'leaf', label: 'Hoja de otoño', category: 'Naturaleza', keywords: 'viento estación cambio' },
  { id: 'tree', label: 'Árbol frondoso', category: 'Naturaleza', keywords: 'raíces bosque vida calma' },
  { id: 'pine', label: 'Ciprés / Pino', category: 'Naturaleza', keywords: 'invierno bosque altura' },
  { id: 'dead-tree', label: 'Árbol desnudo', category: 'Naturaleza', keywords: 'invierno soledad ramas secas' },
  { id: 'flame', label: 'Fuego / Llama', category: 'Naturaleza', keywords: 'ardor pasión brasa calor' },
  { id: 'waves', label: 'Olas del mar', category: 'Naturaleza', keywords: 'océano marea calma vaivén' },
  { id: 'mountain', label: 'Montaña', category: 'Naturaleza', keywords: 'cima niebla refugio' },

  // Fauna
  { id: 'moth', label: 'Polilla nocturna', category: 'Fauna', keywords: 'insecto noche luz misterio' },
  { id: 'butterfly', label: 'Mariposa', category: 'Fauna', keywords: 'insecto cambio transformación vuelo' },
  { id: 'beetle', label: 'Escarabajo', category: 'Fauna', keywords: 'insecto amuleto tierra' },
  { id: 'spiderweb', label: 'Telaraña', category: 'Fauna', keywords: 'insecto hilo trampa recuerdo' },
  { id: 'bird', label: 'Ave en vuelo', category: 'Fauna', keywords: 'pájaro libertad cielo mensajero' },
  { id: 'owl', label: 'Búho nocturno', category: 'Fauna', keywords: 'ave sabiduría vigilia noche' },
  { id: 'crow', label: 'Cuervo', category: 'Fauna', keywords: 'ave gótico sombra presagio' },
  { id: 'feather', label: 'Pluma de ave', category: 'Fauna', keywords: 'ligereza ala escritura aire' },

  // Escritura y Refugio
  { id: 'fountain-pen', label: 'Pluma estilográfica', category: 'Escritura y Refugio', keywords: 'escribir plumilla tinta carta' },
  { id: 'quill-ink', label: 'Tintero y pluma', category: 'Escritura y Refugio', keywords: 'escribir manuscrito tinta' },
  { id: 'pencil', label: 'Lapicero / Lápiz', category: 'Escritura y Refugio', keywords: 'boceto margen apunte borrador' },
  { id: 'book-open', label: 'Libro abierto', category: 'Escritura y Refugio', keywords: 'lectura páginas biblioteca' },
  { id: 'window', label: 'Ventana arqueada', category: 'Escritura y Refugio', keywords: 'mirar afuera lluvia luna cuarto' },
  { id: 'door', label: 'Puerta umbral', category: 'Escritura y Refugio', keywords: 'entrada salida secreto paso' },
  { id: 'lock', label: 'Candado cerrado', category: 'Escritura y Refugio', keywords: 'secreto intimidad silencio guardar' },
  { id: 'unlock', label: 'Candado abierto', category: 'Escritura y Refugio', keywords: 'confesión apertura alivio' },
  { id: 'key', label: 'Llave antigua', category: 'Escritura y Refugio', keywords: 'acceso misterio diario' },
  { id: 'candle', label: 'Vela encendida', category: 'Escritura y Refugio', keywords: 'fuego vigilia noche lectura' },
  { id: 'flask', label: 'Matraz de alquimia', category: 'Escritura y Refugio', keywords: 'poción esencia destilado laboratorio' },
  { id: 'compass', label: 'Rosa de los vientos', category: 'Escritura y Refugio', keywords: 'brújula rumbo atlas viaje' },
  { id: 'lighthouse', label: 'Faro', category: 'Escritura y Refugio', keywords: 'guía costa tormenta esperanza' },
  { id: 'anchor', label: 'Ancla', category: 'Escritura y Refugio', keywords: 'calma puerto sostén mar' },
  { id: 'scales', label: 'Balanza', category: 'Escritura y Refugio', keywords: 'equilibrio duda juicio' },
  { id: 'music-note', label: 'Nota musical', category: 'Escritura y Refugio', keywords: 'melodía canción ritmo verso' },

  // Cotidiano
  { id: 'coffee', label: 'Taza humeante', category: 'Cotidiano', keywords: 'comida café té desayuno calma' },
  { id: 'apple', label: 'Manzana / Fruto', category: 'Cotidiano', keywords: 'comida huerto otoño tentación' },
  { id: 'bread', label: 'Pan artesanal', category: 'Cotidiano', keywords: 'comida hogar mesa sustento' },
  { id: 'trash', label: 'Cesto / Basurero', category: 'Cotidiano', keywords: 'descarte olvidar papelera borrar' },
];

export function EmblemSvg({
  type,
  className = 'w-11 h-11',
}: {
  type: EmblemId | string;
  className?: string;
}) {
  switch (type) {
    /* ---------------------------- EMOCIONES ---------------------------- */
    case 'heart':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 39C24 39 9 29.8 9 18.8C9 13.8 12.8 10 17.5 10C20.5 10 22.8 11.6 24 13.8C25.2 11.6 27.5 10 30.5 10C35.2 10 39 13.8 39 18.8C39 29.8 24 39 24 39Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M15 16.5C15.8 14.5 17.4 13.5 19.2 13.5" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'heart-broken':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 39C24 39 9 29.8 9 18.8C9 13.8 12.8 10 17.5 10C20.5 10 22.8 11.6 24 13.8C25.2 11.6 27.5 10 30.5 10C35.2 10 39 13.8 39 18.8C39 29.8 24 39 24 39Z"
            fill="currentColor"
            fillOpacity="0.1"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M24 14L21 20.5L26.5 24.5L22.5 31L24 38.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'heart-bloom':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 40C24 40 10.5 31.5 10.5 21.5C10.5 17 13.9 13.5 18.2 13.5C20.9 13.5 23 15 24 17C25 15 27.1 13.5 29.8 13.5C34.1 13.5 37.5 17 37.5 21.5C37.5 31.5 24 40 24 40Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M24 27V11M24 14C20 12 18 9 19 6C22 7 24 10 24 14ZM24 14C28 12 30 9 29 6C26 7 24 10 24 14Z" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'drop':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 8C24 8 13 21.5 13 29C13 35.1 17.9 40 24 40C30.1 40 35 35.1 35 29C35 21.5 24 8 24 8Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M18.5 29.5C18.5 32.8 20.8 35.2 23.8 35.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'raindrops':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M15 11C15 11 10 17.5 10 21C10 23.8 12.2 26 15 26C17.8 26 20 23.8 20 21C20 17.5 15 11 15 11Z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.35" />
          <path d="M33 9C33 9 28.5 14.5 28.5 17.8C28.5 20.3 30.5 22.3 33 22.3C35.5 22.3 37.5 20.3 37.5 17.8C37.5 14.5 33 9 33 9Z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.35" />
          <path d="M24 21C24 21 18.5 28.5 18.5 32.5C18.5 35.5 21 38 24 38C27 38 29.5 35.5 29.5 32.5C29.5 28.5 24 21 24 21Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.35" />
        </svg>
      );
    case 'brain':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 13C19.5 10.5 14 12.5 13 17C10 18 9 22 11 25.5C9.5 28.5 11.5 33 15.5 33.5C17 36.5 21 37 24 35V13Z"
            fill="currentColor"
            fillOpacity="0.1"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M24 13C28.5 10.5 34 12.5 35 17C38 18 39 22 37 25.5C38.5 28.5 36.5 33 32.5 33.5C31 36.5 27 37 24 35V13Z"
            fill="currentColor"
            fillOpacity="0.1"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M16 19C18 19 19 21 17.5 22.5M15 27C17.5 27 19 25 20.5 26.5M32 19C30 19 29 21 30.5 22.5M33 27C30.5 27 29 25 27.5 26.5" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
        </svg>
      );
    case 'eye':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M7 24C11.5 16.5 17.5 13.5 24 13.5C30.5 13.5 36.5 16.5 41 24C36.5 31.5 30.5 34.5 24 34.5C17.5 34.5 11.5 31.5 7 24Z"
            fill="currentColor"
            fillOpacity="0.1"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="5.5" stroke="currentColor" strokeWidth="1.35" />
          <circle cx="24" cy="24" r="2" fill="currentColor" />
          <path d="M24 8V10.5M15 10L16.5 12M33 10L31.5 12M24 37.5V40" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
        </svg>
      );
    case 'mask':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M11 13C15.5 11.5 32.5 11.5 37 13V24C37 32.5 31 37.5 24 39.5C17 37.5 11 32.5 11 24V13Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M15.5 21C17 19.5 19.5 19.5 21 21C19.5 22.5 17 22.5 15.5 21Z" stroke="currentColor" strokeWidth="1.25" />
          <path d="M27 21C28.5 19.5 31 19.5 32.5 21C31 22.5 28.5 22.5 27 21Z" stroke="currentColor" strokeWidth="1.25" />
          <path d="M19 30.5C21 28.5 27 28.5 29 30.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );
    case 'broken-chain':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M18 30L14 34C11.8 36.2 8.2 36.2 6 34C3.8 31.8 3.8 28.2 6 26L11 21C13.2 18.8 16.8 18.8 19 21" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" transform="translate(3 -2)" />
          <path d="M30 18L34 14C36.2 11.8 39.8 11.8 42 14C44.2 16.2 44.2 19.8 42 22L37 27C34.8 29.2 31.2 29.2 29 27" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" transform="translate(-3 2)" />
          <path d="M21 15L22.5 10.5M27 33L25.5 37.5M14 19L10.5 17.5M34 29L37.5 30.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );

    /* --------------------------- LUNAS Y CIELO -------------------------- */
    case 'moon-new':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="13" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="24" cy="24" r="16.5" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 3" opacity="0.65" />
        </svg>
      );
    case 'moon-crescent':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M29 10.5C21.5 11.5 16 17.4 16 24.5C16 31.6 21.5 37.5 29 38.5C23.6 35.5 21 30.5 21 24.5C21 18.5 23.6 13.5 29 10.5Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M34 15L35 17.5L37.5 18.5L35 19.5L34 22L33 19.5L30.5 18.5L33 17.5L34 15Z" fill="currentColor" opacity="0.8" />
        </svg>
      );
    case 'moon-quarter':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="13" stroke="currentColor" strokeWidth="1.35" opacity="0.45" />
          <path
            d="M24 11C31.2 11 37 16.8 37 24C37 31.2 31.2 37 24 37V11Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'moon-gibbous':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="13" stroke="currentColor" strokeWidth="1.3" opacity="0.45" />
          <path
            d="M24 11C31.2 11 37 16.8 37 24C37 31.2 31.2 37 24 37C19.5 34.2 17.5 29.4 17.5 24C17.5 18.6 19.5 13.8 24 11Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'moon-full':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="12.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="19.5" cy="20" r="2.2" stroke="currentColor" strokeWidth="1" opacity="0.6" />
          <circle cx="28" cy="26.5" r="3" stroke="currentColor" strokeWidth="1" opacity="0.55" />
          <circle cx="26.5" cy="17.5" r="1.3" fill="currentColor" opacity="0.55" />
          <path d="M24 6V8.5M24 39.5V42M6 24H8.5M39.5 24H42" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'sun':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="8" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M24 7V12M24 36V41M7 24H12M36 24H41M12 12L15.5 15.5M32.5 32.5L36 36M36 12L32.5 15.5M15.5 32.5L12 36"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'eclipse':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="21" cy="24" r="10.5" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.35" />
          <path d="M25 13.8C30.8 14.3 35.5 18.7 35.5 24C35.5 29.3 30.8 33.7 25 34.2" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
          <path d="M28 8L27 11M36 12L33.5 14.5M40 24H37M36 36L33.5 33.5M28 40L27 37" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 7L28.6 17.8L40.2 19L31.4 26.8L34 38.4L24 32.3L14 38.4L16.6 26.8L7.8 19L19.4 17.8L24 7Z"
            fill="currentColor"
            fillOpacity="0.13"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'constellation':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M11 33L18 22L27 25L36 13M18 22L14 13M27 25L34 35" stroke="currentColor" strokeWidth="1.15" strokeDasharray="2.5 2.5" opacity="0.8" />
          <circle cx="11" cy="33" r="2.2" fill="currentColor" />
          <circle cx="18" cy="22" r="2.6" fill="currentColor" />
          <circle cx="27" cy="25" r="2" fill="currentColor" />
          <circle cx="36" cy="13" r="2.5" fill="currentColor" />
          <circle cx="14" cy="13" r="1.6" fill="currentColor" />
          <circle cx="34" cy="35" r="1.8" fill="currentColor" />
        </svg>
      );
    case 'cloud':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M15 33H34C37.9 33 41 29.9 41 26C41 22.3 38.2 19.3 34.6 19C33.4 14.4 29.2 11 24.2 11C18.5 11 13.8 15.4 13.5 21C10.4 21.5 8 24.2 8 27.4C8 30.5 10.6 33 15 33Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'storm-cloud':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M14 27H34.5C37.8 27 40.5 24.3 40.5 21C40.5 17.8 38 15.2 34.9 15C33.7 11.1 30.1 8.5 25.8 8.5C20.8 8.5 16.8 12.2 16.3 17C13.2 17.4 10.8 19.9 10.8 23C10.8 25.2 12.2 27 14 27Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M24.5 27L21 33.5H26L22.5 40.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 32L13 36M33 32L31 36" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'lightning':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M27 7L14 26H24L21 41L35 21H25L27 7Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'hourglass':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M14 9H34M14 39H34" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M17 9V14C17 19 24 22.5 24 24C24 25.5 17 29 17 34V39H31V34C31 29 24 25.5 24 24C24 22.5 31 19 31 14V9"
            fill="currentColor"
            fillOpacity="0.1"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M20 35H28" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );

    /* ---------------------------- NATURALEZA ---------------------------- */
    case 'flower':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 38V22M24 22C24 14 29 9 29 9C29 9 30 17 24 22ZM24 22C24 14 19 9 19 9C19 9 18 17 24 22ZM24 25C17 23 12 18 12 18C12 18 17 15 24 21M24 25C31 23 36 18 36 18C36 18 31 15 24 21M24 35C18 34 15 29 15 29M24 35C30 34 33 29 33 29"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="11" r="1.4" fill="currentColor" />
        </svg>
      );
    case 'rose':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 25C18.5 25 15 20.8 15 16C15 12 18 9.5 21 11C22.5 9 25.5 9 27 11C30 9.5 33 12 33 16C33 20.8 29.5 25 24 25Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M21 16C21 14 22.5 13 24 13C25.5 13 27 14 27 16C27 18.2 24.5 19.5 22.5 18.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M24 25V40M24 31L18 28M24 35L30 32M24 28L21.5 27M24 37L26.5 36" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'withered-flower':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M22 39C22 28 23 18 28 14C31 11.5 34 14 34 17.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
          <path
            d="M34 17.5C30 18.5 29 22 31.5 24.5C34 23 36.5 20.5 34 17.5Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path d="M22 30C18 29 15 31 15 31" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M30 35C29 36.5 29.5 38 31 38.5C32.5 38 33 36.5 32 35" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M36 12C22 12 13 21 13 35C27 35 36 26 36 12Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M10 38L33 15M21 27L20 20M26 22L31 23" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );
    case 'tree':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M24 39V22M19 39H29M24 29L18 23M24 27L30 21" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path
            d="M24 9C17 9 12 13.8 12 19.5C12 24.5 16.5 28 24 28C31.5 28 36 24.5 36 19.5C36 13.8 31 9 24 9Z"
            stroke="currentColor"
            strokeWidth="1.3"
            fill="currentColor"
            fillOpacity="0.1"
          />
          <circle cx="19" cy="17" r="1.2" fill="currentColor" />
          <circle cx="28" cy="16" r="1.2" fill="currentColor" />
          <circle cx="24" cy="13" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'pine':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 7L32 18H27L34 27H28L36 35H12L20 27H14L21 18H16L24 7Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M24 35V41M19 41H29" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'dead-tree':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 40V23M18 40H30M24 27L15 19M15 19L11 13M15 19L18 13M24 24L33 16M33 16L37 11M33 16L30 10M24 23V12"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'flame':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M25 8C25 8 35 16.5 35 27C35 33.6 30.1 39 24 39C17.9 39 13 33.6 13 27C13 22 16 18 18.5 15.5C18.5 18.5 20 20 21.5 20.5C20.8 15.5 23 11 25 8Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M24 39C21 39 19 36.4 19 33.4C19 30.5 21.5 28 24 25.5C26.5 28 29 30.5 29 33.4C29 36.4 27 39 24 39Z" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );
    case 'waves':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M7 18C10.5 15 14 15 17.5 18C21 21 24.5 21 28 18C31.5 15 35 15 41 18" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M7 25C10.5 22 14 22 17.5 25C21 28 24.5 28 28 25C31.5 22 35 22 41 25" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M7 32C10.5 29 14 29 17.5 32C21 35 24.5 35 28 32C31.5 29 35 29 41 32" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
        </svg>
      );
    case 'mountain':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M7 36L19.5 14L27 27L31.5 20L41 36H7Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M15.5 21L19.5 23.5L23 20" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    /* ------------------------------ FAUNA ------------------------------- */
    case 'moth':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 17V34M24 19C17 11 8 13 9 21C10 26 16 27 24 25M24 19C31 11 40 13 39 21C38 26 32 27 24 25M24 26C18 27 13 31 15 35C17 38 22 36 24 31M24 26C30 27 35 31 33 35C31 38 26 36 24 31"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M22 14L20 10M26 14L28 10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 16V35M24 20C17 11 9 11 9 18C9 23 15 25.5 24 24M24 20C31 11 39 11 39 18C39 23 33 25.5 24 24M24 25C17 26.5 12 31 14 35.5C16 39 21.5 36.5 24 31M24 25C31 26.5 36 31 34 35.5C32 39 26.5 36.5 24 31"
            fill="currentColor"
            fillOpacity="0.1"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M23 16L19.5 10M25 16L28.5 10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'beetle':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <ellipse cx="24" cy="26" rx="8.5" ry="11" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.35" />
          <path d="M16.5 22H31.5M24 22V37" stroke="currentColor" strokeWidth="1.25" />
          <path d="M20 15C20 12.5 21.8 11 24 11C26.2 11 28 12.5 28 15" stroke="currentColor" strokeWidth="1.3" />
          <path d="M21 11L18 8M27 11L30 8M15.5 20L10 17M15.5 26H9.5M16.5 32L11 35M32.5 20L38 17M32.5 26H38.5M31.5 32L37 35" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'spiderweb':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M24 8V40M8 24H40M12.5 12.5L35.5 35.5M35.5 12.5L12.5 35.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
          <polygon points="24,16 29.6,18.4 32,24 29.6,29.6 24,32 18.4,29.6 16,24 18.4,18.4" stroke="currentColor" strokeWidth="1.15" />
          <polygon points="24,10 33.8,14.2 38,24 33.8,33.8 24,38 14.2,33.8 10,24 14.2,14.2" stroke="currentColor" strokeWidth="1.15" opacity="0.85" />
        </svg>
      );
    case 'bird':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M8 25C15 24 20 18 24 11C25 18 29 21 36 18C33 25 27 31 18 33L11 37L14 31C11 30 9 28 8 25Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M36 18L40 19L37 21" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'owl':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M15 13L18 16C20 15 28 15 30 16L33 13L34 21C35 28 31 36 24 38C17 36 13 28 14 21L15 13Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <circle cx="19.5" cy="21" r="2.8" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="28.5" cy="21" r="2.8" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="19.5" cy="21" r="1" fill="currentColor" />
          <circle cx="28.5" cy="21" r="1" fill="currentColor" />
          <path d="M24 22.5L22.5 25.5L24 27L25.5 25.5L24 22.5Z" fill="currentColor" />
        </svg>
      );
    case 'crow':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M19 14C20 10.5 24 9.5 27.5 11L34 12.5L29.5 15C31 20 29 27 23 32L13 38L16 30C14 24 15.5 18 19 14Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M23 32V38M27 29V38M19 38H31" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
          <circle cx="25" cy="13" r="1" fill="currentColor" />
        </svg>
      );
    case 'feather':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M37 10C26 12 19 20 15 33C25 31 34 23 37 10Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M37 10L11 38M22 25L18 22M27 20L23 17" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );

    /* ----------------------- ESCRITURA Y REFUGIO ------------------------ */
    case 'fountain-pen':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M31 9L39 17L24 32L12 36L16 24L31 9Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M12 36L21 27" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="22.5" cy="25.5" r="1.4" fill="currentColor" />
          <path d="M28 12L36 20" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    case 'quill-ink':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M13 27H25L27 38H11L13 27Z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
          <path d="M15 23H23V27H15V23Z" stroke="currentColor" strokeWidth="1.3" />
          <path d="M21 25C25 18 31 12 38 9C36 16 31 22 23 25" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
          <path d="M38 9L19 26" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );
    case 'pencil':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M32 10L38 16L18 36L10 38L12 30L32 10Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M29 13L35 19M12 30L18 36" stroke="currentColor" strokeWidth="1.25" />
        </svg>
      );
    case 'book-open':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M9 13C14 11 19.5 11.5 24 14.5C28.5 11.5 34 11 39 13V35C34 33 28.5 33.5 24 36.5C19.5 33.5 14 33 9 35V13Z"
            fill="currentColor"
            fillOpacity="0.1"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M24 14.5V36.5M13 18C16 17 19 17.5 21 19M13 23C16 22 19 22.5 21 24M27 19C29 17.5 32 17 35 18M27 24C29 22.5 32 22 35 23" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
        </svg>
      );
    case 'window':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M13 38V20C13 13.9 17.9 9 24 9C30.1 9 35 13.9 35 20V38H13Z"
            fill="currentColor"
            fillOpacity="0.1"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M10 38H38M24 9V38M13 24H35" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
          <path d="M29.5 14.5C28 14.8 27 16 27 17.5C27 19 28 20.2 29.5 20.5" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
        </svg>
      );
    case 'door':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M14 39V14C14 10.7 16.7 8 20 8H28C31.3 8 34 10.7 34 14V39"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path d="M11 39H37M18 39V14C18 12.9 18.9 12 20 12H28C29.1 12 30 12.9 30 14V39" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="27" cy="25" r="1.4" fill="currentColor" />
        </svg>
      );
    case 'lock':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="13" y="21" width="22" height="17" rx="3" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.4" />
          <path d="M18 21V16C18 12.7 20.7 10 24 10C27.3 10 30 12.7 30 16V21" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="24" cy="28.5" r="1.8" fill="currentColor" />
          <path d="M24 30V33.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'unlock':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="13" y="21" width="22" height="17" rx="3" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.4" />
          <path d="M18 21V15.5C18 12.2 20.7 9.5 24 9.5C26.9 9.5 29.3 11.5 29.9 14.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="24" cy="28.5" r="1.8" fill="currentColor" />
          <path d="M24 30V33.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'key':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="16.5" cy="24" r="6.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="16.5" cy="24" r="2" stroke="currentColor" strokeWidth="1.1" />
          <path d="M23 24H39M33 24V29.5M37.5 24V28" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'candle':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M24 8C24 8 27 11.5 27 14C27 15.7 25.7 17 24 17C22.3 17 21 15.7 21 14C21 11.5 24 8 24 8Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.3" />
          <rect x="18" y="20" width="12" height="17" rx="1.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.4" />
          <path d="M24 17V20M14 37H34M21 20V25" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'flask':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M19 10H29M21 10V18L13 33.5C12.1 35.2 13.3 37.5 15.3 37.5H32.7C34.7 37.5 35.9 35.2 35 33.5L27 18V10" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 28.5H32" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
          <circle cx="22" cy="33" r="1.2" fill="currentColor" />
          <circle cx="26.5" cy="31.5" r="1" fill="currentColor" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 6L27.2 20.8L42 24L27.2 27.2L24 42L20.8 27.2L6 24L20.8 20.8L24 6Z"
            stroke="currentColor"
            strokeWidth="1.35"
            fill="currentColor"
            fillOpacity="0.12"
            strokeLinejoin="round"
          />
          <path d="M14 14L21.5 21.5M34 14L26.5 21.5M14 34L21.5 26.5M34 34L26.5 26.5" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
          <circle cx="24" cy="24" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'lighthouse':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M19 38L21 20H27L29 38H19Z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
          <path d="M20 20V14H28V20M18 14L24 9L30 14M14 38H34" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M32 16L39 14M32 18L39 20M16 16L9 14M16 18L9 20" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
        </svg>
      );
    case 'anchor':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="12" r="3" stroke="currentColor" strokeWidth="1.35" />
          <path d="M24 15V38M17 20H31M12 28C12 34.5 17.4 38 24 38C30.6 38 36 34.5 36 28" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M10 30L12 27.5L14.5 29.5M38 30L36 27.5L33.5 29.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'scales':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M24 10V38M16 38H32M12 16H36" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M12 16L8 27H16L12 16ZM36 16L32 27H40L36 16Z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
          <path d="M8 27C8.5 29.5 10.1 31 12 31C13.9 31 15.5 29.5 16 27M32 27C32.5 29.5 34.1 31 36 31C37.9 31 39.5 29.5 40 27" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.25" />
        </svg>
      );
    case 'music-note':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M19 33V14L35 11V29" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M19 19L35 16" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="15.5" cy="33.5" r="3.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.35" />
          <circle cx="31.5" cy="29.5" r="3.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.35" />
        </svg>
      );

    /* ---------------------------- COTIDIANO ----------------------------- */
    case 'coffee':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M12 20H31V29C31 33.4 27.4 37 23 37H20C15.6 37 12 33.4 12 29V20Z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.4" />
          <path d="M31 22H34.5C36.7 22 38.5 23.8 38.5 26C38.5 28.2 36.7 30 34.5 30H31" stroke="currentColor" strokeWidth="1.35" />
          <path d="M17 15C16.5 13 18 11.5 17.5 9.5M22 15C21.5 13 23 11.5 22.5 9.5M27 15C26.5 13 28 11.5 27.5 9.5M10 38H34" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'apple':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M24 16.5C21 15 16 15.5 13.5 19.5C11 23.5 12 31 16 36C18.5 39 21.5 38.5 24 37.5C26.5 38.5 29.5 39 32 36C36 31 37 23.5 34.5 19.5C32 15.5 27 15 24 16.5Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M24 16.5C24 13 25.5 10.5 28 9.5M24 14C22 11 19 10 17 10.5C18 12.8 20.5 14 24 14Z" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'bread':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M11 24C11 17 16.8 13 24 13C31.2 13 37 17 37 24C37 25.5 36.2 26.8 35 27.5V34C35 35.1 34.1 36 33 36H15C13.9 36 13 35.1 13 34V27.5C11.8 26.8 11 25.5 11 24Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M18 19L21 23M24 18L27 22M30 19L32 22" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );
    case 'trash':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M12 15H36M19 15V11H29V15" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 15L17 37H31L33 15" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M21 20V32M27 20V32" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="11" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
  }
}

/* -------------------------------------------------------------------------- */
/* Reusable Visual Icon Picker (Categorized + Searchable)                     */
/* -------------------------------------------------------------------------- */
export function EmblemPicker({
  value,
  onChange,
  compact = false,
}: {
  value: EmblemId;
  onChange: (id: EmblemId) => void;
  compact?: boolean;
}) {
  const [category, setCategory] = useState<EmblemCategory>('Todos');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EMBLEM_CATALOG.filter((item) => {
      if (category !== 'Todos' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const currentMeta = EMBLEM_CATALOG.find((e) => e.id === value);

  return (
    <div className="rounded-xl border border-[#D8CBB8] dark:border-[#473134] bg-[#F6EFE2]/70 dark:bg-[#191012] p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-[#5C4740] dark:text-[#C8B7A4]">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#C8A169]/60 bg-[#FAF6EF] dark:bg-[#26191B] text-[#6A1821] dark:text-[#D4AF74]">
            <EmblemSvg type={value} className="w-6 h-6" />
          </span>
          <span>
            Icono elegido:{' '}
            <strong className="text-[#2B1B18] dark:text-[#F2E8D9]">
              {currentMeta?.label ?? value}
            </strong>
          </span>
        </div>

        <div className="relative w-full sm:w-52">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#867267]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar icono..."
            aria-label="Buscar icono"
            className="w-full h-8 pl-8 pr-2.5 rounded-lg text-xs bg-[#FAF6EF] dark:bg-[#241719] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F2E8D9] focus:outline-none"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-1">
        {EMBLEM_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
              category === cat
                ? 'bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF]'
                : 'bg-[#FAF6EF] dark:bg-[#241719] border border-[#D8CBB8]/70 dark:border-[#3D2A2C] text-[#5C4740] dark:text-[#B8A595] hover:border-[#BFA88B]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of SVGs */}
      {filtered.length === 0 ? (
        <p className="text-xs text-center py-4 text-[#7D685E] dark:text-[#A39080]">
          No hay iconos que coincidan con “{query}”.
        </p>
      ) : (
        <div
          className={`grid gap-1.5 overflow-y-auto pr-1 ${
            compact
              ? 'grid-cols-4 sm:grid-cols-6 max-h-48'
              : 'grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 max-h-60'
          }`}
        >
          {filtered.map((item) => {
            const active = value === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={item.label}
                aria-pressed={active}
                onClick={() => onChange(item.id)}
                className={`group flex flex-col items-center justify-center gap-1 p-2 rounded-lg border text-center transition-all cursor-pointer ${
                  active
                    ? 'bg-[#3D1B20] dark:bg-[#8E2E38] border-transparent text-[#FAF6EF] shadow-xs'
                    : 'bg-[#FAF6EF] dark:bg-[#221618] border-[#DFD2BE] dark:border-[#3D2A2C] text-[#4A3530] dark:text-[#DFCFBA] hover:border-[#B48A4E] hover:text-[#6A1821] dark:hover:text-[#D4AF74]'
                }`}
              >
                <EmblemSvg type={item.id} className="w-7 h-7 shrink-0" />
                <span className="text-[10px] leading-tight line-clamp-1 w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
