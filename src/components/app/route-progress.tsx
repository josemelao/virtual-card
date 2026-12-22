'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

type ProgressState = 'idle' | 'loading' | 'done';

function isModifiedClick(event: MouseEvent): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

/**
 * Barra fina de progresso no topo durante navegações internas (client-side).
 * Inicia no clique de um link interno e completa quando o pathname muda.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const [state, setState] = useState<ProgressState>('idle');
  const [progress, setProgress] = useState(0);
  const activeRef = useRef(false);
  const failSafeRef = useRef<number | null>(null);
  const hideRef = useRef<number | null>(null);

  useEffect(() => {
    function clearTimers() {
      if (failSafeRef.current !== null) window.clearTimeout(failSafeRef.current);
      if (hideRef.current !== null) window.clearTimeout(hideRef.current);
      failSafeRef.current = null;
      hideRef.current = null;
    }

    function start() {
      clearTimers();
      activeRef.current = true;
      setState('loading');
      setProgress(0.12);
      window.requestAnimationFrame(() => {
        if (activeRef.current) setProgress(0.72);
      });
      failSafeRef.current = window.setTimeout(() => {
        activeRef.current = false;
        setState('idle');
        setProgress(0);
      }, 10000);
    }

    function finish() {
      if (!activeRef.current) return;
      activeRef.current = false;
      clearTimers();
      setProgress(1);
      setState('done');
      hideRef.current = window.setTimeout(() => {
        setState('idle');
        setProgress(0);
      }, 320);
    }

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || isModifiedClick(event)) return;
      const target = event.target as Element | null;
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      const href = anchor.getAttribute('href') ?? '';
      if (!href || href.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(href)) return;
      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      start();
    }

    function onPopState() {
      start();
    }

    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPopState);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPopState);
      clearTimers();
    };
  }, []);

  // A conclusão real acontece quando o novo pathname é renderizado.
  useEffect(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    if (failSafeRef.current !== null) window.clearTimeout(failSafeRef.current);
    if (hideRef.current !== null) window.clearTimeout(hideRef.current);
    setProgress(1);
    setState('done');
    hideRef.current = window.setTimeout(() => {
      setState('idle');
      setProgress(0);
      hideRef.current = null;
    }, 320);
  }, [pathname]);

  return (
    <div
      className="route-progress"
      data-route-progress
      data-state={state}
      aria-hidden="true"
      style={{ transform: `scaleX(${progress})`, opacity: state === 'idle' ? 0 : 1 }}
    />
  );
}
