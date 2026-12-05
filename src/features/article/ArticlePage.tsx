import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, api } from '../../shared/api/client';
import { qk } from '../../shared/api/queryKeys';
import type { Article, Comment } from '../../shared/api/types';
import { useAuth } from '../../shared/auth';
import {
  ArticleMeta,
  Avatar,
  FavoriteButton,
  FollowButton,
  ListErrors,
  TagList,
} from '../../shared/ui';
import { Markdown } from '../../shared/markdown';

function errorsOf(err: unknown): Record<string, string[]> {
  return err instanceof ApiError ? err.errors : { network: ['Unable to connect to the server'] };
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function ArticleActions({ article }: { article: Article }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isAuthor = !!user && user.username === article.author.username;

  const remove = useMutation({
    mutationFn: () => api.deleteArticle(article.slug),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: qk.article(article.slug) });
      void queryClient.invalidateQueries({ queryKey: ['articles'] });
      void queryClient.invalidateQueries({ queryKey: ['feed'] });
      navigate('/');
    },
  });

  return (
    <ArticleMeta article={article}>
      {isAuthor ? (
        <>
          <Link
            className="btn btn-outline-secondary btn-sm"
            to={`/editor/${encodeURIComponent(article.slug)}`}
          >
            <i className="ion-edit"></i> Edit Article
          </Link>
          &nbsp;
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            disabled={remove.isPending}
            onClick={() => remove.mutate()}
          >
            <i className="ion-trash-a"></i> Delete Article
          </button>
          {remove.error && <ListErrors errors={errorsOf(remove.error)} />}
        </>
      ) : (
        <>
          <FollowButton profile={article.author} />
          &nbsp;
          <FavoriteButton article={article} variant="full" />
        </>
      )}
    </ArticleMeta>
  );
}

function CommentCard({ comment, slug }: { comment: Comment; slug: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const profileUrl = `/profile/${encodeURIComponent(comment.author.username)}`;
  const remove = useMutation({
    mutationFn: () => api.deleteComment(slug, comment.id),
    onSuccess: () =>
      queryClient.setQueryData<Comment[]>(qk.comments(slug), (old) =>
        (old ?? []).filter((c) => c.id !== comment.id),
      ),
  });

  return (
    <>
      {remove.error && <ListErrors errors={errorsOf(remove.error)} />}
      <div className="card">
        <div className="card-block">
          <p className="card-text">{comment.body}</p>
        </div>
        <div className="card-footer">
          <Link to={profileUrl} className="comment-author">
            <Avatar src={comment.author.image} className="comment-author-img" />
          </Link>
          &nbsp;
          <Link to={profileUrl} className="comment-author">
            {comment.author.username}
          </Link>
          <span className="date-posted">{formatDate(comment.createdAt)}</span>
          {user?.username === comment.author.username && (
            <span className="mod-options">
              <i
                className="ion-trash-a"
                style={{
                  display: 'inline-block',
                  minWidth: '1em',
                  minHeight: '1em',
                  cursor: 'pointer',
                }}
                onClick={() => remove.mutate()}
              ></i>
            </span>
          )}
        </div>
      </div>
    </>
  );
}

function Comments({ slug }: { slug: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [body, setBody] = useState('');
  const comments = useQuery({ queryKey: qk.comments(slug), queryFn: () => api.listComments(slug) });
  const add = useMutation({
    mutationFn: () => api.addComment(slug, body),
    onSuccess: (comment) => {
      queryClient.setQueryData<Comment[]>(qk.comments(slug), (old) => [comment, ...(old ?? [])]);
      // Refetch so a slower in-flight initial load cannot overwrite the new comment.
      void queryClient.invalidateQueries({ queryKey: qk.comments(slug) });
      setBody('');
    },
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    add.mutate();
  };

  return (
    <div className="col-xs-12 col-md-8 offset-md-2">
      {user ? (
        <>
          <ListErrors errors={add.error ? errorsOf(add.error) : null} />
          <form className="card comment-form" onSubmit={onSubmit}>
            <fieldset disabled={add.isPending}>
              <div className="card-block">
                <textarea
                  className="form-control"
                  placeholder="Write a comment..."
                  rows={3}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                ></textarea>
              </div>
              <div className="card-footer">
                <Avatar src={user.image} className="comment-author-img" />
                <button className="btn btn-sm btn-primary" type="submit">
                  Post Comment
                </button>
              </div>
            </fieldset>
          </form>
        </>
      ) : (
        <p>
          <Link to="/login">Sign in</Link> or <Link to="/register">sign up</Link> to add comments on
          this article.
        </p>
      )}
      {(comments.data ?? []).map((c) => (
        <CommentCard key={c.id} comment={c} slug={slug} />
      ))}
    </div>
  );
}

export function ArticlePage() {
  const { slug = '' } = useParams();
  const {
    data: article,
    error,
    isPending,
  } = useQuery({
    queryKey: qk.article(slug),
    queryFn: () => api.getArticle(slug),
  });

  if (!article) {
    return (
      <div className="article-page">
        <div className="banner">
          <div className="container">
            <h1>{isPending ? '' : 'Article unavailable'}</h1>
          </div>
        </div>
        <div className="container page">
          <ListErrors errors={error ? errorsOf(error) : null} />
        </div>
      </div>
    );
  }

  return (
    <div className="article-page">
      <div className="banner">
        <div className="container">
          <h1>{article.title}</h1>
          <ArticleActions article={article} />
        </div>
      </div>

      <div className="container page">
        <div className="row article-content">
          <div className="col-xs-12">
            <Markdown source={article.body} />
            <TagList tags={article.tagList} outline />
          </div>
        </div>

        <hr />

        <div className="row">
          <Comments slug={article.slug} />
        </div>
      </div>
    </div>
  );
}
