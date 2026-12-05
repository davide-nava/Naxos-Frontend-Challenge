import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CreatePostDto, Post } from '../models/post.model';

/** Base URL of the JSONPlaceholder posts endpoint. */
export const POSTS_URL = 'https://jsonplaceholder.typicode.com/posts';

/** Data-access layer: the only place that knows about the HTTP endpoint. */
@Injectable({ providedIn: 'root' })
export class PostsApiService {
  private readonly http = inject(HttpClient);

  /** Fetches all posts. */
  getPosts(): Observable<Post[]> {
    return this.http.get<Post[]>(POSTS_URL);
  }

  /** Sends a new post to the API (JSONPlaceholder echoes it back without persisting). */
  createPost(dto: CreatePostDto): Observable<Post> {
    return this.http.post<Post>(POSTS_URL, dto);
  }
}
