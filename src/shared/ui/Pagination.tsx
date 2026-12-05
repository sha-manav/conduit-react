import { Link } from 'react-router-dom';

interface PaginationProps {
  total: number;
  pageSize: number;
  /** 1-based current page */
  current: number;
  hrefFor: (page: number) => string;
}

export function Pagination({ total, pageSize, current, hrefFor }: PaginationProps) {
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1) return null;
  return (
    <nav>
      <ul className="pagination">
        {Array.from({ length: pages }, (_, i) => i + 1).map((page) => (
          <li key={page} className={`page-item${page === current ? ' active' : ''}`}>
            <Link className="page-link" to={hrefFor(page)}>
              {page}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
