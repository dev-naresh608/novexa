import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  Banknote,
  ChevronRight,
  Clock,
  CreditCard,
  IndianRupee,
  Navigation,
  Package,
  Store,
  User,
} from "lucide-react";
import { formatDate } from "@/modules/order/order-history/utils";
import { formatAmount } from "../utils";
import PaymentStatusPill from "./PaymentStatusPill";

function PaymentsTable({ role, payments }) {
  const navigate = useNavigate();
  const isDriver = role === "driver";
  const isSeller = role === "seller";

  const TABLE_CONFIG = [
    { colLabel: "Order ID", icon: Package },
    {
      colLabel: isSeller ? "Customer" : "Store",
      icon: isSeller ? User : Store,
    },
    { colLabel: "Date", icon: Clock },
    { colLabel: "Payment", icon: CreditCard },
    ...(isDriver ? [{ colLabel: "Distance", icon: Navigation }] : []),
    { colLabel: "Status", icon: Activity },
    { colLabel: isDriver ? "Earning" : "Amount", icon: IndianRupee },
  ];

  return (
    <div tabIndex={0} role="region" aria-label="Payments" className="overflow-x-auto border border-gray-200/90 rounded-2xl bg-white shadow-xs">
      <table className="w-full text-left text-sm">
        {/* TABLE HEAD */}
        <thead className="border-b border-gray-200/80 bg-gray-50/80 text-gray-600">
          <tr>
            {TABLE_CONFIG.map((label) => {
              const Icon = label.icon;
              return (
                <th
                  key={label.colLabel}
                  className="px-4 py-3.5 whitespace-nowrap text-left text-xs font-bold text-gray-600 uppercase tracking-wider"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-gray-400 shrink-0" />
                    <span>{label.colLabel}</span>
                  </div>
                </th>
              );
            })}
            <th className="px-3 py-3.5"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>

        {/* TABLE BODY */}
        <tbody>
          {payments.map((p) => {
            const isCash = p.payment_type === "cash";

            return (
              <tr
                key={p._id}
                onClick={() => navigate(`/orders/${p._id}`)}
                className="cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors duration-150 hover:bg-gray-50/80"
              >
                {/* ORDER ID */}
                <td className="px-4 py-4 whitespace-nowrap font-medium text-gray-700">
                  #{p._id?.slice(-6).toUpperCase()}
                </td>

                {/* CUSTOMER / STORE */}
                <td className="px-4 py-4 whitespace-nowrap">
                  <p className="max-w-[180px] font-semibold text-gray-800 truncate">
                    {(isSeller ? p.customer_name : p.store_name) || "-"}
                  </p>
                </td>

                {/* DATE */}
                <td className="px-4 py-4 whitespace-nowrap text-gray-600 font-medium">
                  {formatDate(p.createdAt)}
                </td>

                {/* CASH / ONLINE */}
                <td className="px-4 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-1 rounded-xl px-1.5 py-0.5 text-[11px] font-semibold ${
                      isCash
                        ? "bg-green-200 text-green-900/90"
                        : "bg-blue-100 text-blue-500/90"
                    }`}
                  >
                    {isCash ? <Banknote size={13} /> : <CreditCard size={13} />}
                    {isCash ? "Cash" : "Online"}
                  </span>
                  {isDriver && isCash && (
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Order {formatAmount(p.order_total)}
                    </p>
                  )}
                </td>

                {/* DISTANCE (DRIVER) */}
                {isDriver && (
                  <td className="px-4 py-4 whitespace-nowrap text-gray-600 font-medium">
                    {p.distance_km === null ? "-" : `${p.distance_km} km`}
                  </td>
                )}

                {/* STATUS */}
                <td className="px-4 py-4 whitespace-nowrap">
                  <PaymentStatusPill payment={p} role={role} />
                </td>

                {/* AMOUNT */}
                <td className="px-4 py-4 whitespace-nowrap font-bold text-gray-800">
                  {formatAmount(p.amount)}
                </td>

                {/* ARROW */}
                <td className="px-3 py-4 whitespace-nowrap text-right">
                  <ChevronRight
                    size={16}
                    strokeWidth={2.5}
                    className="text-gray-400"
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default PaymentsTable;
