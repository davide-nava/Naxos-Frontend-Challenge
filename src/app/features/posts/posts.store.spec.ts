import { TestBed } from '@angular/core/testing';
import { NEVER, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { Post } from '../../core/models/post.model';
import { PostsApiService } from '../../core/services/posts-api.service';
import { ToastService } from '../../core/services/toast.service';
import { PAGE_SIZE, PostsStore } from './posts.store';

function makePosts(count: number): Post[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    userId: 1,
    title: `Title ${String(i + 1).padStart(3, '0')}`,
    body: `Body number ${i + 1}`,
  }));
}

describe('PostsStore', () => {
  let store: PostsStore;
  let api: { getPosts: ReturnType<typeof vi.fn>; createPost: ReturnType<typeof vi.fn> };
  let toast: ToastService;

  function setup(posts: Post[] = makePosts(30)): void {
    api.getPosts.mockReturnValue(of(posts));
    store.load();
  }

  beforeEach(() => {
    api = { getPosts: vi.fn(), createPost: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: PostsApiService, useValue: api }] });
    store = TestBed.inject(PostsStore);
    toast = TestBed.inject(ToastService);
  });

  it('starts idle', () => {
    expect(store.status()).toBe('idle');
  });

  it('loads posts and reaches success', () => {
    setup();
    expect(store.status()).toBe('success');
    expect(store.totalCount()).toBe(30);
  });

  it('exposes the loading state while the request is pending', () => {
    api.getPosts.mockReturnValue(NEVER);
    store.load();
    expect(store.status()).toBe('loading');
  });

  it('reaches error state and can retry', () => {
    api.getPosts.mockReturnValue(throwError(() => new Error('fail')));
    store.load();
    expect(store.status()).toBe('error');

    setup(makePosts(2));
    expect(store.status()).toBe('success');
    expect(store.totalCount()).toBe(2);
  });

  it('flags the empty state', () => {
    setup([]);
    expect(store.isEmpty()).toBe(true);
    expect(store.noResults()).toBe(false);
  });

  it('paginates client-side', () => {
    setup();
    expect(store.totalPages()).toBe(3);
    expect(store.pagePosts().length).toBe(PAGE_SIZE);
    store.goToPage(3);
    expect(store.pagePosts().length).toBe(30 - 2 * PAGE_SIZE);
  });

  it('clamps page navigation', () => {
    setup();
    store.goToPage(99);
    expect(store.page()).toBe(3);
    store.goToPage(-5);
    expect(store.page()).toBe(1);
  });

  it('filters case-insensitively on title or body and resets the page', () => {
    setup();
    store.goToPage(2);
    store.setQuery('TITLE 005');
    expect(store.page()).toBe(1);
    expect(store.totalCount()).toBe(1);
    store.setQuery('body number 7');
    expect(store.visiblePosts().map((p) => p.id)).toEqual([7]);
  });

  it('flags no results for an unmatched query', () => {
    setup();
    store.setQuery('zzz');
    expect(store.noResults()).toBe(true);
    expect(store.isEmpty()).toBe(false);
  });

  it('sorts by newest (id desc) and by title A-Z', () => {
    setup(makePosts(5));
    expect(store.visiblePosts()[0].id).toBe(5);
    store.setSort('title');
    expect(store.sort()).toBe('title');
    expect(store.visiblePosts()[0].title).toBe('Title 001');
  });

  describe('createPost', () => {
    const dto = { title: 'New', body: 'New body text', userId: 2 };

    it('prepends the created post with a locally unique id and notifies', () => {
      setup(makePosts(3));
      api.createPost.mockReturnValue(of({ ...dto, id: 101 }));
      store.setQuery('zzz');

      let emitted = false;
      store.createPost(dto).subscribe(() => (emitted = true));

      expect(emitted).toBe(true);
      expect(store.submitting()).toBe(false);
      expect(store.query()).toBe('');
      expect(store.visiblePosts()[0]).toEqual({ ...dto, id: 4 });
      expect(store.totalCount()).toBe(4);
      expect(toast.toasts()[0].kind).toBe('success');
    });

    it('keeps state and shows an error toast on failure', () => {
      setup(makePosts(3));
      api.createPost.mockReturnValue(throwError(() => new Error('fail')));

      let failed = false;
      store.createPost(dto).subscribe({ error: () => (failed = true) });

      expect(failed).toBe(true);
      expect(store.submitting()).toBe(false);
      expect(store.totalCount()).toBe(3);
      expect(toast.toasts()[0].kind).toBe('error');
    });
  });
});
