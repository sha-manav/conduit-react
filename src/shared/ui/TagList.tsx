export function TagList({ tags, outline = false }: { tags: string[]; outline?: boolean }) {
  return (
    <ul className="tag-list">
      {tags.map((tag) => (
        <li key={tag} className={`tag-default tag-pill${outline ? ' tag-outline' : ''}`}>
          {tag}
        </li>
      ))}
    </ul>
  );
}
