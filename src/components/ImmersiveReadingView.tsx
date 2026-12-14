import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  Bookmark,
  BookOpen,
  Edit3,
  ExternalLink,
  Feather,
  ListTree,
  Lock,
  PanelLeft,
  PanelLeftClose,
  Pause,
  Play,
  Sparkles,
  Square,
  Star,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  DivisionKind,
  ManuscriptData,
  Writing,
} from '../types/library';
import { FlourishDivider } from './Ornaments';

/* -------------------------------------------------------------------------- */
/* Types & Constants                                                          */
/* -------------------------------------------------------------------------- */
interface ReadingBlock {
  id: string;
  sectionId: string;
  kind: 'paragraph' | 'quote' | 'ornament';
  plainText: string;
  inlineNodes: React.ReactNode[];
}

interface ReadingSection {
  id: string;
  divisionKind: DivisionKind | 'intro';
  title: string;
  hasExplicitTitle: boolean;
  blocks: ReadingBlock[];
}

interface SpeechChunk {
  paragraphId: string;
  text: string;
}

type PlaybackState = 'idle' | 'playing' | 'paused';

const SPEED_OPTIONS = [
  { value: 0.85, label: '0.85x' },
  { value: 1, label: '1x' },
  { value: 1.15, label: '1.15x' },
  { value: 1.3, label: '1.3x' },
];

const DIVISION_ICON_MAP: Record<DivisionKind, React.ComponentType<{ className?: string }>> = {
  parte: BookMarked,
  seccion: Bookmark,
  escena: Feather,
  interludio: Sparkles,
};

const DIVISION_LABEL_MAP: Record<DivisionKind, string> = {
  parte: 'Parte',
  seccion: 'Sección',
  escena: 'Escena',
  interludio: 'Interludio',
};

/* -------------------------------------------------------------------------- */
/* Safe Rich HTML & Plain-Text Manuscript Parsers (Zero raw HTML injection)   */
/* -------------------------------------------------------------------------- */
function renderDomNodesSafely(node: Node, keyPrefix: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  node.childNodes.forEach((child, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (child.nodeType === Node.TEXT_NODE) {
      if (child.textContent) {
        out.push(child.textContent);
      }
      return;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) return;

    const el = child as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const inner = renderDomNodesSafely(el, key);

    if (tag === 'br') {
      out.push(<br key={key} />);
    } else if (tag === 'b' || tag === 'strong') {
      out.push(
        <strong key={key} className="font-semibold">
          {inner}
        </strong>
      );
    } else if (tag === 'i' || tag === 'em') {
      out.push(
        <em key={key} className="italic">
          {inner}
        </em>
      );
    } else if (tag === 'u') {
      out.push(
        <span key={key} className="underline underline-offset-4 decoration-[#8E735B]/60">
          {inner}
        </span>
      );
    } else {
      out.push(<React.Fragment key={key}>{inner}</React.Fragment>);
    }
  });
  return out;
}

function parseRichHtmlToBlocks(
  html: string,
  sectionId: string,
  startIndex: number
): ReadingBlock[] {
  if (!html.trim()) return [];
  if (typeof DOMParser === 'undefined') {
    const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!plain) return [];
    return [
      {
        id: `${sectionId}-b-${startIndex}`,
        sectionId,
        kind: 'paragraph',
        plainText: plain,
        inlineNodes: [plain],
      },
    ];
  }

  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const root = doc.body.firstElementChild;
  if (!root) return [];

  const blocks: ReadingBlock[] = [];
  let counter = startIndex;
  let looseNodes: React.ReactNode[] = [];
  let looseText = '';

  const flushLoose = () => {
    const clean = looseText.replace(/\s+/g, ' ').trim();
    if (clean) {
      blocks.push({
        id: `${sectionId}-b-${counter++}`,
        sectionId,
        kind: 'paragraph',
        plainText: clean,
        inlineNodes: looseNodes,
      });
    }
    looseNodes = [];
    looseText = '';
  };

  root.childNodes.forEach((child, idx) => {
    if (child.nodeType === Node.TEXT_NODE) {
      const txt = child.textContent ?? '';
      if (txt.trim()) {
        looseNodes.push(txt);
        looseText += ` ${txt}`;
      }
      return;
    }

    if (child.nodeType !== Node.ELEMENT_NODE) return;
    const el = child as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (el.classList.contains('ornamental-break')) {
      flushLoose();
      blocks.push({
        id: `${sectionId}-b-${counter++}`,
        sectionId,
        kind: 'ornament',
        plainText: '',
        inlineNodes: ['✦ ❦ ✦'],
      });
      return;
    }

    if (tag === 'blockquote' || tag === 'p' || tag === 'div' || tag === 'li' || /^h[1-6]$/.test(tag)) {
      flushLoose();
      const plain = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (!plain) return;
      blocks.push({
        id: `${sectionId}-b-${counter++}`,
        sectionId,
        kind: tag === 'blockquote' ? 'quote' : 'paragraph',
        plainText: plain,
        inlineNodes: renderDomNodesSafely(el, `${sectionId}-${idx}`),
      });
      return;
    }

    // Inline node at root
    const inlineRendered = renderDomNodesSafely(el, `${sectionId}-inline-${idx}`);
    const inlineTxt = (el.textContent ?? '').trim();
    if (inlineTxt || tag === 'br') {
      if (tag === 'br') {
        looseNodes.push(<br key={`${sectionId}-br-${idx}`} />);
      } else {
        looseNodes.push(...inlineRendered);
        looseText += ` ${inlineTxt}`;
      }
    }
  });

  flushLoose();
  return blocks;
}

function detectPlainTextDivision(
  line: string
): { kind: DivisionKind; title: string; hasExplicitTitle: boolean } | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  // Match manuscript serializer markers: "— Título —" or "✦ · ✦"
  const dashMatch = /^—\s*(.+?)\s*—$/.exec(trimmed);
  if (dashMatch) {
    return {
      kind: 'seccion',
      title: dashMatch[1].trim(),
      hasExplicitTitle: true,
    };
  }

  if (/^✦\s*·\s*✦$/.test(trimmed)) {
    return {
      kind: 'escena',
      title: '',
      hasExplicitTitle: false,
    };
  }

  // Markdown headings
  const mdMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
  if (mdMatch) {
    const level = mdMatch[1].length;
    return {
      kind: level === 1 ? 'parte' : level === 2 ? 'seccion' : 'escena',
      title: mdMatch[2].trim(),
      hasExplicitTitle: true,
    };
  }

  // Explicit Spanish division labels on short standalone lines
  if (trimmed.length <= 90) {
    if (/^(parte|cap[ií]tulo)\b/i.test(trimmed)) {
      return { kind: 'parte', title: trimmed, hasExplicitTitle: true };
    }
    if (/^secci[oó]n\b/i.test(trimmed)) {
      return { kind: 'seccion', title: trimmed, hasExplicitTitle: true };
    }
    if (/^escena\b/i.test(trimmed)) {
      return { kind: 'escena', title: trimmed, hasExplicitTitle: true };
    }
    if (/^interludio\b/i.test(trimmed)) {
      return { kind: 'interludio', title: trimmed, hasExplicitTitle: true };
    }
  }

  return null;
}

function parsePlainTextToSections(content: string): ReadingSection[] {
  const sections: ReadingSection[] = [
    {
      id: 'intro',
      divisionKind: 'intro',
      title: 'Inicio del escrito',
      hasExplicitTitle: false,
      blocks: [],
    },
  ];

  let current = sections[0];
  let divCounter = 0;
  let blockCounter = 0;

  const rawChunks = content
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  rawChunks.forEach((chunk) => {
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 1) {
      if (/^✦\s*❦\s*✦$/.test(lines[0])) {
        current.blocks.push({
          id: `${current.id}-b-${blockCounter++}`,
          sectionId: current.id,
          kind: 'ornament',
          plainText: '',
          inlineNodes: ['✦ ❦ ✦'],
        });
        return;
      }

      const detected = detectPlainTextDivision(lines[0]);
      if (detected) {
        const nextId = `txt-div-${divCounter++}`;
        current = {
          id: nextId,
          divisionKind: detected.kind,
          title: detected.title,
          hasExplicitTitle: detected.hasExplicitTitle,
          blocks: [],
        };
        sections.push(current);
        return;
      }
    }

    const isQuote = lines.every((l) => l.startsWith('>'));
    const cleanLines = isQuote ? lines.map((l) => l.replace(/^>\s?/, '')) : lines;
    const inlineNodes: React.ReactNode[] = [];
    cleanLines.forEach((line, idx) => {
      if (idx > 0) inlineNodes.push(<br key={`br-${blockCounter}-${idx}`} />);
      inlineNodes.push(line);
    });

    current.blocks.push({
      id: `${current.id}-b-${blockCounter++}`,
      sectionId: current.id,
      kind: isQuote ? 'quote' : 'paragraph',
      plainText: cleanLines.join(' ').replace(/\s+/g, ' ').trim(),
      inlineNodes,
    });
  });

  // Remove empty intro section if divisions start immediately
  if (sections.length > 1 && sections[0].blocks.length === 0) {
    return sections.slice(1);
  }
  return sections;
}

function buildReadingSections(
  writing: Writing,
  manuscript: ManuscriptData | null
): ReadingSection[] {
  if (manuscript && (manuscript.divisions.length > 0 || manuscript.introHtml.trim())) {
    const sections: ReadingSection[] = [];
    const introBlocks = parseRichHtmlToBlocks(manuscript.introHtml, 'intro', 0);

    if (introBlocks.length > 0 || manuscript.divisions.length === 0) {
      sections.push({
        id: 'intro',
        divisionKind: 'intro',
        title: 'Inicio del escrito',
        hasExplicitTitle: false,
        blocks: introBlocks,
      });
    }

    manuscript.divisions.forEach((div) => {
      const divBlocks = parseRichHtmlToBlocks(div.bodyHtml, div.id, 0);
      sections.push({
        id: div.id,
        divisionKind: div.kind,
        title: div.title.trim(),
        hasExplicitTitle: div.title.trim().length > 0,
        blocks: divBlocks,
      });
    });

    return sections;
  }

  return parsePlainTextToSections(writing.content);
}

/* Split long paragraphs into sentence-sized chunks for stable Web Speech API playback */
function splitBlocksToSpeechChunks(sections: ReadingSection[]): SpeechChunk[] {
  const chunks: SpeechChunk[] = [];
  const MAX_CHUNK_LEN = 260;

  sections.forEach((sec) => {
    sec.blocks.forEach((block) => {
      if (block.kind === 'ornament') return;
      const text = block.plainText.trim();
      if (!text) return;

      if (text.length <= MAX_CHUNK_LEN) {
        chunks.push({ paragraphId: block.id, text });
        return;
      }

      const sentences = text.match(/[^.!?…]+(?:[.!?…]+|$)/g) ?? [text];
      let buffer = '';
      sentences.forEach((rawSentence) => {
        const sentence = rawSentence.trim();
        if (!sentence) return;

        if (!buffer) {
          buffer = sentence;
        } else if (buffer.length + 1 + sentence.length <= MAX_CHUNK_LEN) {
          buffer = `${buffer} ${sentence}`;
        } else {
          chunks.push({ paragraphId: block.id, text: buffer });
          buffer = sentence;
        }
      });

      if (buffer) {
        chunks.push({ paragraphId: block.id, text: buffer });
      }
    });
  });

  return chunks;
}

/* -------------------------------------------------------------------------- */
/* ImmersiveReadingView                                                       */
/* -------------------------------------------------------------------------- */
interface ImmersiveReadingViewProps {
  writing: Writing;
  manuscript: ManuscriptData | null;
  onBack: () => void;
  onEdit: (writing: Writing) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onRelock: (writingId: string) => void;
}

export function ImmersiveReadingView({
  writing,
  manuscript,
  onBack,
  onEdit,
  onToggleFavorite,
  onDelete,
  onRelock,
}: ImmersiveReadingViewProps) {
  const sections = useMemo(
    () => buildReadingSections(writing, manuscript),
    [writing, manuscript]
  );

  const divisionSections = useMemo(
    () => sections.filter((s) => s.divisionKind !== 'intro'),
    [sections]
  );
  const hasDivisions = divisionSections.length > 0;

  const speechChunks = useMemo(
    () => splitBlocksToSpeechChunks(sections),
    [sections]
  );

  // Reading layout & scroll progress state
  const [indexOpen, setIndexOpen] = useState(true);
  const [mobileIndexOpen, setMobileIndexOpen] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState<string>(
    sections[0]?.id ?? 'intro'
  );
  const [confirmDelete, setConfirmDelete] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const paragraphRefs = useRef<Record<string, HTMLElement | null>>({});

  // Web Speech API state
  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [speechRate, setSpeechRate] = useState<number>(1);
  const [playbackState, setPlaybackState] = useState<PlaybackState>('idle');
  const [activeChunkIndex, setActiveChunkIndex] = useState<number>(0);
  const [activeParagraphId, setActiveParagraphId] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const speechRunIdRef = useRef(0);
  const playbackStateRef = useRef<PlaybackState>('idle');
  playbackStateRef.current = playbackState;

  const spanishVoices = useMemo(
    () =>
      voices
        .filter((v) => v.lang.toLowerCase().startsWith('es'))
        .sort((a, b) => {
          if (a.localService !== b.localService) return a.localService ? -1 : 1;
          return a.name.localeCompare(b.name, 'es');
        }),
    [voices]
  );

  const selectableVoices = spanishVoices.length > 0 ? spanishVoices : voices;

  const stopSpeech = useCallback(() => {
    speechRunIdRef.current += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore synthesis cleanup error
      }
    }
    setPlaybackState('idle');
    setActiveChunkIndex(0);
    setActiveParagraphId(null);
  }, []);

  // Load available browser voices cleanly
  useEffect(() => {
    if (!speechSupported) return;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      setVoicesLoaded(true);

      if (list.length > 0) {
        const es = list.filter((v) => v.lang.toLowerCase().startsWith('es'));
        const preferred = es[0] ?? list[0];
        setSelectedVoiceURI((prev) =>
          prev && list.some((v) => v.voiceURI === prev) ? prev : preferred.voiceURI
        );
      }
    };

    loadVoices();
    const synth = window.speechSynthesis;
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', loadVoices);
      return () => synth.removeEventListener('voiceschanged', loadVoices);
    }
    synth.onvoiceschanged = loadVoices;
    return () => {
      synth.onvoiceschanged = null;
    };
  }, [speechSupported]);

  // Stop speech & reset state whenever writing changes or component unmounts
  useEffect(() => {
    setConfirmDelete(false);
    setReadProgress(0);
    setActiveSectionId(sections[0]?.id ?? 'intro');
    setSpeechError(null);
    stopSpeech();
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    return () => {
      stopSpeech();
    };
  }, [writing.id, stopSpeech]);

  // Escape key returns safely (stopping speech via unmount/handler)
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (mobileIndexOpen) {
        setMobileIndexOpen(false);
        return;
      }
      const tag = (document.activeElement as HTMLElement | null)?.tagName.toLowerCase();
      if (tag === 'select' || tag === 'input') return;
      stopSpeech();
      onBack();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [mobileIndexOpen, onBack, stopSpeech]);

  // Scroll tracking: compute reading progress + active division in viewport
  const updateScrollTracking = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const maxScroll = container.scrollHeight - container.clientHeight;
    if (maxScroll <= 12) {
      setReadProgress(100);
    } else {
      const pct = Math.min(
        100,
        Math.max(0, Math.round((container.scrollTop / maxScroll) * 100))
      );
      setReadProgress(pct);
    }

    const containerTop = container.getBoundingClientRect().top;
    let currentId = sections[0]?.id ?? 'intro';
    for (const sec of sections) {
      const el = sectionRefs.current[sec.id];
      if (!el) continue;
      const topOffset = el.getBoundingClientRect().top - containerTop;
      if (topOffset <= 140) {
        currentId = sec.id;
      }
    }
    setActiveSectionId(currentId);
  }, [sections]);

  useEffect(() => {
    updateScrollTracking();
  }, [updateScrollTracking]);

  // Core chunk-by-chunk Web Speech API speaker
  const speakFromChunk = useCallback(
    (startIndex: number, rateOverride?: number, voiceURIOverride?: string) => {
      if (!speechSupported || speechChunks.length === 0) return;

      const clampedIndex = Math.max(0, Math.min(startIndex, speechChunks.length - 1));
      const runId = ++speechRunIdRef.current;

      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }

      setSpeechError(null);
      setPlaybackState('playing');

      const rateToUse = rateOverride ?? speechRate;
      const voiceURI = voiceURIOverride ?? selectedVoiceURI;
      const chosenVoice = voices.find((v) => v.voiceURI === voiceURI);

      const speakNext = (idx: number) => {
        if (speechRunIdRef.current !== runId) return;
        if (idx >= speechChunks.length) {
          setPlaybackState('idle');
          setActiveChunkIndex(0);
          setActiveParagraphId(null);
          return;
        }

        const chunk = speechChunks[idx];
        setActiveChunkIndex(idx);
        setActiveParagraphId(chunk.paragraphId);

        const paraEl = paragraphRefs.current[chunk.paragraphId];
        if (paraEl) {
          paraEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        const utterance = new SpeechSynthesisUtterance(chunk.text);
        utterance.rate = rateToUse;
        utterance.lang = chosenVoice?.lang || 'es-ES';
        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }

        utterance.onend = () => {
          if (speechRunIdRef.current !== runId) return;
          speakNext(idx + 1);
        };

        utterance.onerror = (event) => {
          if (speechRunIdRef.current !== runId) return;
          if (event.error === 'interrupted' || event.error === 'canceled') return;
          setPlaybackState('idle');
          setActiveParagraphId(null);
          setSpeechError('No se pudo reproducir el fragmento en voz alta.');
        };

        window.speechSynthesis.speak(utterance);
      };

      // Small micro-delay ensures cancel() clears prior queue across browsers
      setTimeout(() => {
        if (speechRunIdRef.current === runId) {
          speakNext(clampedIndex);
        }
      }, 30);
    },
    [speechSupported, speechChunks, speechRate, selectedVoiceURI, voices]
  );

  const handlePlayPause = () => {
    if (!speechSupported || speechChunks.length === 0) return;

    if (playbackState === 'playing') {
      try {
        window.speechSynthesis.pause();
        setPlaybackState('paused');
      } catch {
        stopSpeech();
      }
      return;
    }

    if (playbackState === 'paused') {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
          setPlaybackState('playing');
          return;
        }
      } catch {
        // fall through and re-speak active chunk
      }
      speakFromChunk(activeChunkIndex);
      return;
    }

    speakFromChunk(activeChunkIndex);
  };

  const handleSpeedChange = (newRate: number) => {
    setSpeechRate(newRate);
    if (playbackStateRef.current === 'playing') {
      speakFromChunk(activeChunkIndex, newRate, selectedVoiceURI);
    }
  };

  const handleVoiceChange = (newVoiceURI: string) => {
    setSelectedVoiceURI(newVoiceURI);
    if (playbackStateRef.current === 'playing') {
      speakFromChunk(activeChunkIndex, speechRate, newVoiceURI);
    }
  };

  const handleJumpToSection = (sectionId: string) => {
    setMobileIndexOpen(false);
    setActiveSectionId(sectionId);
    const el = sectionRefs.current[sectionId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleParagraphClick = (paragraphId: string) => {
    if (playbackState === 'idle') return;
    const chunkIdx = speechChunks.findIndex((c) => c.paragraphId === paragraphId);
    if (chunkIdx >= 0) {
      speakFromChunk(chunkIdx);
    }
  };

  // Word count & estimated reading time
  const plainReadingText = useMemo(
    () =>
      sections
        .flatMap((s) => [s.hasExplicitTitle ? s.title : '', ...s.blocks.map((b) => b.plainText)])
        .join(' ')
        .trim(),
    [sections]
  );
  const words = plainReadingText ? plainReadingText.split(/\s+/).filter(Boolean).length : 0;
  const readingMinutes = Math.max(1, Math.round(words / 180));

  const noVoicesAvailable = speechSupported && voicesLoaded && voices.length === 0;
  const ttsAvailable = speechSupported && !noVoicesAvailable && speechChunks.length > 0;

  /* -------------------- Collapsible Left Division Index Panel -------------------- */
  const indexPanelContent = (
    <div className="h-full flex flex-col bg-[#EFE4D1]/70 dark:bg-[#191012] border-r border-[#D8CBB8] dark:border-[#362426] select-none">
      <div className="p-4 border-b border-[#DFD2BE] dark:border-[#362426] space-y-2.5">
        <div className="flex items-center justify-between text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4]">
          <span>Progreso de lectura</span>
          <span className="tabular-nums font-semibold text-[#2B1B18] dark:text-[#F3ECE1]">
            {readProgress}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={readProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progreso de lectura"
          className="h-1.5 w-full rounded-full bg-[#DFD2BE] dark:bg-[#2F1F22] overflow-hidden"
        >
          <div
            className="h-full bg-[#6A1821] dark:bg-[#C89E62] transition-all duration-150"
            style={{ width: `${readProgress}%` }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#7D685E] dark:text-[#A39080]">
          Índice del manuscrito
        </p>

        {sections.map((sec) => {
          const isActive = activeSectionId === sec.id;
          const Icon =
            sec.divisionKind === 'intro'
              ? BookOpen
              : DIVISION_ICON_MAP[sec.divisionKind];

          const indentClass =
            sec.divisionKind === 'intro'
              ? 'pl-2.5 font-medium text-[12.5px]'
              : sec.divisionKind === 'parte'
                ? 'pl-2.5 font-literary font-semibold text-[15px]'
                : sec.divisionKind === 'seccion'
                  ? 'pl-4 font-literary font-medium text-[14px]'
                  : sec.divisionKind === 'escena'
                    ? 'pl-6 text-[12.5px]'
                    : 'pl-4 font-literary italic text-[14px]';

          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => handleJumpToSection(sec.id)}
              className={`w-full flex items-center gap-2 pr-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${indentClass} ${
                isActive
                  ? 'bg-[#FAF6EF] dark:bg-[#281A1D] text-[#6A1821] dark:text-[#E2B77D] shadow-2xs'
                  : 'text-[#4A3530] dark:text-[#CBBBA7] hover:bg-[#FAF6EF]/65 dark:hover:bg-[#221618]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0 text-[#8E735B] dark:text-[#C89E62]" />
              <span className="truncate">
                {sec.divisionKind === 'intro'
                  ? 'Inicio del escrito'
                  : sec.hasExplicitTitle
                    ? sec.title
                    : `(${DIVISION_LABEL_MAP[sec.divisionKind]})`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-66px)] -mx-4 sm:-mx-7 -mt-5 overflow-hidden">
      {/* Top Action Bar */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-6 py-2.5 border-b border-[#D8CBB8]/80 dark:border-[#3B282A] bg-[#F7F0E5] dark:bg-[#170F11]">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              onBack();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8CBB8] dark:border-[#473134] paper-surface text-xs font-medium text-[#4A3530] dark:text-[#DFCFBA] hover:border-[#BFA88B] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver atrás</span>
          </button>

          {hasDivisions && (
            <>
              <button
                type="button"
                onClick={() => setIndexOpen((v) => !v)}
                title={indexOpen ? 'Ocultar índice' : 'Mostrar índice'}
                aria-label={indexOpen ? 'Ocultar índice de divisiones' : 'Mostrar índice de divisiones'}
                className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D8CBB8] dark:border-[#473134] text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] hover:bg-[#EFE3CF] dark:hover:bg-[#2A1C1F] cursor-pointer whitespace-nowrap shrink-0"
              >
                {indexOpen ? (
                  <PanelLeftClose className="w-3.5 h-3.5" />
                ) : (
                  <PanelLeft className="w-3.5 h-3.5" />
                )}
                <span>Índice</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileIndexOpen(true)}
                aria-label="Abrir índice del escrito"
                className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D8CBB8] dark:border-[#473134] text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] cursor-pointer whitespace-nowrap shrink-0"
              >
                <ListTree className="w-3.5 h-3.5" />
                <span>Índice</span>
              </button>
            </>
          )}

          <span className="hidden md:inline font-literary italic text-base text-[#5C4740] dark:text-[#C8B7A4] truncate max-w-[280px]">
            {writing.title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button data-editar
            type="button"
            onClick={() => onToggleFavorite(writing.id)}
            aria-label={writing.isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              writing.isFavorite
                ? 'border-[#B48A4E]/55 bg-[#F4EAD7] dark:bg-[#312119] text-[#7A5622] dark:text-[#E2B77D]'
                : 'border-[#D8CBB8] dark:border-[#473134] text-[#5C4740] dark:text-[#C8B7A4] hover:bg-[#EFE3CF] dark:hover:bg-[#2A1C1F]'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${writing.isFavorite ? 'fill-current' : ''}`} />
            <span>{writing.isFavorite ? 'Favorito' : 'Favorito'}</span>
          </button>

          {writing.passwordLock && (
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onRelock(writing.id);
              }}
              title="Volver a bloquear este escrito"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#B48A4E]/55 bg-[#F4EAD7] dark:bg-[#312119] text-xs font-medium text-[#7A5622] dark:text-[#E2B77D] hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Volver a bloquear</span>
            </button>
          )}

          <button data-editar
            type="button"
            onClick={() => {
              stopSpeech();
              onEdit(writing);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8CBB8] dark:border-[#473134] text-xs font-medium text-[#2B1B18] dark:text-[#F3ECE1] hover:bg-[#EFE3CF] dark:hover:bg-[#2A1C1F] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Editar</span>
          </button>

          {!confirmDelete ? (
            <button data-editar
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label="Eliminar escrito"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-[#8A232D] dark:text-[#E28A8A] hover:bg-[#F5E4E3] dark:hover:bg-[#341A1D] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Eliminar</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button data-editar
                type="button"
                onClick={() => {
                  stopSpeech();
                  onDelete(writing.id);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-[#7A1F28] text-white text-xs font-medium cursor-pointer whitespace-nowrap"
              >
                Confirmar
              </button>
              <button data-editar
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="text-xs text-[#7D685E] dark:text-[#A39080] hover:underline cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Subtle thin reading progress bar for single-column reading or mobile */}
      <div className="h-[2px] w-full bg-[#E5D8C5]/70 dark:bg-[#2A1C1F] shrink-0">
        <div
          className="h-full bg-[#6A1821] dark:bg-[#C89E62] transition-all duration-150"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      {/* Main Reading Workspace */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Desktop Collapsible Index Panel (only when divisions exist) */}
        {hasDivisions && indexOpen && (
          <aside
            aria-label="Índice de divisiones"
            className="hidden lg:block w-[265px] shrink-0 h-full overflow-hidden"
          >
            {indexPanelContent}
          </aside>
        )}

        {/* Mobile/Tablet Index Drawer */}
        {hasDivisions && mobileIndexOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
              onClick={() => setMobileIndexOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 w-[275px] max-w-[85vw] h-full shadow-2xl">
              <button
                type="button"
                onClick={() => setMobileIndexOpen(false)}
                aria-label="Cerrar índice"
                className="absolute top-3 right-3 p-1 rounded-md text-[#7D685E] hover:text-[#2B1B18] dark:hover:text-[#F3ECE1] cursor-pointer z-20"
              >
                <X className="w-4 h-4" />
              </button>
              {indexPanelContent}
            </aside>
          </div>
        )}

        {/* Right Scrollable Reading Sheet Area */}
        <div
          ref={scrollContainerRef}
          onScroll={updateScrollTracking}
          className="flex-1 overflow-y-auto bg-[#F3ECE1] dark:bg-[#140D0E] parchment-grain"
        >
          <div className="px-4 sm:px-8 py-6 sm:py-9 space-y-5">
            {/* Compact Web Speech API Audio Control Bar */}
            <div className="max-w-[740px] mx-auto">
              <div className="rounded-xl border border-[#D8CBB8] dark:border-[#3D2A2C] bg-[#FAF6EF]/95 dark:bg-[#1E1416]/95 px-3.5 py-2.5 shadow-2xs flex flex-wrap items-center justify-between gap-2.5">
                {!speechSupported ? (
                  <div className="flex items-center gap-2 text-xs text-[#6B574E] dark:text-[#A39080] py-0.5">
                    <VolumeX className="w-4 h-4 shrink-0 text-[#8E735B] dark:text-[#C89E62]" />
                    <span>
                      Tu navegador no es compatible con la lectura en voz alta.
                    </span>
                  </div>
                ) : noVoicesAvailable ? (
                  <div className="flex items-center gap-2 text-xs text-[#6B574E] dark:text-[#A39080] py-0.5">
                    <VolumeX className="w-4 h-4 shrink-0 text-[#8E735B] dark:text-[#C89E62]" />
                    <span>
                      No hay voces de síntesis disponibles en este dispositivo para leer el texto en voz alta.
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handlePlayPause}
                        disabled={!ttsAvailable}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF] text-xs font-medium hover:opacity-92 disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {playbackState === 'playing' ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Pausar</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>
                              {playbackState === 'paused' ? 'Reanudar' : 'Reproducir'}
                            </span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={stopSpeech}
                        disabled={playbackState === 'idle'}
                        title="Detener lectura"
                        aria-label="Detener lectura en voz alta"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D8CBB8] dark:border-[#473134] text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] hover:bg-[#EFE3CF] dark:hover:bg-[#2A1C1F] disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Square className="w-3 h-3 fill-current" />
                        <span>Detener</span>
                      </button>

                      {playbackState !== 'idle' && speechChunks.length > 0 && (
                        <span className="hidden sm:inline text-[11px] text-[#7D685E] dark:text-[#A39080] tabular-nums pl-1">
                          {activeChunkIndex + 1}/{speechChunks.length}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Speed Selector */}
                      <div
                        role="group"
                        aria-label="Velocidad de lectura"
                        className="inline-flex items-center rounded-lg border border-[#D8CBB8] dark:border-[#473134] bg-[#F3ECE1]/80 dark:bg-[#150E10] p-0.5"
                      >
                        {SPEED_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleSpeedChange(opt.value)}
                            className={`px-2 py-1 rounded-md text-[11px] font-medium tabular-nums transition-colors cursor-pointer ${
                              speechRate === opt.value
                                ? 'bg-[#FAF6EF] dark:bg-[#2D1F22] text-[#6A1821] dark:text-[#E2B77D] shadow-2xs'
                                : 'text-[#6B574E] dark:text-[#A39080] hover:text-[#2B1B18] dark:hover:text-[#F3ECE1]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      {/* Spanish Voice Selector */}
                      {selectableVoices.length > 0 && (
                        <div className="flex items-center gap-1.5">
                          <Volume2
                            className="w-3.5 h-3.5 text-[#8E735B] dark:text-[#C89E62] shrink-0"
                            aria-hidden="true"
                          />
                          <select
                            aria-label="Voz en español"
                            value={selectedVoiceURI}
                            onChange={(e) => handleVoiceChange(e.target.value)}
                            className="h-8 max-w-[180px] sm:max-w-[215px] px-2 rounded-lg text-xs bg-[#F3ECE1] dark:bg-[#150E10] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F3ECE1] truncate"
                          >
                            {selectableVoices.map((voice) => (
                              <option key={voice.voiceURI} value={voice.voiceURI}>
                                {voice.name} ({voice.lang})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              {speechError && (
                <p className="mt-1.5 text-xs text-[#8A232D] dark:text-[#E28A8A] px-1">
                  {speechError}
                </p>
              )}

              {speechSupported &&
                voicesLoaded &&
                voices.length > 0 &&
                spanishVoices.length === 0 && (
                  <p className="mt-1.5 text-[11px] text-[#7D685E] dark:text-[#A39080] px-1">
                    No se detectaron voces específicas en español; puedes elegir entre las disponibles del navegador.
                  </p>
                )}
            </div>

            {/* Centered Editorial Reading Sheet (max-width: 740px) */}
            <article className="max-w-[740px] mx-auto rounded-xl border border-[#D8CBB8] dark:border-[#3D2A2C] bg-[#FAF6EF] dark:bg-[#1C1315] text-[#221B1C] dark:text-[#EFE5D6] overflow-hidden shadow-sm">
              {writing.coverImage && (
                <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-[#261114]">
                  <img
                    src={writing.coverImage}
                    alt={writing.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover dark:brightness-[0.82]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#FAF6EF] dark:from-[#1C1315] via-transparent to-black/25" />
                </div>
              )}

              <div className="px-7 sm:px-14 pt-8 sm:pt-11 pb-12 sm:pb-16">
                {/* Clean Editorial Header with Unboxed Metadata */}
                <header className="text-center space-y-3 mb-9 pb-7 border-b border-[#E5D8C5]/85 dark:border-[#342326]">
                  <div className="text-xs text-[#7D685E] dark:text-[#A39080] flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                    <span>{writing.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{writing.displayDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{writing.emotion}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{readingMinutes} min de lectura</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {words} {words === 1 ? 'palabra' : 'palabras'}
                    </span>
                  </div>

                  <h1 className="font-literary text-3xl sm:text-[40px] leading-tight font-semibold text-[#221B1C] dark:text-[#F3ECE1] text-balance">
                    {writing.title}
                  </h1>

                  <FlourishDivider
                    className="max-w-[190px] mx-auto pt-1 text-[#8E735B] dark:text-[#C89E62]"
                    compact
                  />
                </header>

                {/* Document Body with Sections & Highlightable Spoken Paragraphs */}
                {words === 0 && !hasDivisions ? (
                  <p className="font-literary italic text-xl text-center text-[#8E7A70] dark:text-[#8E7C6F] py-10">
                    Este escrito aún está en blanco.
                  </p>
                ) : (
                  <div className="space-y-8">
                    {sections.map((sec) => {
                      const isDivision = sec.divisionKind !== 'intro';
                      const headingClass =
                        sec.divisionKind === 'parte'
                          ? 'text-center font-literary text-3xl font-semibold tracking-wide'
                          : sec.divisionKind === 'seccion'
                            ? 'font-literary text-2xl font-semibold'
                            : sec.divisionKind === 'escena'
                              ? 'font-literary italic text-xl font-medium'
                              : 'text-center font-literary italic text-xl';

                      return (
                        <section
                          key={sec.id}
                          ref={(el) => {
                            sectionRefs.current[sec.id] = el;
                          }}
                          className="scroll-mt-6"
                        >
                          {isDivision && (
                            <div className="mb-5 pt-2">
                              {sec.hasExplicitTitle ? (
                                <div className="space-y-1.5">
                                  {sec.divisionKind === 'parte' && (
                                    <p className="text-center text-[11px] uppercase tracking-[0.22em] text-[#8E735B] dark:text-[#C89E62]">
                                      Parte
                                    </p>
                                  )}
                                  <h2
                                    className={`text-[#221B1C] dark:text-[#F3ECE1] ${headingClass}`}
                                  >
                                    {sec.title}
                                  </h2>
                                  {(sec.divisionKind === 'parte' ||
                                    sec.divisionKind === 'interludio') && (
                                    <FlourishDivider
                                      className="max-w-[140px] mx-auto text-[#8E735B] dark:text-[#C89E62]"
                                      compact
                                    />
                                  )}
                                </div>
                              ) : (
                                <div className="flex items-center justify-center gap-3 py-2 text-xs tracking-[0.3em] text-[#8E735B] dark:text-[#C89E62] select-none">
                                  <span className="h-[1px] w-10 bg-[#D8CBB8] dark:bg-[#473134]" />
                                  <span>✦ · ✦</span>
                                  <span className="h-[1px] w-10 bg-[#D8CBB8] dark:bg-[#473134]" />
                                </div>
                              )}
                            </div>
                          )}

                          <div className="space-y-4">
                            {sec.blocks.map((block) => {
                              if (block.kind === 'ornament') {
                                return (
                                  <div
                                    key={block.id}
                                    className="flex items-center justify-center gap-3 py-3 text-xs tracking-[0.35em] text-[#8E735B] dark:text-[#C89E62] select-none"
                                  >
                                    ✦ ❦ ✦
                                  </div>
                                );
                              }

                              const isActiveSpoken = activeParagraphId === block.id;

                              if (block.kind === 'quote') {
                                return (
                                  <blockquote
                                    key={block.id}
                                    ref={(el) => {
                                      paragraphRefs.current[block.id] = el;
                                    }}
                                    onClick={() => handleParagraphClick(block.id)}
                                    className={`font-literary italic text-[19px] sm:text-[20px] leading-[1.8] px-5 sm:px-7 py-3.5 rounded-lg border border-[#E5D8C5]/75 dark:border-[#392729] transition-colors duration-200 ${
                                      playbackState !== 'idle' ? 'cursor-pointer' : ''
                                    } ${
                                      isActiveSpoken
                                        ? 'bg-[#EFE1C6]/85 dark:bg-[#332225] text-[#221B1C] dark:text-[#FAF1E4]'
                                        : 'bg-[#F4ECE0]/70 dark:bg-[#23181A]/75 text-[#4A3530] dark:text-[#DFCFBA]'
                                    }`}
                                  >
                                    {block.inlineNodes}
                                  </blockquote>
                                );
                              }

                              return (
                                <p
                                  key={block.id}
                                  ref={(el) => {
                                    paragraphRefs.current[block.id] = el;
                                  }}
                                  onClick={() => handleParagraphClick(block.id)}
                                  className={`font-literary text-[20px] sm:text-[21px] leading-[1.85] px-2.5 -mx-2.5 py-1 rounded-lg transition-colors duration-200 ${
                                    playbackState !== 'idle' ? 'cursor-pointer' : ''
                                  } ${
                                    isActiveSpoken
                                      ? 'bg-[#EFE1C6]/80 dark:bg-[#312023] text-[#221B1C] dark:text-[#FAF1E4]'
                                      : 'text-[#2C1F1D] dark:text-[#E8DCCB]'
                                  }`}
                                >
                                  {block.inlineNodes}
                                </p>
                              );
                            })}
                          </div>
                        </section>
                      );
                    })}
                  </div>
                )}
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
