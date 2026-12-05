import { Component, DestroyRef, OnInit, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { PostSort } from '../../core/models/post.model';
import { Pagination } from './components/pagination';
import { PostCard } from './components/post-card';
import { PostFormDialog } from './components/post-form-dialog';
import { PostSkeleton } from './components/post-skeleton';
import { PostsStore } from './posts.store';

/** Debounce applied to the search input, in milliseconds. */
export const SEARCH_DEBOUNCE_MS = 300;

/** Smart container: wires the store to presentational components. */
@Component({
  selector: 'app-posts-page',
  imports: [ReactiveFormsModule, Pagination, PostCard, PostFormDialog, PostSkeleton],
  template: `
    <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end">
      <div class="flex-1">
        <label for="search" class="mb-1 block text-sm font-medium text-slate-800">Cerca</label>
        <input
          id="search"
          type="search"
          [formControl]="search"
          placeholder="Cerca per titolo o contenuto…"
          class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-indigo-600"
        />
      </div>
      <div>
        <label for="sort" class="mb-1 block text-sm font-medium text-slate-800">Ordina per</label>
        <select
          id="sort"
          class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-indigo-600"
          [value]="store.sort()"
          (change)="onSort($event)"
        >
          <option value="newest">Più recenti</option>
          <option value="title">Titolo A-Z</option>
        </select>
      </div>
      <button
        type="button"
        class="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        (click)="dialog().open()"
      >
        Nuovo post
      </button>
    </div>

    @switch (store.status()) {
      @case ('loading') {
        <div role="status" aria-label="Caricamento dei post">
          <app-post-skeleton [count]="store.pageSize" />
        </div>
      }
      @case ('error') {
        <div role="alert" class="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <p class="mb-3 text-red-800">Impossibile caricare i post. Controlla la connessione e riprova.</p>
          <button
            type="button"
            class="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
            (click)="store.load()"
          >
            Riprova
          </button>
        </div>
      }
      @case ('success') {
        @if (store.isEmpty()) {
          <p class="rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-700">
            Non ci sono ancora post. Creane uno con il pulsante «Nuovo post».
          </p>
        } @else if (store.noResults()) {
          <p class="rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-700">
            Nessun risultato per «{{ store.query() }}».
          </p>
        } @else {
          <p class="mb-3 text-sm text-slate-700" aria-live="polite">{{ store.totalCount() }} post</p>
          <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            @for (post of store.pagePosts(); track post.id) {
              <li><app-post-card [post]="post" /></li>
            }
          </ul>
          <div class="mt-8">
            <app-pagination
              [page]="store.page()"
              [totalPages]="store.totalPages()"
              (pageChange)="store.goToPage($event)"
            />
          </div>
        }
      }
    }

    <app-post-form-dialog (created)="search.setValue('', { emitEvent: false })" />
  `,
})
export class PostsPage implements OnInit {
  protected readonly store = inject(PostsStore);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly dialog = viewChild.required(PostFormDialog);

  /** Search input control (debounced into the store). */
  readonly search = new FormControl('', { nonNullable: true });

  ngOnInit(): void {
    this.search.valueChanges
      .pipe(
        debounceTime(SEARCH_DEBOUNCE_MS),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((value) => this.store.setQuery(value));
    this.store.load();
  }

  /** Handles sort selector changes. */
  protected onSort(event: Event): void {
    this.store.setSort((event.target as HTMLSelectElement).value as PostSort);
  }
}
