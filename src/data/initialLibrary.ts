import { Collection, EmotionConfig, GuestReader, IdeaSection, Writing } from '../types/library';

/* ========================================================================== */
/* PUNTOS DE SUSTITUCIÓN DE ILUSTRACIONES (Hero, Guardián y Tarjetas)         */
/* ========================================================================== */

import sidebarGuardian from '../assets/images/guardian_shadow_lily_1797113250859.jpg';
import nochesSilencio from '../assets/images/card_noches_silencio_1797103559903.jpg';
import fragmentosOtono from '../assets/images/card_fragmentos_otono_1797103560586.jpg';
import ultimaEstacion from '../assets/images/card_ultima_estacion_1797103561652.jpg';
import cuadernoNocturno from '../assets/images/card_cuaderno_nocturno_1797103562065.jpg';

export const LIBRARY_ARTWORK = {
  // Ilustración del banner de bienvenida
  heroDesk: `${import.meta.env.BASE_URL}assets/aistudio/Gemini_Generated_Image_6wu97m6wu97m6wu9__1__d3d51b14.jpeg`,

  // Ilustración sombría del Guardián derecho
  hoodedMuse: `${import.meta.env.BASE_URL}assets/aistudio/Gemini_Generated_Image_fc6u8fc6u8fc6u8f__1__ef801e68.jpeg`,

  // Ilustración anterior para el pie del sidebar izquierdo
  sidebarGuardian,

  // Ilustraciones de tarjetas de escritos
  nochesSilencio,
  fragmentosOtono,
  ultimaEstacion,
  cuadernoNocturno,
};


export const COVER_PRESETS = [
  { id: 'noches', label: 'Luna y arboleda', url: LIBRARY_ARTWORK.nochesSilencio },
  { id: 'otono', label: 'Hojas de otoño', url: LIBRARY_ARTWORK.fragmentosOtono },
  { id: 'biblioteca', label: 'Biblioteca clásica', url: LIBRARY_ARTWORK.ultimaEstacion },
  { id: 'cuaderno', label: 'Escritorio a la vela', url: LIBRARY_ARTWORK.cuadernoNocturno },
];

export const INITIAL_COLLECTIONS: Collection[] = [
  {
    id: 'poemas',
    name: 'Poemas',
    description: 'Versos escritos a media voz cuando la noche pide silencio.',
    emblem: 'flower',
    surface: 'burgundy',
  },
  {
    id: 'relatos',
    name: 'Relatos',
    description: 'Pequeñas ficciones de estaciones, viajeros y habitaciones detenidas.',
    emblem: 'compass',
    surface: 'parchment',
  },
  {
    id: 'reflexiones',
    name: 'Reflexiones',
    description: 'Apuntes íntimos sobre el paso del tiempo, la memoria y la calma.',
    emblem: 'tree',
    surface: 'forest',
  },
  {
    id: 'ensayos',
    name: 'Ensayos',
    description: 'Lecturas pausadas sobre literatura, arte y el oficio de observar.',
    emblem: 'feather',
    surface: 'parchment',
  },
  {
    id: 'otros',
    name: 'Otros',
    description: 'Cartas nunca enviadas, epígrafes y fragmentos inclasificables.',
    emblem: 'moth',
    surface: 'burgundy',
  },
];

export const INITIAL_WRITINGS: Writing[] = [];

export const INITIAL_EMOTIONS: EmotionConfig[] = [
  {
    id: 'serenidad',
    tone: 'Serenidad',
    nuance: 'Calma, pausa y luz de tarde',
    accent: '#7D927A',
    emblem: 'waves',
  },
  {
    id: 'nostalgia',
    tone: 'Nostalgia',
    nuance: 'Memorias suaves y estaciones pasadas',
    accent: '#B48A4E',
    emblem: 'window',
  },
  {
    id: 'melancolia',
    tone: 'Melancolía',
    nuance: 'Lluvia, vigilia y silencios hondos',
    accent: '#8E3842',
    emblem: 'raindrops',
  },
  {
    id: 'introspeccion',
    tone: 'Introspección',
    nuance: 'Márgenes íntimos y preguntas sinceras',
    accent: '#7C6258',
    emblem: 'moon-crescent',
  },
  {
    id: 'asombro',
    tone: 'Asombro',
    nuance: 'Pequeños misterios cotidianos',
    accent: '#9D7B4A',
    emblem: 'constellation',
  },
  {
    id: 'esperanza',
    tone: 'Esperanza',
    nuance: 'Semillas bajo la escarcha',
    accent: '#68856B',
    emblem: 'heart-bloom',
  },
];

export const NOTEBOOK_SECTION_COLORS = [
  '#8E2E38',
  '#B48A4E',
  '#68856B',
  '#5E6E7D',
  '#7C4B62',
  '#8C6258',
];

export const INITIAL_NOTEBOOK_SECTIONS: IdeaSection[] = [
  {
    id: 'sec-general',
    name: 'General',
    color: '#8E2E38',
    pages: [
      {
        id: 'page-1',
        title: 'Página sin título',
        content: '',
        updatedAt: 'Hoy',
      },
    ],
  },
];

export const INITIAL_GUESTS: GuestReader[] = [];
