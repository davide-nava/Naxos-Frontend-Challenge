import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    service = TestBed.inject(ToastService);
  });

  afterEach(() => vi.useRealTimers());

  it('shows and auto-dismisses a toast', () => {
    service.show('success', 'ok', 1000);
    expect(service.toasts().length).toBe(1);
    vi.advanceTimersByTime(1000);
    expect(service.toasts().length).toBe(0);
  });

  it('keeps a toast with duration 0 until dismissed manually', () => {
    service.show('error', 'sticky', 0);
    vi.advanceTimersByTime(60_000);
    expect(service.toasts().length).toBe(1);
    service.dismiss(service.toasts()[0].id);
    expect(service.toasts().length).toBe(0);
  });
});
