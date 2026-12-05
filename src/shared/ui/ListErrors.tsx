export function ListErrors({ errors }: { errors?: Record<string, string[]> | null }) {
  if (!errors) return null;
  const items = Object.entries(errors).flatMap(([field, messages]) =>
    messages.map((message) => (field === 'network' ? message : `${field} ${message}`)),
  );
  if (items.length === 0) return null;
  return (
    <ul className="error-messages">
      {items.map((text, i) => (
        <li key={i}>{text}</li>
      ))}
    </ul>
  );
}
