import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Article } from '../api/types';
import { Avatar } from './Avatar';

export function ArticleMeta({ article, children }: { article: Article; children?: ReactNode }) {
  const profileUrl = `/profile/${encodeURIComponent(article.author.username)}`;
  return (
    <div className="article-meta">
      <Link to={profileUrl}>
        <Avatar src={article.author.image} alt={article.author.username} />
      </Link>
      <div className="info">
        <Link to={profileUrl} className="author">
          {article.author.username}
        </Link>
        <span className="date">
          {new Date(article.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </span>
      </div>
      {children}
    </div>
  );
}
