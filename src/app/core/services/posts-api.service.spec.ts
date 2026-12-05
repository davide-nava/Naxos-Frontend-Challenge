import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CreatePostDto, Post } from '../models/post.model';
import { POSTS_URL, PostsApiService } from './posts-api.service';

describe('PostsApiService', () => {
  let service: PostsApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(PostsApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('fetches posts with GET', () => {
    const posts: Post[] = [{ id: 1, userId: 1, title: 't', body: 'b' }];
    let result: Post[] | undefined;
    service.getPosts().subscribe((p) => (result = p));

    const req = http.expectOne(POSTS_URL);
    expect(req.request.method).toBe('GET');
    req.flush(posts);
    expect(result).toEqual(posts);
  });

  it('creates a post with POST and the given payload', () => {
    const dto: CreatePostDto = { title: 'Title', body: 'Body body body', userId: 3 };
    let result: Post | undefined;
    service.createPost(dto).subscribe((p) => (result = p));

    const req = http.expectOne(POSTS_URL);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dto);
    req.flush({ ...dto, id: 101 });
    expect(result?.id).toBe(101);
  });

  it('propagates HTTP errors', () => {
    let failed = false;
    service.getPosts().subscribe({ error: () => (failed = true) });
    http.expectOne(POSTS_URL).flush('boom', { status: 500, statusText: 'Server Error' });
    expect(failed).toBe(true);
  });
});
