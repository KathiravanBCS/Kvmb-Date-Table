import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { useLatestRef } from '../../hooks/useLatestRef';

export interface UseLoadMoreOptions {
  scrollRef: RefObject<HTMLElement | null>;
  enabled: boolean;
  /** A page is being fetched. */
  loading: boolean;
  /** Number of loaded rows. Another page is requested only after it changes. */
  rowCount: number;
  /** Distance from the bottom, in px, at which the next page is requested. */
  threshold: number;
  onLoadMore?: () => void;
}

/** Calls `onLoadMore` once per loaded page when the end of the scroll area comes near, or when the rows do not fill it. */
export function useLoadMore(options: UseLoadMoreOptions) {
  const { enabled, loading, rowCount } = options;
  const latest = useLatestRef(options);
  const requestedAt = useRef<number | null>(null);

  const check = useCallback(() => {
    const { scrollRef, enabled: on, loading: busy, rowCount: count, threshold, onLoadMore } = latest.current;
    const el = scrollRef.current;
    if (!el || !on || busy || requestedAt.current === count) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight > threshold) return;
    requestedAt.current = count;
    onLoadMore?.();
  }, [latest]);

  useEffect(() => {
    check();
  }, [check, enabled, rowCount]);

  // A request that ended without new rows (e.g. it failed) may be repeated by scrolling again.
  const wasLoading = useRef(loading);
  useEffect(() => {
    if (wasLoading.current && !loading) {
      if (requestedAt.current === rowCount) requestedAt.current = null;
      else check();
    }
    wasLoading.current = loading;
  }, [check, loading, rowCount]);

  return check;
}
