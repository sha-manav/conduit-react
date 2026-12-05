import { useQuery } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../../shared/api/client';
import { qk } from '../../shared/api/queryKeys';
import { useAuth } from '../../shared/auth';
import { ArticleList, Avatar, FollowButton, ListErrors, Pagination } from '../../shared/ui';

const PAGE_SIZE = 5;

export function ProfilePage({ favorites }: { favorites: boolean }) {
  const { username = '' } = useParams();
  const [searchParams] = useSearchParams();
  const { user, status } = useAuth();
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const profileQuery = useQuery({
    queryKey: qk.profile(username),
    queryFn: () => api.getProfile(username),
  });
  const profile = profileQuery.data;
  const isOwn = !!user && user.username === username;

  const params = {
    ...(favorites ? { favorited: username } : { author: username }),
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  };
  const articlesQuery = useQuery({
    queryKey: qk.articles(params),
    queryFn: () => api.listArticles(params),
  });

  const base = `/profile/${encodeURIComponent(username)}`;
  const basePath = favorites ? `${base}/favorites` : base;

  // Wait for auth to settle: FollowButton redirects guests to /register, so it must not be clickable while auth is loading.
  if (!profile || status === 'loading') {
    // Until the profile has loaded (or when it failed) render only .profile-page, never .user-info,
    // so a `.profile-page, .user-info` locator always resolves to exactly one element.
    return (
      <div className="profile-page">
        <div className="container">
          {profileQuery.error && !profile ? (
            <ListErrors
              errors={(profileQuery.error as { errors?: Record<string, string[]> }).errors}
            />
          ) : (
            <div className="loading-profile">Loading profile...</div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="user-info">
        <div className="container">
          <div className="row">
            <div className="col-xs-12 col-md-10 offset-md-1">
              <Avatar src={profile.image} className="user-img" alt={profile.username} />
              <h4>{profile.username}</h4>
              <p>{profile.bio ?? ''}</p>
              {isOwn ? (
                <Link to="/settings" className="btn btn-sm btn-outline-secondary action-btn">
                  <i className="ion-gear-a"></i> Edit Profile Settings
                </Link>
              ) : (
                <FollowButton profile={profile} />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="row">
          <div className="col-xs-12 col-md-10 offset-md-1">
            <div className="articles-toggle">
              <ul className="nav nav-pills outline-active">
                <li className="nav-item">
                  <Link className={`nav-link${favorites ? '' : ' active'}`} to={base}>
                    My Articles
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className={`nav-link${favorites ? ' active' : ''}`}
                    to={`${base}/favorites`}
                  >
                    Favorited
                  </Link>
                </li>
              </ul>
            </div>
            <ArticleList
              articles={articlesQuery.data?.articles}
              loading={articlesQuery.isLoading}
            />
            <ListErrors
              errors={
                articlesQuery.error
                  ? (articlesQuery.error as { errors?: Record<string, string[]> }).errors
                  : null
              }
            />
            <Pagination
              total={articlesQuery.data?.articlesCount ?? 0}
              pageSize={PAGE_SIZE}
              current={page}
              hrefFor={(p) => `${basePath}?page=${p}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
