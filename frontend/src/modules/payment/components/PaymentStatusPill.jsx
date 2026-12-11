import React from "react";
import { paymentStatusConfig } from "../configs";

function PaymentStatusPill({ payment, role }) {
  const PAYMENT_STATUS_CONFIG = paymentStatusConfig(role);
  const status =
    payment.payment_status === "refunded" ? "refunded" : payment.payment_state;
  const cfg = PAYMENT_STATUS_CONFIG[status];

  return (
    <span
      className={`
        rounded-full border
        px-3 py-1
        text-xs
        font-semibold
        ${cfg?.pillStyle || "bg-gray-100 text-gray-700"}
      `}
    >
      {cfg?.label || status}
    </span>
  );
}

export default PaymentStatusPill;
