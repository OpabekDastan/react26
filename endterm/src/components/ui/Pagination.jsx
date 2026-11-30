import { useMemo } from "react";

// page numbers with "…" gaps: 1 … 4 5 [6] 7 8 … 20
function pageList(current, total) {
  const pages = new Set([1, total, current, current - 1, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((page) => pages.add(page));
  if (current >= total - 2) [total - 1, total - 2, total - 3].forEach((page) => pages.add(page));
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push(`gap-${page}`);
    result.push(page);
  });
  return result;
}

export function Pagination({ page, totalPages, onPage, pageSize, pageSizes, onPageSize, count }) {
  const pages = useMemo(() => pageList(page, totalPages), [page, totalPages]);
  if (!count) return null;

  return (
    <nav className="pagination" aria-label="Pagination">
      <p className="pagination__info">
        {count} result{count === 1 ? "" : "s"} · page {page} of {totalPages}
      </p>
      <div className="pagination__pages">
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => onPage(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          ‹ Prev
        </button>
        {pages.map((item) =>
          typeof item === "string" ? (
            <span key={item} className="pagination__gap" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={`btn btn--sm ${item === page ? "btn--primary" : "btn--ghost"}`}
              onClick={() => onPage(item)}
              aria-current={item === page ? "page" : undefined}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => onPage(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
        >
          Next ›
        </button>
      </div>
      {onPageSize && (
        <label className="pagination__size">
          <span>Per page</span>
          <select value={pageSize} onChange={(event) => onPageSize(Number(event.target.value))}>
            {pageSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      )}
    </nav>
  );
}
