interface AvatarProps {
  src?: string | null;
  className?: string;
  alt?: string;
}

export const DEFAULT_AVATAR = '/default-avatar.svg';

export function Avatar({ src, className, alt = '' }: AvatarProps) {
  return <img src={src || DEFAULT_AVATAR} className={className} alt={alt} />;
}
