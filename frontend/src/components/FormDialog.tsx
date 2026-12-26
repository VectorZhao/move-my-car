import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { Icon } from './Interface';

export function FormDialog({ title, description, onClose, busy = false, children }: {
  title: string; description?: string; onClose: () => void; busy?: boolean; children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);
  return <dialog ref={ref} className="form-dialog" aria-labelledby="form-dialog-title" aria-describedby={description ? "form-dialog-description" : undefined} onCancel={e => {e.preventDefault(); if (!busy) onClose();}} onClick={e => {if (e.target === e.currentTarget && !busy) onClose();}}>
    <div className="dialog-inner">
      <header className="dialog-heading"><div><h2 id="form-dialog-title">{title}</h2>{description && <p id="form-dialog-description">{description}</p>}</div><button type="button" className="btn btn-ghost icon-btn" aria-label="关闭" disabled={busy} onClick={onClose}><Icon name="close"/></button></header>
      {children}
    </div>
  </dialog>;
}
