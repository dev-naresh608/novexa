import React from "react";
import { CreditCard } from "lucide-react";

const EMPTY_TEXT = {
  customer: "Once you place an order, its payment will show up here.",
  seller: "Once customers order from your store, their payments will show up here.",
  driver: "Once you accept a delivery, your earning will show up here.",
};

function EmptyPayments({ role, isFiltered, onViewAll }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[#F5F5F4] flex items-center justify-center mx-auto mb-4">
        <CreditCard size={28} className="text-[#A8A29E]" strokeWidth={1.5} />
      </div>
      <h3 className="text-base font-semibold text-[#1C1917]">
        {isFiltered ? "Nothing here" : "No payments yet"}
      </h3>
      <p className="text-sm text-[#78716C] mt-1.5 max-w-xs">
        {isFiltered
          ? "You have no payments with this status."
          : EMPTY_TEXT[role] || EMPTY_TEXT.customer}
      </p>
      {isFiltered && (
        <button
          type="button"
          onClick={onViewAll}
          className="mt-5 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200 transition cursor-pointer"
        >
          View All Payments
        </button>
      )}
    </div>
  );
}

export default EmptyPayments;
