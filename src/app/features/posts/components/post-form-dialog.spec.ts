import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { PostsApiService } from '../../../core/services/posts-api.service';
import { PostFormDialog } from './post-form-dialog';

describe('PostFormDialog', () => {
  let api: { getPosts: ReturnType<typeof vi.fn>; createPost: ReturnType<typeof vi.fn> };
  let component: PostFormDialog;
  let closeSpy: ReturnType<typeof vi.fn>;
  let root: HTMLElement;

  beforeEach(async () => {
    api = { getPosts: vi.fn().mockReturnValue(of([])), createPost: vi.fn() };
    TestBed.configureTestingModule({
      imports: [PostFormDialog],
      providers: [{ provide: PostsApiService, useValue: api }],
    });
    const fixture = TestBed.createComponent(PostFormDialog);
    component = fixture.componentInstance;
    root = fixture.nativeElement as HTMLElement;
    // jsdom does not implement HTMLDialogElement.close()
    closeSpy = vi.fn();
    (root.querySelector('dialog') as HTMLDialogElement).close = closeSpy as unknown as () => void;
    await fixture.whenStable();
  });

  it('is invalid when empty', () => {
    expect(component.form.invalid).toBe(true);
  });

  it('validates title and body minimum lengths with trimming', () => {
    component.form.patchValue({ title: '  ab ', body: '  short  ' });
    expect(component.form.controls.title.hasError('minlength')).toBe(true);
    expect(component.form.controls.body.hasError('minlength')).toBe(true);
    component.form.patchValue({ title: ' abc ', body: ' ten chars! ' });
    expect(component.form.valid).toBe(true);
  });

  it('does not submit an invalid form and marks fields as touched', () => {
    component.submit();
    expect(api.createPost).not.toHaveBeenCalled();
    expect(component.form.controls.title.touched).toBe(true);
  });

  it('submits trimmed values, closes and emits created', () => {
    api.createPost.mockReturnValue(of({ id: 101, userId: 2, title: 'Hello', body: 'Body text here' }));
    const created = vi.fn();
    component.created.subscribe(created);
    component.form.setValue({ title: '  Hello ', body: ' Body text here  ', userId: 2 });

    component.submit();

    expect(api.createPost).toHaveBeenCalledWith({ title: 'Hello', body: 'Body text here', userId: 2 });
    expect(closeSpy).toHaveBeenCalled();
    expect(created).toHaveBeenCalled();
  });

  it('keeps the dialog open when the request fails', () => {
    api.createPost.mockReturnValue(throwError(() => new Error('fail')));
    component.form.setValue({ title: 'Hello', body: 'Body text here', userId: 1 });

    component.submit();

    expect(closeSpy).not.toHaveBeenCalled();
    expect(component.form.controls.title.value).toBe('Hello');
  });

  it('resets the form', () => {
    component.form.setValue({ title: 'Hello', body: 'Body text here', userId: 5 });
    component.reset();
    expect(component.form.getRawValue()).toEqual({ title: '', body: '', userId: 1 });
  });
});
