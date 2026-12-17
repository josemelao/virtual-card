'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CardRecord } from '@/features/cards/schema';

export type SaveStatus = 'saved' | 'saving' | 'error';

export interface SaveResult {
  ok: boolean;
  updatedAt?: string;
  error?: string;
}

function serialize(doc: CardRecord): string {
  return JSON.stringify({
    segment: doc.segment,
    familyKey: doc.familyKey,
    finishKey: doc.finishKey,
    content: doc.content,
  });
}

/**
 * Salva o documento automaticamente pouco depois de cada alteração.
 * `flush` força o salvamento imediato e resolve true só quando o estado atual está salvo.
 */
export function useAutosave(
  doc: CardRecord,
  save: (doc: CardRecord) => Promise<SaveResult>,
  options: { delay?: number; initialUpdatedAt?: string } = {},
) {
  const delay = options.delay ?? 800;
  const docRef = useRef(doc);
  const savedRef = useRef<string>(serialize(doc));
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savingRef = useRef<Promise<boolean> | null>(null);
  const saveFnRef = useRef(save);

  useEffect(() => {
    docRef.current = doc;
  }, [doc]);

  useEffect(() => {
    saveFnRef.current = save;
  }, [save]);

  const [status, setStatus] = useState<SaveStatus>('saved');
  const [error, setError] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(options.initialUpdatedAt ?? null);

  const saveNow = useCallback(async (): Promise<boolean> => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    // Espera qualquer gravação em andamento antes de decidir se ainda há algo pendente.
    while (savingRef.current) {
      await savingRef.current;
    }

    const current = docRef.current;
    const serialized = serialize(current);
    if (serialized === savedRef.current) {
      return true;
    }

    setStatus('saving');
    setError(null);

    const promise = (async () => {
      try {
        const result = await saveFnRef.current(current);
        if (!result.ok) {
          setStatus('error');
          setError(result.error ?? 'Não foi possível salvar agora.');
          return false;
        }
        savedRef.current = serialized;
        setLastSavedAt(result.updatedAt ?? new Date().toISOString());
        if (serialize(docRef.current) === serialized) {
          setStatus('saved');
        } else {
          setStatus('saving');
        }
        return true;
      } catch {
        setStatus('error');
        setError('Não foi possível salvar agora. Verifique sua conexão.');
        return false;
      } finally {
        savingRef.current = null;
      }
    })();

    savingRef.current = promise;
    return promise;
  }, []);

  const serialized = serialize(doc);

  useEffect(() => {
    if (serialized === savedRef.current) return;
    setStatus('saving');
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      void saveNow();
    }, delay);
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [serialized, delay, saveNow]);

  // Ao sair do editor (inclusive navegação interna), tenta gravar o que ficou pendente.
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (serialize(docRef.current) !== savedRef.current) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (serialize(docRef.current) !== savedRef.current) {
        void saveNow();
      }
    };
  }, [saveNow]);

  return { status, error, lastSavedAt, flush: saveNow, retry: saveNow };
}
