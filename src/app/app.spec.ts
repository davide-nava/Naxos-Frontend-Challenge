import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { PostsApiService } from './core/services/posts-api.service';
import { App } from './app';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        { provide: PostsApiService, useValue: { getPosts: vi.fn().mockReturnValue(of([])), createPost: vi.fn() } },
      ],
    });
  });

  it('renders the title and the posts page', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('Naxos Posts');
    expect(el.querySelector('app-posts-page')).not.toBeNull();
  });
});
