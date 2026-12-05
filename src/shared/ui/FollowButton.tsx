import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { qk } from '../api/queryKeys';
import type { Profile } from '../api/types';
import { useAuth } from '../auth';
import { ListErrors } from './ListErrors';

export function FollowButton({ profile }: { profile: Profile }) {
  const { status } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [local, setLocal] = useState<{ from: Profile; to: Profile } | null>(null);
  const current = local && local.from === profile ? local.to : profile;

  const mutation = useMutation({
    mutationFn: () =>
      current.following ? api.unfollow(current.username) : api.follow(current.username),
    onSuccess: (updated) => {
      setLocal({ from: profile, to: updated });
      queryClient.setQueryData(qk.profile(updated.username), updated);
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

  return (
    <>
      <ListErrors
        errors={
          mutation.error ? (mutation.error as { errors?: Record<string, string[]> }).errors : null
        }
      />
      <button
        type="button"
        className={`btn btn-sm action-btn ${
          current.following ? 'btn-secondary' : 'btn-outline-secondary'
        }${mutation.isPending ? ' disabled' : ''}`}
        disabled={mutation.isPending}
        onClick={onClick}
      >
        <i className="ion-plus-round"></i>
        &nbsp; {current.following ? 'Unfollow' : 'Follow'} {current.username}
      </button>
    </>
  );
}
