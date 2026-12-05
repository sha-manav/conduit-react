import { useQuery } from '@tanstack/react-query';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { api, ApiError } from '../../shared/api/client';
import { qk } from '../../shared/api/queryKeys';
import { useAuth } from '../../shared/auth';
import { ArticleList, ListErrors, Pagination } from '../../shared/ui';

const PAGE_SIZE = 10;

function errorsOf(error: unknown): Record<string, string[]> | null {
  if (!error) return null;
  if (error instanceof ApiError) return error.errors;
  return { network: ['Unable to connect to the server'] };
}

export function HomePage() {
  const { tag } = useParams<{ tag?: string }>();
  const [searchParams] = useSearchParams();
  const { status } = useAuth();

  const following = !tag && searchParams.get('feed') === 'following';
  const rawPage = Number.parseInt(searchParams.get('page') ?? '1', 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const params = { limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE };
  const feedAllowed = following && status === 'authenticated';

  const articlesQuery = useQuery({
    queryKey: following ? qk.feed(params) : qk.articles({ ...params, tag }),
    queryFn: () => (following ? api.feedArticles(params) : api.listArticles({ ...params, tag })),
    enabled: !following || feedAllowed,
    retry: false,
  });
  const tagsQuery = useQuery({ queryKey: qk.tags, queryFn: () => api.getTags(), retry: false });

  if (following && status === 'loading') return null;
  if (following && status !== 'authenticated') return <Navigate to="/login" replace />;

  const base = tag ? `/tag/${encodeURIComponent(tag)}` : '/';
  const hrefFor = (p: number) => {
    const q = new URLSearchParams();
    if (following) q.set('feed', 'following');
    if (p > 1) q.set('page', String(p));
    const qs = q.toString();
    return qs ? `${base}?${qs}` : base;
  };

  const data = articlesQuery.data;
  const tags = tagsQuery.data;
  const articlesError = errorsOf(articlesQuery.error);
  const tagsError = errorsOf(tagsQuery.error);

  return (
    <div className="home-page">
      <div className="banner">
        <div className="container">
          <h1 className="logo-font">conduit</h1>
          <p>A place to share your knowledge.</p>
        </div>
      </div>
      <div className="container page">
        <div className="row">
          <div className="col-md-9">
            <div className="feed-toggle">
              <ul className="nav nav-pills outline-active">
                {status === 'authenticated' && (
                  <li className="nav-item">
                    <Link className={`nav-link${following ? ' active' : ''}`} to="/?feed=following">
                      Your Feed
                    </Link>
                  </li>
                )}
                <li className="nav-item">
                  <Link className={`nav-link${!following && !tag ? ' active' : ''}`} to="/">
                    Global Feed
                  </Link>
                </li>
                {tag && (
                  <li className="nav-item">
                    <Link className="nav-link active" to={base}>
                      <i className="ion-pound"></i> {tag}
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            <ListErrors errors={articlesError} />
            {!articlesError &&
              (following && data && data.articles.length === 0 ? (
                <div className="empty-feed-message">
                  Your feed is empty. Follow some authors or browse the{' '}
                  <Link to="/">Global Feed</Link>.
                </div>
              ) : (
                <ArticleList articles={data?.articles} loading={articlesQuery.isLoading} />
              ))}
            {data && (
              <Pagination
                total={data.articlesCount}
                pageSize={PAGE_SIZE}
                current={page}
                hrefFor={hrefFor}
              />
            )}
          </div>

          <div className="col-md-3">
            <div className="sidebar">
              <p>Popular Tags</p>
              {tagsQuery.isLoading && <div>Loading tags...</div>}
              <ListErrors errors={tagsError} />
              {tags && tags.length > 0 && (
                <div className="tag-list">
                  {tags.map((t) => (
                    <Link
                      key={t}
                      to={`/tag/${encodeURIComponent(t)}`}
                      className="tag-default tag-pill"
                    >
                      {t}
                    </Link>
                  ))}
                </div>
              )}
              {tags && tags.length === 0 && (
                <div className="post-preview">No tags are here... yet.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
