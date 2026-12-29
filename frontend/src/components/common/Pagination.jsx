import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const PER_PAGE_OPTIONS = [10, 20, 50, 100];

const buttonCss =
  "h-8 inline-flex items-center justify-center rounded-lg border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";
const plainCss = "bg-white text-gray-700 border-gray-200 enabled:hover:bg-gray-50";

/**
 * Footer of every paged list: what is shown, rows per page, and the page
 * buttons, all in one place. It stays hidden while everything fits on one page
 * of the default size, because there is nothing to page through.
 */
function Pagination({
  page,
  perPage,
  totalItems,
  itemName,
  onPageChange,
  onPerPageChange,
  perPageOptions = PER_PAGE_OPTIONS,
  defaultPerPage = 10,
  disabled = false,
}) {
  if (!totalItems) return null;

  const fitsOnePage = totalItems <= Math.min(defaultPerPage, perPage);
  if (fitsOnePage && page <= 1) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
  const first = Math.min((page - 1) * perPage + 1, totalItems);
  const last = Math.min(page * perPage, totalItems);

  // The first page, the last page and the ones around the current page
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-gray-100 text-xs text-gray-500 font-medium">
      <p className="text-center lg:text-left">
        Showing <b className="font-semibold text-gray-800">{first}</b> to{" "}
        <b className="font-semibold text-gray-800">{last}</b> of{" "}
        <b className="font-semibold text-gray-800">{totalItems}</b> {itemName}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
        <label className="flex items-center gap-2">
          <span>Per page:</span>
          <select
            value={perPage}
            disabled={disabled}
            onChange={(e) => onPerPageChange(Number(e.target.value))}
            className="h-8 bg-gray-50 border border-gray-200 text-gray-800 font-semibold rounded-lg px-2 outline-none focus-visible:border-green-600 cursor-pointer"
          >
            {perPageOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <nav aria-label="Pages" className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous page"
            disabled={disabled || page <= 1}
            onClick={() => onPageChange(page - 1)}
            className={`${buttonCss} ${plainCss} gap-1 px-2.5`}
          >
            <ChevronLeft size={14} />
            <span className="hidden sm:inline">Prev</span>
          </button>

          {pages.map((p, i) => (
            <React.Fragment key={p}>
              {i > 0 && p - pages[i - 1] > 1 && (
                <span className="px-1 text-gray-500">...</span>
              )}
              <button
                type="button"
                aria-label={`Page ${p}`}
                aria-current={p === page ? "page" : undefined}
                disabled={disabled}
                onClick={() => onPageChange(p)}
                className={`${buttonCss} min-w-8 px-1.5 ${
                  p === page ? "bg-green-800 text-white border-green-800" : plainCss
                }`}
              >
                {p}
              </button>
            </React.Fragment>
          ))}

          <button
            type="button"
            aria-label="Next page"
            disabled={disabled || page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className={`${buttonCss} ${plainCss} gap-1 px-2.5`}
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight size={14} />
          </button>
        </nav>
      </div>
    </div>
  );
}

export default Pagination;
