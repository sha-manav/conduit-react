import type { FeedParams, ListParams } from './types';

export const qk = {
  articles: (params: ListParams) => ['articles', params] as const,
  feed: (params: FeedParams) => ['feed', params] as const,
  article: (slug: string) => ['article', slug] as const,
  comments: (slug: string) => ['comments', slug] as const,
  profile: (username: string) => ['profile', username] as const,
  tags: ['tags'] as const,
  user: ['user'] as const,
};
