import { useSyncExternalStore } from 'react';
import { investigationApi } from '../api/investigationApi';
import type { HealthResponse } from '../api/types';

interface HealthState {
  isOnline: boolean;
  isChecking: boolean;
  health: HealthResponse | null;
  error: string | null;
}
let snapshot: HealthState = { isOnline: false, isChecking: true, health: null, error: null };
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
let pending: Promise<void> | undefined;

function publish(next: HealthState) {
  snapshot = next;
  listeners.forEach(notify => notify());
}
function checkHealth() {
  if (pending) return pending;
  publish({ ...snapshot, isChecking: true });
  pending = Promise.resolve().then(() => investigationApi.getHealth()).then(health => {
    publish({ health, isOnline: health.status === 'UP', error: null, isChecking: false });
  }).catch(error => {
    publish({ health: null, isOnline: false, isChecking: false, error: error instanceof Error ? error.message : 'Backend unreachable' });
  }).finally(() => { pending = undefined; });
  return pending;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    void checkHealth();
    timer = setInterval(checkHealth, 20000);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) clearInterval(timer);
  };
}
export function useHealth() {
  return { ...useSyncExternalStore(subscribe, () => snapshot), checkHealth };
}
