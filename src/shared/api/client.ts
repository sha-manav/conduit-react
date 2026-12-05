import type {
  Article,
  ArticlesResponse,
  Comment,
  FeedParams,
  ListParams,
  NewArticle,
  Profile,
  UpdateUser,
  User,
} from './types';

const API_URL = import.meta.env.VITE_API_URL ?? 'https://api.realworld.show/api';
export const TOKEN_KEY = 'jwtToken';
const NETWORK_MESSAGE = 'Unable to connect to the server';

export class ApiError extends Error {
  status: number | null;
  errors: Record<string, string[]>;

  constructor(status: number | null, errors: Record<string, string[]>) {
    super(Object.values(errors).flat()[0] ?? 'Request failed');
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

function networkError(status: number | null = null): ApiError {
  return new ApiError(status, { network: [NETWORK_MESSAGE] });
}

function normalizeErrors(value: unknown): Record<string, string[]> | null {
  if (typeof value !== 'object' || value === null) return null;
  const out: Record<string, string[]> = {};
  for (const [key, v] of Object.entries(value)) {
    out[key] = Array.isArray(v) ? v.map(String) : [String(v)];
  }
  return out;
}

async function request<T>(
  method: string,
  path: string,
  options: { body?: unknown; query?: Record<string, string | number | undefined> } = {},
): Promise<T> {
  const url = new URL(API_URL + path);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value));
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) headers.Authorization = `Token ${token}`;

  let res: Response;
  let text: string;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
    text = await res.text();
  } catch {
    throw networkError();
  }

  let data: unknown = undefined;
  if (text.trim() !== '') {
    try {
      data = JSON.parse(text);
    } catch {
      throw networkError(res.ok ? null : res.status);
    }
  }

  if (!res.ok) {
    const errors = normalizeErrors((data as { errors?: unknown } | undefined)?.errors) ?? {
      server: [`Request failed with status ${res.status}`],
    };
    throw new ApiError(res.status, errors);
  }
  return data as T;
}

const feedQuery = (p: FeedParams) => ({ limit: p.limit, offset: p.offset });

export const api = {
  login: (email: string, password: string) =>
    request<{ user: User }>('POST', '/users/login', { body: { user: { email, password } } }).then(
      (r) => r.user,
    ),
  register: (username: string, email: string, password: string) =>
    request<{ user: User }>('POST', '/users', {
      body: { user: { username, email, password } },
    }).then((r) => r.user),
  getCurrentUser: () => request<{ user: User }>('GET', '/user').then((r) => r.user),
  updateUser: (data: UpdateUser) =>
    request<{ user: User }>('PUT', '/user', { body: { user: data } }).then((r) => r.user),

  listArticles: (params: ListParams = {}) =>
    request<ArticlesResponse>('GET', '/articles', {
      query: {
        tag: params.tag,
        author: params.author,
        favorited: params.favorited,
        ...feedQuery(params),
      },
    }),
  feedArticles: (params: FeedParams = {}) =>
    request<ArticlesResponse>('GET', '/articles/feed', { query: feedQuery(params) }),
  getArticle: (slug: string) =>
    request<{ article: Article }>('GET', `/articles/${encodeURIComponent(slug)}`).then(
      (r) => r.article,
    ),
  createArticle: (data: NewArticle) =>
    request<{ article: Article }>('POST', '/articles', { body: { article: data } }).then(
      (r) => r.article,
    ),
  updateArticle: (slug: string, data: Partial<NewArticle>) =>
    request<{ article: Article }>('PUT', `/articles/${encodeURIComponent(slug)}`, {
      body: { article: data },
    }).then((r) => r.article),
  deleteArticle: (slug: string) => request<void>('DELETE', `/articles/${encodeURIComponent(slug)}`),
  favorite: (slug: string) =>
    request<{ article: Article }>('POST', `/articles/${encodeURIComponent(slug)}/favorite`).then(
      (r) => r.article,
    ),
  unfavorite: (slug: string) =>
    request<{ article: Article }>('DELETE', `/articles/${encodeURIComponent(slug)}/favorite`).then(
      (r) => r.article,
    ),

  listComments: (slug: string) =>
    request<{ comments: Comment[] }>('GET', `/articles/${encodeURIComponent(slug)}/comments`).then(
      (r) => r.comments,
    ),
  addComment: (slug: string, body: string) =>
    request<{ comment: Comment }>('POST', `/articles/${encodeURIComponent(slug)}/comments`, {
      body: { comment: { body } },
    }).then((r) => r.comment),
  deleteComment: (slug: string, id: number) =>
    request<void>('DELETE', `/articles/${encodeURIComponent(slug)}/comments/${id}`),

  getProfile: (username: string) =>
    request<{ profile: Profile }>('GET', `/profiles/${encodeURIComponent(username)}`).then(
      (r) => r.profile,
    ),
  follow: (username: string) =>
    request<{ profile: Profile }>('POST', `/profiles/${encodeURIComponent(username)}/follow`).then(
      (r) => r.profile,
    ),
  unfollow: (username: string) =>
    request<{ profile: Profile }>(
      'DELETE',
      `/profiles/${encodeURIComponent(username)}/follow`,
    ).then((r) => r.profile),

  getTags: () => request<{ tags: string[] }>('GET', '/tags').then((r) => r.tags),
};
