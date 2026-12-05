import ReactMarkdown from 'react-markdown';

/** Renders markdown without raw HTML (react-markdown escapes it by default). */
export function Markdown({ source }: { source: string }) {
  return <ReactMarkdown>{source}</ReactMarkdown>;
}
