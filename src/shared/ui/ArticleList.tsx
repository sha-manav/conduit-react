import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { qk } from '../api/queryKeys';
import type { Article, FeedParams, ListParams } from '../api/types';
import { ArticleMeta } from './ArticleMeta';
import { FavoriteButton } from './FavoriteButton';
import { ListErrors } from './ListErrors';
import { TagList } from './TagList';

export function ArticlePreview({ article }: { article: Article }) {
  return (
    <div className="article-preview">
      <ArticleMeta article={article}>
        <FavoriteButton article={article} variant="compact" />
      </ArticleMeta>
      <Link to={`/article/${encodeURIComponent(article.slug)}`} className="preview-link">
        <h1>{article.title}</h1>
        <p>{article.description}</p>
        <span>Read more...</span>
        <TagList tags={article.tagList} outline />
      </Link>
    </div>
  );
}

interface ArticleListProps {
  /** Render these articles... */
  articles?: Article[];
  loading?: boolean;
  /** ...or fetch them: the global list (or the feed, when `feed` is set) for these params. */
  params?: ListParams;
  feed?: boolean;
}

export function ArticleList({ articles, loading, params, feed }: ArticleListProps) {
  const query = useQuery({
    queryKey: feed ? qk.feed((params ?? {}) as FeedParams) : qk.articles(params ?? {}),
    queryFn: () => (feed ? api.feedArticles(params) : api.listArticles(params)),
    enabled: articles === undefined && params !== undefined,
  });

  const list = articles ?? query.data?.articles;
  const isLoading = articles === undefined ? query.isLoading : loading;

  if (isLoading) return <div className="loading-articles">Loading articles...</div>;
  return (
    <>
      <ListErrors
        errors={query.error ? (query.error as { errors?: Record<string, string[]> }).errors : null}
      />
      {list?.map((a) => (
        <ArticlePreview key={a.slug} article={a} />
      ))}
      {list && list.length === 0 && (
        <div className="empty-feed-message">No articles are here... yet.</div>
      )}
    </>
  );
}
