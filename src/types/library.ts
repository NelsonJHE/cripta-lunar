export type NavSection =
  | 'inicio'
  | 'biblioteca'
  | 'colecciones'
  | 'atlas'
  | 'linea'
  | 'invitados'
  | 'borradores'
  | 'ideas'
  | 'nuevo'
  | 'lectura';

export type CollectionId =
  | 'poemas'
  | 'relatos'
  | 'reflexiones'
  | 'ensayos'
  | 'otros'
  | string;

export type EmotionTone = string;

export type EmblemId =
  | 'heart'
  | 'heart-broken'
  | 'heart-bloom'
  | 'drop'
  | 'raindrops'
  | 'brain'
  | 'eye'
  | 'mask'
  | 'broken-chain'
  | 'moon-new'
  | 'moon-crescent'
  | 'moon-quarter'
  | 'moon-gibbous'
  | 'moon-full'
  | 'sun'
  | 'eclipse'
  | 'star'
  | 'constellation'
  | 'cloud'
  | 'storm-cloud'
  | 'lightning'
  | 'hourglass'
  | 'flower'
  | 'rose'
  | 'withered-flower'
  | 'leaf'
  | 'tree'
  | 'pine'
  | 'dead-tree'
  | 'flame'
  | 'waves'
  | 'mountain'
  | 'moth'
  | 'butterfly'
  | 'beetle'
  | 'spiderweb'
  | 'bird'
  | 'owl'
  | 'crow'
  | 'feather'
  | 'fountain-pen'
  | 'quill-ink'
  | 'pencil'
  | 'book-open'
  | 'window'
  | 'door'
  | 'lock'
  | 'unlock'
  | 'key'
  | 'candle'
  | 'flask'
  | 'compass'
  | 'lighthouse'
  | 'anchor'
  | 'scales'
  | 'music-note'
  | 'coffee'
  | 'apple'
  | 'bread'
  | 'trash';

export type CollectionSurface = 'burgundy' | 'parchment' | 'forest';

export interface Collection {
  id: CollectionId;
  name: string;
  description: string;
  emblem: EmblemId;
  surface: CollectionSurface;
}

export interface EmotionConfig {
  id: string;
  tone: string;
  nuance: string;
  accent: string;
  emblem: EmblemId;
}

export interface PasswordLock {
  salt: string;
  /** Solo candados antiguos (ocultaban el texto sin cifrarlo). */
  hash?: string;
  algorithm: 'AES-GCM' | 'SHA-256' | 'SHA-256-fallback';
  /** Texto cifrado (AES-GCM) y su vector, en base64. */
  iv?: string;
  data?: string;
}

export interface Writing {
  id: string;
  title: string;
  collectionId: CollectionId;
  categoryLabel: string;
  dateISO: string;
  displayDate: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  isFavorite: boolean;
  isDraft: boolean;
  emotion: EmotionTone;
  updatedAtISO?: string;
  passwordLock?: PasswordLock;
}

export interface IdeaPage {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface IdeaSection {
  id: string;
  name: string;
  color: string;
  pages: IdeaPage[];
}

export type GuestSex = 'Femenino' | 'Masculino' | 'Otro';

export interface GuestReader {
  id: string;
  name: string;
  gmail: string;
  sex: GuestSex;
}

export type DivisionKind = 'parte' | 'seccion' | 'escena' | 'interludio';

export interface ManuscriptDivision {
  id: string;
  kind: DivisionKind;
  title: string;
  bodyHtml: string;
}

export type PlanningCardType =
  | 'Personaje'
  | 'Ubicación'
  | 'Ítem'
  | 'Organización'
  | 'Evento'
  | 'Lore'
  | 'Plan'
  | 'Investigación'
  | 'Nota';

export interface PlanningCard {
  id: string;
  type: PlanningCardType;
  name: string;
  notes: string;
  updatedAt: string;
}

export interface ManuscriptData {
  introHtml: string;
  divisions: ManuscriptDivision[];
  planningCards: PlanningCard[];
}


/** Escrito publicado en la nube, tal como lo recibe un invitado. */
export type EscritoNube = Writing & { manuscrito?: ManuscriptData | null };

/** Datos del sitio y del invitado que llegan desde la nube. */
export interface SitioNube {
  colecciones?: Collection[];
  emociones?: EmotionConfig[];
  invitado?: { nombre: string; sexo: string };
}
