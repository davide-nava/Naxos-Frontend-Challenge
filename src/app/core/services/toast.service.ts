import { Injectable, signal } from '@angular/core';

/** Visual flavour of a toast. */
export type ToastKind = 'success' | 'error';

/** A transient notification message. */
export interface Toast {
  readonly id: number;
  readonly kind: ToastKind;
  readonly message: string;
}

/** Signal-based toast notifications. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  private readonly _toasts = signal<readonly Toast[]>([]);

  /** Currently visible toasts. */
  readonly toasts = this._toasts.asReadonly();

  /** Shows a toast that disappears after `durationMs` (0 keeps it until dismissed). */
  show(kind: ToastKind, message: string, durationMs = 4000): void {
    const id = this.nextId++;
    this._toasts.update((list) => [...list, { id, kind, message }]);
    if (durationMs > 0) {
      setTimeout(() => this.dismiss(id), durationMs);
    }
  }

  /** Removes a toast. */
  dismiss(id: number): void {
    this._toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
