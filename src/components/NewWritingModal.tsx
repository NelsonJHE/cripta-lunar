import React, { useEffect, useRef, useState } from 'react';
import { Feather, X } from 'lucide-react';
import { FlourishDivider } from './Ornaments';

interface NewWritingModalProps {
  isOpen: boolean;
  busy?: boolean;
  error?: string | null;
  onClose: () => void;
  onCreate: (title: string) => Promise<void> | void;
}

export function NewWritingModal({
  isOpen,
  busy = false,
  error = null,
  onClose,
  onCreate,
}: NewWritingModalProps) {
  const [title, setTitle] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTitle('');
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 40);
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, busy, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || busy) return;
    void onCreate(cleanTitle);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[3px]"
      onClick={() => !busy && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-writing-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl border border-[#D8CBB8] dark:border-[#4B3436] paper-surface text-[#2B1B18] dark:text-[#F3ECE1] p-7 sm:p-8 shadow-2xl space-y-5"
      >
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          aria-label="Cerrar ventana"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#7D685E] dark:text-[#A39080] hover:bg-[#EFE3CF] dark:hover:bg-[#2A1C1F] cursor-pointer disabled:opacity-40"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center space-y-2 pt-1">
          <Feather className="w-5 h-5 mx-auto text-[#6A1821] dark:text-[#C89E62]" />
          <h2
            id="new-writing-modal-title"
            className="font-literary italic text-3xl font-semibold text-[#2B1B18] dark:text-[#F3ECE1]"
          >
            Una nueva aventura
          </h2>
          <FlourishDivider
            className="max-w-[160px] mx-auto text-[#8E735B] dark:text-[#C89E62]"
            compact
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="new-writing-name"
              className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1.5"
            >
              Nombre del escrito
            </label>
            <input
              ref={inputRef}
              id="new-writing-name"
              type="text"
              required
              disabled={busy}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Cartas bajo la lluvia «N.º 1» ✨"
              className="w-full h-11 px-3.5 rounded-xl text-base font-literary bg-[#F3ECE1]/80 dark:bg-[#160E10] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F3ECE1] placeholder:text-[#9C8879] dark:placeholder:text-[#7A665C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8D6838]/40 dark:focus-visible:ring-[#C89E62]/45"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-[#8A232D] dark:text-[#E28A8A]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E5D8C5] dark:border-[#372528]">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#D8CBB8] dark:border-[#473134] text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] hover:bg-[#EFE3CF] dark:hover:bg-[#2A1C1F] cursor-pointer disabled:opacity-40"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!title.trim() || busy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF] text-xs font-medium hover:opacity-92 transition-opacity disabled:opacity-45 cursor-pointer"
            >
              <Feather className="w-3.5 h-3.5" />
              {busy ? 'Creando escrito...' : 'Crear escrito'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
