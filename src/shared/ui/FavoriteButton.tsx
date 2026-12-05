import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { qk } from '../api/queryKeys';
import type { Article } from '../api/types';
import { useAuth } from '../auth';

interface FavoriteButtonProps {
  article: Article;
  variant?: 'compact' | 'full';
}

export function FavoriteButton({ article, variant = 'compact' }: FavoriteButtonProps) {
  const { status } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // Server answer for the prop it was computed from; ignored once the parent passes fresh data.
  const [local, setLocal] = useState<{ from: Article; to: Article } | null>(null);
  const current = local && local.from === article ? local.to : article;

  const mutation = useMutation({
    mutationFn: () =>
      current.favorited ? api.unfavorite(current.slug) : api.favorite(current.slug),
    onSuccess: (updated) => {
      setLocal({ from: article, to: updated });
      queryClient.setQueryData(qk.article(updated.slug), updated);
      void queryClient.invalidateQueries({ queryKey: ['articles'] });
      void queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });

  const onClick = () => {
    if (status !== 'authenticated') {
      navigate('/register');
      return;
    }
    mutation.mutate();
  };

  const label =
    variant === 'full'
      ? `${current.favorited ? 'Unfavorite' : 'Favorite'} Article (${current.favoritesCount})`
      : String(current.favoritesCount);

  return (
    <button
      type="button"
      className={`btn btn-sm ${current.favorited ? 'btn-primary' : 'btn-outline-primary'}${
        variant === 'compact' ? ' pull-xs-right' : ''
      }${mutation.isPending ? ' disabled' : ''}`}
      disabled={mutation.isPending}
      onClick={onClick}
    >
      <i className="ion-heart"></i> {label}
    </button>
  );
}
