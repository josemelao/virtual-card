'use client';

import { useCallback, useRef, useState } from 'react';

export interface Size {
  width: number;
  height: number;
}

/** Mede um elemento com ResizeObserver (largura e altura em px). */
export function useElementSize<T extends HTMLElement = HTMLDivElement>(): [(node: T | null) => void, Size] {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  const observerRef = useRef<ResizeObserver | null>(null);

  const ref = useCallback((node: T | null) => {
    observerRef.current?.disconnect();
    if (!node) return;
    const update = () => {
      const rect = node.getBoundingClientRect();
      setSize((prev) => {
        const next = { width: Math.round(rect.width), height: Math.round(rect.height) };
        return prev.width === next.width && prev.height === next.height ? prev : next;
      });
    };
    update();
    observerRef.current = new ResizeObserver(update);
    observerRef.current.observe(node);
  }, []);

  return [ref, size];
}
