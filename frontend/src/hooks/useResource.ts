import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../api/client';

type State<T> = { status: 'loading' | 'success' | 'empty' | 'unavailable' | 'forbidden' | 'failed' | 'missing'; data?: T; message?: string };

export function useResource<T>(load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({ status: 'loading' });
  const generation = useRef(0);
  const retry = useCallback(async () => {
    const request = ++generation.current;
    setState({ status: 'loading' });
    try {
      const data = await load();
      if (generation.current === request) setState({ data, status: Array.isArray(data) && !data.length ? 'empty' : 'success' });
    } catch (cause) {
      if (generation.current !== request) return;
      const code = cause instanceof ApiError ? cause.statusCode : cause instanceof Error
        ? Number(/^HTTP (\d{3})\b/.exec(cause.message)?.[1]) : undefined;
      const status = code === 401 || code === 403 ? 'forbidden' : code === 404 ? 'missing' :
        code === 0 || code === 408 || code === 503 ? 'unavailable' : 'failed';
      setState({ status, message: cause instanceof Error ? cause.message : 'Request failed' });
    }
  }, [load]);
  useEffect(() => {
    let mounted = true;
    queueMicrotask(() => { if (mounted) void retry(); });
    return () => { mounted = false; generation.current++; };
  }, [retry]);
  return { ...state, retry };
}
