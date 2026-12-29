import React from "react";

const Bar = ({ className }) => (
  <div className={`bg-gray-200/80 rounded skeleton-shimmer ${className}`} />
);

// Same shape and size as NotificationCard, shown while the list loads
function NotificationSkeleton({ count = 2 }) {
  return Array.from({ length: count }, (_, i) => (
    <div
      key={i}
      role={i === 0 ? "status" : undefined}
      aria-label={i === 0 ? "Loading notifications" : undefined}
      className="flex items-start gap-3.5 p-4 rounded-2xl border border-gray-200 bg-white"
    >
      <div className="w-10 h-10 rounded-xl bg-gray-200/80 flex-shrink-0 skeleton-shimmer" />

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 h-[27px] lg:h-5 mb-1">
          <div className="flex items-center gap-2">
            <Bar className="h-3.5 w-28" />
            <Bar className="h-4 w-11 !rounded-full" />
          </div>
          <Bar className="h-3 w-14" />
        </div>

        <div className="flex items-center h-5 mb-3">
          <Bar className="h-3 w-full max-w-64" />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <Bar className="h-3 w-20" />
          <Bar className="h-[22px] w-6" />
        </div>
      </div>
    </div>
  ));
}

export default NotificationSkeleton;
