import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, finalize, tap } from 'rxjs';
import { CreatePostDto, LoadStatus, Post, PostSort } from '../../core/models/post.model';
import { PostsApiService } from '../../core/services/posts-api.service';
import { ToastService } from '../../core/services/toast.service';

/** Number of posts shown per page. */
export const PAGE_SIZE = 12;

/** Signal-based store/facade: owns posts state and exposes derived view state to the UI. */
@Injectable({ providedIn: 'root' })
export class PostsStore {
  private readonly api = inject(PostsApiService);
  private readonly toast = inject(ToastService);

  private readonly _posts = signal<readonly Post[]>([]);
  private readonly _status = signal<LoadStatus>('idle');
  private readonly _query = signal('');
  private readonly _sort = signal<PostSort>('newest');
  private readonly _page = signal(1);
  private readonly _submitting = signal(false);

  readonly status = this._status.asReadonly();
  readonly query = this._query.asReadonly();
  readonly sort = this._sort.asReadonly();
  readonly submitting = this._submitting.asReadonly();
  readonly pageSize = PAGE_SIZE;

  /** Posts matching the search query, sorted. */
  readonly visiblePosts = computed(() => {
    const term = this._query().trim().toLowerCase();
    const filtered = term
      ? this._posts().filter(
          (p) => p.title.toLowerCase().includes(term) || p.body.toLowerCase().includes(term),
        )
      : [...this._posts()];
    return this._sort() === 'title'
      ? filtered.sort((a, b) => a.title.localeCompare(b.title, 'it', { sensitivity: 'base' }))
      : filtered.sort((a, b) => b.id - a.id);
  });

  readonly totalCount = computed(() => this.visiblePosts().length);
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.totalCount() / PAGE_SIZE)));
  /** Current page, clamped to the valid range. */
  readonly page = computed(() => Math.min(this._page(), this.totalPages()));
  readonly pagePosts = computed(() => {
    const start = (this.page() - 1) * PAGE_SIZE;
    return this.visiblePosts().slice(start, start + PAGE_SIZE);
  });
  /** True when there are no posts at all (as opposed to no search results). */
  readonly isEmpty = computed(() => this._status() === 'success' && this._posts().length === 0);
  /** True when a search produced no results. */
  readonly noResults = computed(
    () => this._status() === 'success' && this._posts().length > 0 && this.totalCount() === 0,
  );

  /** Loads posts from the API. */
  load(): void {
    this._status.set('loading');
    this.api.getPosts().subscribe({
      next: (posts) => {
        this._posts.set(posts);
        this._status.set('success');
      },
      error: () => this._status.set('error'),
    });
  }

  /** Updates the search query and returns to the first page. */
  setQuery(query: string): void {
    this._query.set(query);
    this._page.set(1);
  }

  /** Updates the sort order and returns to the first page. */
  setSort(sort: PostSort): void {
    this._sort.set(sort);
    this._page.set(1);
  }

  /** Navigates to a page (clamped to the valid range). */
  goToPage(page: number): void {
    this._page.set(Math.min(Math.max(1, page), this.totalPages()));
  }

  /**
   * Creates a post. JSONPlaceholder does not persist data and always answers with id 101,
   * so the returned post gets a locally unique id before being prepended to the list.
   */
  createPost(dto: CreatePostDto): Observable<Post> {
    this._submitting.set(true);
    return this.api.createPost(dto).pipe(
      tap({
        next: (created) => {
          const id = this._posts().reduce((max, p) => Math.max(max, p.id), 0) + 1;
          this._posts.update((list) => [{ ...created, id }, ...list]);
          this._query.set('');
          this._sort.set('newest');
          this._page.set(1);
          this.toast.show('success', 'Post creato con successo.');
        },
        error: () => this.toast.show('error', 'Impossibile creare il post. Riprova.'),
      }),
      finalize(() => this._submitting.set(false)),
    );
  }
}
