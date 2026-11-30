import { useEffect, useRef, type ReactNode } from 'react';

export function Modal({ label, onClose, busy = false, drawer = false, children }: {
  label: string; onClose: () => void; busy?: boolean; drawer?: boolean; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const trigger = document.activeElement as HTMLElement | null;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    return () => {
      dialog.close?.();
      trigger?.focus();
    };
  }, []);
  return <dialog ref={ref} className={drawer ? 'trace-drawer' : 'trace-modal'} aria-label={label} aria-modal="true"
    onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    {children}
  </dialog>;
}
