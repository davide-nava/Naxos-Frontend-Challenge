import { Component, ElementRef, inject, output, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CreatePostDto } from '../../../core/models/post.model';
import { trimmedMinLength } from '../../../core/validators/trimmed.validator';
import { PostsStore } from '../posts.store';

/** Minimum trimmed title length. */
export const TITLE_MIN_LENGTH = 3;
/** Minimum trimmed body length. */
export const BODY_MIN_LENGTH = 10;

/** Typed shape of the create-post form. */
export interface PostFormModel {
  title: FormControl<string>;
  body: FormControl<string>;
  userId: FormControl<number>;
}

/** Modal dialog (native `<dialog>`: focus trap and Esc handling for free) with the create-post form. */
@Component({
  selector: 'app-post-form-dialog',
  imports: [ReactiveFormsModule],
  template: `
    <dialog
      #dialog
      class="m-auto w-full max-w-lg rounded-xl p-0 shadow-2xl backdrop:bg-slate-900/50"
      aria-labelledby="post-form-title"
      (close)="reset()"
    >
      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4 p-6" novalidate>
        <h2 id="post-form-title" class="text-xl font-semibold text-slate-900">Nuovo post</h2>

        <div>
          <label for="post-title" class="mb-1 block text-sm font-medium text-slate-800">Titolo</label>
          <input
            id="post-title"
            type="text"
            formControlName="title"
            class="w-full rounded-lg border border-slate-300 px-3 py-2 focus-visible:outline-2 focus-visible:outline-indigo-600"
            [attr.aria-invalid]="showError('title') ? 'true' : null"
            [attr.aria-describedby]="showError('title') ? 'post-title-error' : null"
          />
          @if (showError('title')) {
            <p id="post-title-error" class="mt-1 text-sm text-red-700" role="alert">
              {{ errorMessage('title', 'Il titolo', titleMin) }}
            </p>
          }
        </div>

        <div>
          <label for="post-body" class="mb-1 block text-sm font-medium text-slate-800">Contenuto</label>
          <textarea
            id="post-body"
            rows="5"
            formControlName="body"
            class="w-full rounded-lg border border-slate-300 px-3 py-2 focus-visible:outline-2 focus-visible:outline-indigo-600"
            [attr.aria-invalid]="showError('body') ? 'true' : null"
            [attr.aria-describedby]="showError('body') ? 'post-body-error' : null"
          ></textarea>
          @if (showError('body')) {
            <p id="post-body-error" class="mt-1 text-sm text-red-700" role="alert">
              {{ errorMessage('body', 'Il contenuto', bodyMin) }}
            </p>
          }
        </div>

        <div>
          <label for="post-user" class="mb-1 block text-sm font-medium text-slate-800">Utente</label>
          <select
            id="post-user"
            formControlName="userId"
            class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            @for (id of userIds; track id) {
              <option [ngValue]="id">Utente {{ id }}</option>
            }
          </select>
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button
            type="button"
            class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            (click)="close()"
          >
            Annulla
          </button>
          <button
            type="submit"
            class="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
            [disabled]="store.submitting()"
          >
            {{ store.submitting() ? 'Invio in corso…' : 'Pubblica' }}
          </button>
        </div>
      </form>
    </dialog>
  `,
})
export class PostFormDialog {
  protected readonly store = inject(PostsStore);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  /** Emits after a post has been created successfully. */
  readonly created = output();

  protected readonly titleMin = TITLE_MIN_LENGTH;
  protected readonly bodyMin = BODY_MIN_LENGTH;
  protected readonly userIds = Array.from({ length: 10 }, (_, i) => i + 1);

  /** Typed reactive form. */
  readonly form = new FormGroup<PostFormModel>({
    title: new FormControl('', {
      nonNullable: true,
      validators: [trimmedMinLength(TITLE_MIN_LENGTH)],
    }),
    body: new FormControl('', {
      nonNullable: true,
      validators: [trimmedMinLength(BODY_MIN_LENGTH)],
    }),
    userId: new FormControl(1, { nonNullable: true }),
  });

  /** Opens the dialog. */
  open(): void {
    this.dialog().nativeElement.showModal();
  }

  /** Closes the dialog. */
  close(): void {
    this.dialog().nativeElement.close();
  }

  /** Resets the form to its pristine state. */
  reset(): void {
    this.form.reset({ title: '', body: '', userId: 1 });
  }

  /** Whether an error for the control should be displayed. */
  protected showError(name: 'title' | 'body'): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }

  /** Italian error message for a control. */
  protected errorMessage(name: 'title' | 'body', label: string, min: number): string {
    return this.form.controls[name].hasError('required')
      ? `${label} è obbligatorio.`
      : `${label} deve contenere almeno ${min} caratteri.`;
  }

  /** Validates and submits the form. */
  submit(): void {
    if (this.store.submitting()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { title, body, userId } = this.form.getRawValue();
    const dto: CreatePostDto = { title: title.trim(), body: body.trim(), userId };
    this.store.createPost(dto).subscribe({
      next: () => {
        this.close();
        this.created.emit();
      },
      error: () => undefined, // the store already notified the user; keep the dialog open to retry
    });
  }
}
