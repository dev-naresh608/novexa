import React from "react";

/** `stats` holds the numbers by valueKey; a card may also bring its own value. */
function DashboardCards({ cards, stats }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="bg-white rounded-2xl p-3.5 sm:p-4 border border-gray-200/90 hover:border-gray-300 hover:shadow-sm transition-all duration-150"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500 truncate">
                  {card.title}
                </p>
                <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1 tracking-tight tabular-nums truncate">
                  {card.value ?? (stats?.[card.valueKey] || 0)}
                </p>
              </div>
              <div
                className="flex items-center justify-center h-8 w-8 sm:h-9 sm:w-9 rounded-xl shrink-0"
                style={{
                  backgroundColor: card.bg,
                  color: card.color,
                }}
              >
                <Icon size={17} />
              </div>
            </div>

            {card.info && (
              <p className="text-[11px] leading-4 text-gray-500 mt-1 truncate">
                {card.info}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default DashboardCards;
