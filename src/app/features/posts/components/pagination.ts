import { Component, input, output } from '@angular/core';

/** Simple previous/next pagination control. */
@Component({
  selector: 'app-pagination',
  template: `
    <nav class="flex items-center justify-center gap-4" aria-label="Paginazione">
      <button
        type="button"
        class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
        [disabled]="page() <= 1"
        (click)="pageChange.emit(page() - 1)"
      >
        Precedente
      </button>
      <span class="text-sm text-slate-700" aria-live="polite">
        Pagina {{ page() }} di {{ totalPages() }}
      </span>
      <button
        type="button"
        class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
        [disabled]="page() >= totalPages()"
        (click)="pageChange.emit(page() + 1)"
      >
        Successiva
      </button>
    </nav>
  `,
})
export class Pagination {
  /** Current 1-based page. */
  readonly page = input.required<number>();
  /** Total number of pages. */
  readonly totalPages = input.required<number>();
  /** Emits the requested page. */
  readonly pageChange = output<number>();
}
