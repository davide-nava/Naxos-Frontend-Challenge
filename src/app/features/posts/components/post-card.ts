import { Component, input } from '@angular/core';
import { Post } from '../../../core/models/post.model';

/** Presentational card showing a single post. */
@Component({
  selector: 'app-post-card',
  template: `
    <article
      class="flex h-full flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
    >
      <div class="flex items-center gap-2 text-xs font-medium">
        <span class="rounded-full bg-indigo-50 px-2.5 py-1 text-indigo-700">
          Utente {{ post().userId }}
        </span>
        <span class="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">#{{ post().id }}</span>
      </div>
      <h3 class="text-lg leading-snug font-semibold text-slate-900 first-letter:uppercase">
        {{ post().title }}
      </h3>
      <p class="line-clamp-3 text-sm text-slate-700 first-letter:uppercase">{{ post().body }}</p>
    </article>
  `,
})
export class PostCard {
  /** The post to display. */
  readonly post = input.required<Post>();
}
