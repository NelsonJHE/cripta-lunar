import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, LockOpen, ShieldCheck, X } from 'lucide-react';
import { PasswordLock, Writing } from '../types/library';
import { createPasswordLock, verifyPasswordLock } from '../utils/passwordCrypto';
import { FlourishDivider } from './Ornaments';

/* -------------------------------------------------------------------------- */
/* PasswordInput — Field with show/hide toggle                                */
/* -------------------------------------------------------------------------- */
function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder = '••••••••',
  autoFocus = false,
  disabled = false,
  autoComplete = 'off',
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  autoComplete?: string;
}) {
  const [visible, setVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!autoFocus) return;
    const t = setTimeout(() => inputRef.current?.focus(), 40);
    return () => clearTimeout(t);
  }, [autoFocus]);

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-medium text-[#5C4740] dark:text-[#C8B7A4] mb-1.5"
      >
        {label}
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          className="w-full h-10 pl-3.5 pr-10 rounded-xl text-sm bg-[#F3ECE1]/85 dark:bg-[#160E10] border border-[#D8CBB8] dark:border-[#473134] text-[#2B1B18] dark:text-[#F3ECE1] placeholder:text-[#9C8879] dark:placeholder:text-[#7A665C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8D6838]/40 dark:focus-visible:ring-[#C89E62]/45"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#7D685E] dark:text-[#A39080] hover:text-[#2B1B18] dark:hover:text-[#F3ECE1] cursor-pointer"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* PasswordConfigModal — Set / Change / Remove protection in Editor           */
/* -------------------------------------------------------------------------- */
interface PasswordConfigModalProps {
  isOpen: boolean;
  writingTitle: string;
  currentLock?: PasswordLock;
  onClose: () => void;
  onSaveLock: (nextLock: PasswordLock | undefined) => void;
}

export function PasswordConfigModal({
  isOpen,
  writingTitle,
  currentLock,
  onClose,
  onSaveLock,
}: PasswordConfigModalProps) {
  const hasLock = Boolean(currentLock);
  const [mode, setMode] = useState<'change' | 'remove'>('change');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setMode('change');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
    setBusy(false);

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, busy, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);

    try {
      if (hasLock && currentLock) {
        if (!currentPassword) {
          setError('Ingresa la contraseña actual para continuar.');
          return;
        }
        const matches = await verifyPasswordLock(currentPassword, currentLock);
        if (!matches) {
          setError('La contraseña actual es incorrecta.');
          return;
        }

        if (mode === 'remove') {
          onSaveLock(undefined);
          onClose();
          return;
        }
      }

      if (!newPassword) {
        setError('Escribe una contraseña.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('Las contraseñas no coinciden.');
        return;
      }

      const nextLock = await createPasswordLock(newPassword);
      onSaveLock(nextLock);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[3px]"
      onClick={() => !busy && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="password-config-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl border border-[#D8CBB8] dark:border-[#4B3436] paper-surface text-[#2B1B18] dark:text-[#F3ECE1] p-7 shadow-2xl space-y-5"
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
          {hasLock ? (
            <ShieldCheck className="w-5 h-5 mx-auto text-[#6A1821] dark:text-[#C89E62]" />
          ) : (
            <Lock className="w-5 h-5 mx-auto text-[#6A1821] dark:text-[#C89E62]" />
          )}
          <h2
            id="password-config-title"
            className="font-literary italic text-3xl font-semibold text-[#2B1B18] dark:text-[#F3ECE1] text-balance"
          >
            {hasLock ? 'Protección del escrito' : 'Proteger con contraseña'}
          </h2>
          <p className="text-xs text-[#7D685E] dark:text-[#A39080] truncate px-4">
            «{writingTitle}»
          </p>
          <FlourishDivider
            className="max-w-[160px] mx-auto text-[#8E735B] dark:text-[#C89E62]"
            compact
          />
        </div>

        {hasLock && (
          <div className="flex items-center gap-1 p-1 rounded-xl border border-[#D8CBB8] dark:border-[#473134] bg-[#EFE5D4]/65 dark:bg-[#170F11]">
            <button
              type="button"
              onClick={() => {
                setMode('change');
                setError(null);
              }}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                mode === 'change'
                  ? 'bg-[#FAF6EF] dark:bg-[#281A1D] text-[#2B1B18] dark:text-[#F3ECE1] shadow-2xs'
                  : 'text-[#6B574E] dark:text-[#A39080] hover:text-[#2B1B18] dark:hover:text-[#F3ECE1]'
              }`}
            >
              Cambiar clave
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('remove');
                setError(null);
              }}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                mode === 'remove'
                  ? 'bg-[#FAF6EF] dark:bg-[#281A1D] text-[#8A232D] dark:text-[#E28A8A] shadow-2xs'
                  : 'text-[#6B574E] dark:text-[#A39080] hover:text-[#2B1B18] dark:hover:text-[#F3ECE1]'
              }`}
            >
              Quitar protección
            </button>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {hasLock && (
            <PasswordInput
              id="lock-current-password"
              label="Contraseña actual"
              value={currentPassword}
              onChange={(v) => {
                setCurrentPassword(v);
                setError(null);
              }}
              autoFocus
              disabled={busy}
              autoComplete="current-password"
            />
          )}

          {(!hasLock || mode === 'change') && (
            <>
              <PasswordInput
                id="lock-new-password"
                label={hasLock ? 'Nueva contraseña' : 'Contraseña'}
                value={newPassword}
                onChange={(v) => {
                  setNewPassword(v);
                  setError(null);
                }}
                autoFocus={!hasLock}
                disabled={busy}
                autoComplete="new-password"
              />
              <PasswordInput
                id="lock-confirm-password"
                label="Confirmar contraseña"
                value={confirmPassword}
                onChange={(v) => {
                  setConfirmPassword(v);
                  setError(null);
                }}
                disabled={busy}
                autoComplete="new-password"
              />
            </>
          )}

          {hasLock && mode === 'remove' && (
            <p className="text-xs text-[#6B574E] dark:text-[#A39080] leading-relaxed">
              Al confirmar tu contraseña actual, este escrito volverá a abrirse sin pedir clave.
            </p>
          )}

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
              disabled={busy}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[#FAF6EF] text-xs font-medium hover:opacity-92 transition-opacity disabled:opacity-45 cursor-pointer ${
                hasLock && mode === 'remove'
                  ? 'bg-[#7A1F28] dark:bg-[#9C2F39]'
                  : 'bg-[#6A1821] dark:bg-[#8E2E38]'
              }`}
            >
              {hasLock && mode === 'remove' ? (
                <>
                  <LockOpen className="w-3.5 h-3.5" />
                  <span>{busy ? 'Quitando...' : 'Quitar protección'}</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>
                    {busy
                      ? 'Protegiendo...'
                      : hasLock
                        ? 'Actualizar clave'
                        : 'Activar protección'}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* UnlockWritingModal — Prompt for password before Reading or Editing         */
/* -------------------------------------------------------------------------- */
interface UnlockWritingModalProps {
  writing: Writing | null;
  intent: 'read' | 'edit';
  onClose: () => void;
  onUnlocked: (writing: Writing, intent: 'read' | 'edit', lock: PasswordLock) => void;
}

export function UnlockWritingModal({
  writing,
  intent,
  onClose,
  onUnlocked,
}: UnlockWritingModalProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!writing) return;
    setPassword('');
    setError(null);
    setBusy(false);

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [writing, busy, onClose]);

  if (!writing || !writing.passwordLock) return null;

  const lock = writing.passwordLock;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!password) {
      setError('Ingresa la contraseña.');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const ok = await verifyPasswordLock(password, lock);
      if (!ok) {
        setError('Contraseña incorrecta.');
        return;
      }
      onUnlocked(writing, intent, ok);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo abrir.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-[3px]"
      onClick={() => !busy && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="unlock-writing-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl border border-[#D8CBB8] dark:border-[#4B3436] paper-surface text-[#2B1B18] dark:text-[#F3ECE1] p-7 shadow-2xl space-y-5"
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
          <KeyRound className="w-5 h-5 mx-auto text-[#6A1821] dark:text-[#C89E62]" />
          <h2
            id="unlock-writing-title"
            className="font-literary italic text-3xl font-semibold text-[#2B1B18] dark:text-[#F3ECE1]"
          >
            Escrito protegido
          </h2>
          <p className="text-xs text-[#6B574E] dark:text-[#A39080] px-2">
            «{writing.title}» ·{' '}
            {intent === 'edit'
              ? 'Ingresa la contraseña para editar este manuscrito'
              : 'Ingresa la contraseña para leer este escrito'}
          </p>
          <FlourishDivider
            className="max-w-[160px] mx-auto text-[#8E735B] dark:text-[#C89E62]"
            compact
          />
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <PasswordInput
            id="unlock-writing-password"
            label="Contraseña"
            value={password}
            onChange={(v) => {
              setPassword(v);
              setError(null);
            }}
            autoFocus
            disabled={busy}
            autoComplete="current-password"
          />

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
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6A1821] dark:bg-[#8E2E38] text-[#FAF6EF] text-xs font-medium hover:opacity-92 transition-opacity disabled:opacity-45 cursor-pointer"
            >
              <LockOpen className="w-3.5 h-3.5" />
              <span>{busy ? 'Verificando...' : 'Desbloquear'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
