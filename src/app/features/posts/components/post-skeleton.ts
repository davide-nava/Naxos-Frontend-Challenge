import { Component, input } from '@angular/core';

/** Grid of skeleton placeholders shown while posts are loading. */
@Component({
  selector: 'app-post-skeleton',
  template: `
    <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      @for (n of items(); track n) {
        <li class="animate-pulse space-y-3 rounded-xl border border-slate-200 bg-white p-5">
          <div class="flex gap-2">
            <div class="h-5 w-16 rounded-full bg-slate-200"></div>
            <div class="h-5 w-10 rounded-full bg-slate-200"></div>
          </div>
          <div class="h-5 w-4/5 rounded bg-slate-200"></div>
          <div class="h-3 w-full rounded bg-slate-200"></div>
          <div class="h-3 w-full rounded bg-slate-200"></div>
          <div class="h-3 w-2/3 rounded bg-slate-200"></div>
        </li>
      }
    </ul>
  `,
})
export class PostSkeleton {
  /** Number of placeholders to render. */
  readonly count = input(12);

  protected items(): number[] {
    return Array.from({ length: this.count() }, (_, i) => i);
  }
}
