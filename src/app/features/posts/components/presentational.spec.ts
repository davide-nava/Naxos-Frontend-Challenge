import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ToastService } from '../../../core/services/toast.service';
import { ToastContainer } from '../../../shared/toast-container';
import { Pagination } from './pagination';
import { PostCard } from './post-card';
import { PostSkeleton } from './post-skeleton';

describe('presentational components', () => {
  it('PostCard shows title, body, user and id badges', async () => {
    const fixture = TestBed.createComponent(PostCard);
    fixture.componentRef.setInput('post', { id: 7, userId: 2, title: 'My title', body: 'My body' });
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('My title');
    expect(text).toContain('My body');
    expect(text).toContain('Utente 2');
    expect(text).toContain('#7');
  });

  it('PostSkeleton renders the requested number of placeholders', async () => {
    const fixture = TestBed.createComponent(PostSkeleton);
    fixture.componentRef.setInput('count', 5);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('li').length).toBe(5);
  });

  it('PostSkeleton defaults to 12 placeholders', async () => {
    const fixture = TestBed.createComponent(PostSkeleton);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('li').length).toBe(12);
  });

  describe('Pagination', () => {
    function create(page: number, totalPages: number) {
      const fixture = TestBed.createComponent(Pagination);
      fixture.componentRef.setInput('page', page);
      fixture.componentRef.setInput('totalPages', totalPages);
      fixture.detectChanges();
      const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
      return { fixture, prev: buttons[0], next: buttons[1] };
    }

    it('disables previous on the first page and emits the next page', () => {
      const { fixture, prev, next } = create(1, 3);
      const spy = vi.fn();
      fixture.componentInstance.pageChange.subscribe(spy);
      expect(prev.disabled).toBe(true);
      next.click();
      expect(spy).toHaveBeenCalledWith(2);
    });

    it('disables next on the last page and emits the previous page', () => {
      const { fixture, prev, next } = create(3, 3);
      const spy = vi.fn();
      fixture.componentInstance.pageChange.subscribe(spy);
      expect(next.disabled).toBe(true);
      prev.click();
      expect(spy).toHaveBeenCalledWith(2);
    });
  });

  it('ToastContainer renders toasts and dismisses them on click', async () => {
    const fixture = TestBed.createComponent(ToastContainer);
    TestBed.inject(ToastService).show('success', 'Fatto', 0);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Fatto');
    el.querySelector<HTMLButtonElement>('button')?.click();
    await fixture.whenStable();
    expect(el.textContent).not.toContain('Fatto');
  });
});
