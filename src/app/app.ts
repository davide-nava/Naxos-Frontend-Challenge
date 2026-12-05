import { Component } from '@angular/core';
import { PostsPage } from './features/posts/posts-page';
import { ToastContainer } from './shared/toast-container';

/** Application shell. */
@Component({
  selector: 'app-root',
  imports: [PostsPage, ToastContainer],
  template: `
    <header class="border-b border-slate-200 bg-white">
      <div class="mx-auto max-w-6xl px-4 py-5">
        <h1 class="text-2xl font-bold text-slate-900">Naxos Posts</h1>
        <p class="text-sm text-slate-700">Esplora, cerca e crea post.</p>
      </div>
    </header>
    <main class="mx-auto max-w-6xl px-4 py-8">
      <app-posts-page />
    </main>
    <app-toast-container />
  `,
})
export class App {}
