import React, { useMemo } from "react";
import { Banknote, CreditCard } from "lucide-react";

import Pagination from "@/components/common/Pagination";
import {
  OrderDashboardCard as DashboardCard,
  OrdersStatsSkeleton,
  OrdersTableBodySkeleton,
} from "@/modules/order/order-history/components";

import { EmptyPayments, PaymentsTable } from "../components";
import { paymentCardsConfig } from "../configs";
import { usePayments } from "../hooks";
import { formatAmount } from "../utils";

const SUBTITLE = {
  customer: "Everything you have paid for your orders",
  seller: "Everything your store has received from orders",
  driver: "Everything you have earned from deliveries",
};

function Payments() {
  const {
    role,
    payments,
    summary,
    paginationMeta,
    activeCard,
    loading,
    page,
    limit,
    setPage,
    handleLimitChange,
    handleCardChange,
  } = usePayments();

  const paymentCards = useMemo(
    () => paymentCardsConfig(role, handleCardChange, summary),
    [role, handleCardChange, summary]
  );

  return (
    <div className="bg-white min-h-full sm:p-6 font-sans space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-[#1C1917]">Payments</h2>
        <p className="text-xs text-[#A8A29E] mt-0.5">
          {SUBTITLE[role] || SUBTITLE.customer}
        </p>
      </div>

      {/* ================= SUMMARY CARDS ================= */}
      {!summary && loading ? (
        <OrdersStatsSkeleton />
      ) : (
        <div
          className={`grid grid-cols-2 gap-3 ${
            role === "driver" ? "xl:grid-cols-4" : "xl:grid-cols-5"
          }`}
        >
          {paymentCards.map((card, i) => (
            <DashboardCard
              key={card.id || i}
              card={card}
              isActive={activeCard === card.id}
            />
          ))}
        </div>
      )}

      {/* ================= CASH / ONLINE SPLIT ================= */}
      {role !== "driver" && summary?.paid?.count > 0 && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-gray-500 font-medium">
          <span className="flex items-center gap-1.5">
            <Banknote size={15} className="text-green-700" />
            {role === "seller" ? "Received" : "Paid"} in cash:
            <b className="text-gray-800">{formatAmount(summary.cash)}</b>
          </span>
          <span className="flex items-center gap-1.5">
            <CreditCard size={15} className="text-blue-500" />
            {role === "seller" ? "Received" : "Paid"} online:
            <b className="text-gray-800">{formatAmount(summary.online)}</b>
          </span>
        </div>
      )}

      {/* ================= PAYMENTS LIST ================= */}
      {loading ? (
        <OrdersTableBodySkeleton count={5} />
      ) : payments.length === 0 ? (
        <EmptyPayments
          role={role}
          isFiltered={activeCard !== "all"}
          onViewAll={() => handleCardChange("all")}
        />
      ) : (
        <PaymentsTable role={role} payments={payments} />
      )}

      {/* ================= PAGINATION CONTROLS ================= */}
      <Pagination
        page={page}
        perPage={limit}
        totalItems={paginationMeta?.totalItems}
        itemName="payments"
        disabled={loading}
        onPageChange={setPage}
        onPerPageChange={handleLimitChange}
      />
    </div>
  );
}

export default Payments;
