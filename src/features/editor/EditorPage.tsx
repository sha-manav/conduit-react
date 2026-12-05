import { useState, type KeyboardEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, api } from '../../shared/api/client';
import { qk } from '../../shared/api/queryKeys';
import type { Article } from '../../shared/api/types';
import { ListErrors } from '../../shared/ui';

// Keeps the icon clickable even when the icon font has not loaded.
const ICON_STYLE = {
  display: 'inline-block',
  minWidth: '1em',
  minHeight: '1em',
  cursor: 'pointer',
};

function EditorForm({ slug, article }: { slug?: string; article?: Article }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState(article?.title ?? '');
  const [description, setDescription] = useState(article?.description ?? '');
  const [body, setBody] = useState(article?.body ?? '');
  const [tags, setTags] = useState<string[]>(article?.tagList ?? []);
  const [tagField, setTagField] = useState('');
  const [errors, setErrors] = useState<Record<string, string[]> | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const addTag = () => {
    const tag = tagField.trim();
    if (tag && !tags.includes(tag)) setTags([...tags, tag]);
    setTagField('');
  };

  const onTagKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const submit = async () => {
    setSubmitting(true);
    setErrors(null);
    try {
      const data = { title, description, body, tagList: tags };
      const saved = slug ? await api.updateArticle(slug, data) : await api.createArticle(data);
      queryClient.setQueryData(qk.article(saved.slug), saved);
      void queryClient.invalidateQueries({ queryKey: ['articles'] });
      void queryClient.invalidateQueries({ queryKey: ['feed'] });
      navigate(`/article/${encodeURIComponent(saved.slug)}`);
    } catch (err) {
      setErrors(
        err instanceof ApiError ? err.errors : { network: ['Unable to connect to the server'] },
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="editor-page">
      <div className="container page">
        <div className="row">
          <div className="col-md-10 offset-md-1 col-xs-12">
            <ListErrors errors={errors} />
            <form onSubmit={(e) => e.preventDefault()}>
              <fieldset disabled={submitting}>
                <fieldset className="form-group">
                  <input
                    className="form-control form-control-lg"
                    type="text"
                    name="title"
                    placeholder="Article Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </fieldset>
                <fieldset className="form-group">
                  <input
                    className="form-control"
                    type="text"
                    name="description"
                    placeholder="What's this article about?"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </fieldset>
                <fieldset className="form-group">
                  <textarea
                    className="form-control"
                    rows={8}
                    name="body"
                    placeholder="Write your article (in markdown)"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                  ></textarea>
                </fieldset>
                <fieldset className="form-group">
                  <input
                    className="form-control"
                    type="text"
                    placeholder="Enter tags"
                    value={tagField}
                    onChange={(e) => setTagField(e.target.value)}
                    onKeyDown={onTagKey}
                  />
                  <div className="tag-list">
                    {tags.map((tag) => (
                      <span key={tag} className="tag-default tag-pill">
                        <i
                          className="ion-close-round"
                          style={ICON_STYLE}
                          onClick={() => setTags(tags.filter((t) => t !== tag))}
                        ></i>
                        {tag}
                      </span>
                    ))}
                  </div>
                </fieldset>
                <button
                  className="btn btn-lg pull-xs-right btn-primary"
                  type="button"
                  onClick={() => void submit()}
                >
                  Publish Article
                </button>
              </fieldset>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function EditExisting({ slug }: { slug: string }) {
  const { data, error } = useQuery({
    queryKey: qk.article(slug),
    queryFn: () => api.getArticle(slug),
    staleTime: 0,
    refetchOnMount: 'always',
  });
  if (error) {
    return (
      <div className="editor-page">
        <div className="container page">
          <ListErrors
            errors={
              error instanceof ApiError
                ? error.errors
                : { network: ['Unable to connect to the server'] }
            }
          />
        </div>
      </div>
    );
  }
  if (!data) return null;
  return <EditorForm key={data.slug + data.updatedAt} slug={slug} article={data} />;
}

export function EditorPage() {
  const { slug } = useParams();
  return slug ? <EditExisting slug={slug} /> : <EditorForm />;
}
