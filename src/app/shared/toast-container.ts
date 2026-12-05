import { Component, inject } from '@angular/core';
import { ToastService } from '../core/services/toast.service';

/** Renders active toasts in an accessible live region. */
@Component({
  selector: 'app-toast-container',
  template: `
    <div class="fixed right-4 bottom-4 z-50 flex flex-col gap-2" role="status" aria-live="polite">
      @for (toast of toasts.toasts(); track toast.id) {
        <div
          class="flex items-start gap-3 rounded-lg px-4 py-3 text-sm text-white shadow-lg"
          [class.bg-emerald-700]="toast.kind === 'success'"
          [class.bg-red-700]="toast.kind === 'error'"
        >
          <span>{{ toast.message }}</span>
          <button
            type="button"
            class="font-bold focus-visible:outline-2 focus-visible:outline-white"
            aria-label="Chiudi notifica"
            (click)="toasts.dismiss(toast.id)"
          >
            ×
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastContainer {
  protected readonly toasts = inject(ToastService);
}
