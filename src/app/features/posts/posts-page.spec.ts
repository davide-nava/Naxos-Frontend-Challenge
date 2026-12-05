import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { Post } from '../../core/models/post.model';
import { PostsApiService } from '../../core/services/posts-api.service';
import { PostsPage, SEARCH_DEBOUNCE_MS } from './posts-page';
import { PostsStore } from './posts.store';

const POSTS: Post[] = [
  { id: 1, userId: 1, title: 'alpha', body: 'first' },
  { id: 2, userId: 1, title: 'beta', body: 'second' },
];

describe('PostsPage', () => {
  let api: { getPosts: ReturnType<typeof vi.fn>; createPost: ReturnType<typeof vi.fn> };

  function create() {
    TestBed.configureTestingModule({
      imports: [PostsPage],
      providers: [{ provide: PostsApiService, useValue: api }],
    });
    const fixture = TestBed.createComponent(PostsPage);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    api = { getPosts: vi.fn().mockReturnValue(of(POSTS)), createPost: vi.fn() };
  });

  afterEach(() => vi.useRealTimers());

  it('renders a card per post on success', async () => {
    const fixture = create();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('app-post-card').length).toBe(2);
  });

  it('shows an error with a retry button that reloads', async () => {
    api.getPosts.mockReturnValueOnce(throwError(() => new Error('fail')));
    const fixture = create();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Riprova');

    const retry = el.querySelector<HTMLButtonElement>('[role="alert"] button');
    retry?.click();
    await fixture.whenStable();
    expect(el.querySelectorAll('app-post-card').length).toBe(2);
  });

  it('shows the empty state', async () => {
    api.getPosts.mockReturnValue(of([]));
    const fixture = create();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Non ci sono ancora post');
  });

  it('changes sort order via the selector', async () => {
    const fixture = create();
    await fixture.whenStable();
    const select = (fixture.nativeElement as HTMLElement).querySelector<HTMLSelectElement>('#sort');
    if (!select) {
      throw new Error('sort select not found');
    }
    select.value = 'title';
    select.dispatchEvent(new Event('change'));
    expect(TestBed.inject(PostsStore).sort()).toBe('title');
  });

  it('shows the no-results message', async () => {
    const fixture = create();
    await fixture.whenStable();
    TestBed.inject(PostsStore).setQuery('zzz');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Nessun risultato');
  });

  it('opens the create dialog', async () => {
    const fixture = create();
    await fixture.whenStable();
    const open = vi.spyOn(fixture.componentInstance['dialog'](), 'open').mockImplementation(() => undefined);
    const button = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Nuovo post'),
    );
    button?.click();
    expect(open).toHaveBeenCalled();
  });

  it('debounces search input before updating the store', () => {
    vi.useFakeTimers();
    const fixture = create();
    const store = TestBed.inject(PostsStore);

    fixture.componentInstance.search.setValue('alp');
    vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS - 1);
    expect(store.query()).toBe('');
    vi.advanceTimersByTime(1);
    expect(store.query()).toBe('alp');
  });
});
