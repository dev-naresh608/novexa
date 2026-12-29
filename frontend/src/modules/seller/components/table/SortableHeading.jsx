import React from "react";

const arrowColor = (isActive) =>
  isActive ? "stroke-gray-900" : "stroke-gray-300";

// Two lines side by side, each with the outer half of an arrow head
function SortArrows({ isAscending, isDescending }) {
  return (
    <svg
      viewBox="0 0 14 14"
      className="h-3.5 w-3.5 shrink-0 fill-none"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 13V1L1.5 4.5" className={arrowColor(isAscending)} />
      <path d="M9 1V13L12.5 9.5" className={arrowColor(isDescending)} />
    </svg>
  );
}

/**
 * Table heading that sorts its column. `orders` holds the two sort values of
 * the column: [ascending, descending]. The first click uses `firstOrder`
 * (ascending unless given), the next clicks turn the order around.
 */
function SortableHeading({
  children,
  orders,
  firstOrder = orders[0],
  sortBy,
  onSortChange,
  className = "",
}) {
  const [ascending, descending] = orders;
  const isAscending = sortBy === ascending;
  const isDescending = sortBy === descending;

  const handleClick = () => {
    if (isAscending) onSortChange(descending);
    else if (isDescending) onSortChange(ascending);
    else onSortChange(firstOrder);
  };

  return (
    <th
      aria-sort={
        isAscending ? "ascending" : isDescending ? "descending" : undefined
      }
      className={`px-2.5 py-3.5 font-bold ${className}`}
    >
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1 font-bold uppercase tracking-wider cursor-pointer hover:text-gray-900 transition-colors"
      >
        <span>{children}</span>
        <SortArrows isAscending={isAscending} isDescending={isDescending} />
      </button>
    </th>
  );
}

export default SortableHeading;
