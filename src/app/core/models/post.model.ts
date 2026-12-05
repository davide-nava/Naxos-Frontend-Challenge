/** A post as returned by the JSONPlaceholder API. */
export interface Post {
  readonly id: number;
  readonly userId: number;
  readonly title: string;
  readonly body: string;
}

/** Payload required to create a new post. */
export interface CreatePostDto {
  readonly title: string;
  readonly body: string;
  readonly userId: number;
}

/** Available sort options for the post list. */
export type PostSort = 'newest' | 'title';

/** Lifecycle of the remote post collection. */
export type LoadStatus = 'idle' | 'loading' | 'success' | 'error';
