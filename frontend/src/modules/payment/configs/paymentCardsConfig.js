import {
  Banknote,
  CheckCircle2,
  Clock,
  ReceiptIndianRupee,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { formatAmount } from "../utils";

const LABELS = {
  customer: { all: "ALL PAYMENTS", paid: "TOTAL PAID", pending: "PENDING" },
  seller: { all: "ALL PAYMENTS", paid: "RECEIVED", pending: "PENDING" },
  driver: { all: "ALL TRIPS", paid: "EARNED", pending: "IN PROGRESS" },
};

const paymentCardsConfig = (role = "customer", setActiveCard, summary) => {
  const labels = LABELS[role] || LABELS.customer;

  const cards = [
    {
      id: "all",
      icon: ReceiptIndianRupee,
      text: labels.all,
      value: summary?.all?.count || 0,
      onClick: () => {
        setActiveCard("all");
      },
      cardStyle:
        "bg-orange-100 text-orange-600 border border-orange-200 cursor-pointer",
      borderStyle: "border-b-[3px] border-orange-400",
    },

    {
      id: "paid",
      icon: CheckCircle2,
      text: labels.paid,
      value: formatAmount(summary?.paid?.amount),
      onClick: () => {
        setActiveCard("paid");
      },
      cardStyle:
        "bg-emerald-100 text-emerald-700 border border-emerald-200 cursor-pointer",
      borderStyle: "border-b-[3px] border-emerald-500",
    },

    {
      id: "pending",
      icon: Clock,
      text: labels.pending,
      value: formatAmount(summary?.pending?.amount),
      onClick: () => {
        setActiveCard("pending");
      },
      cardStyle:
        "bg-indigo-100 text-indigo-700 border border-indigo-200 cursor-pointer",
      borderStyle: "border-b-[3px] border-indigo-500",
    },
  ];

  // Cash the driver took from customers and has to hand over
  if (role === "driver") {
    return [
      ...cards,
      {
        icon: Banknote,
        text: "CASH COLLECTED",
        value: formatAmount(summary?.cash),
        cardStyle: "bg-blue-100 text-blue-700 border border-blue-200",
      },
    ];
  }

  return [
    ...cards,
    {
      id: "refund",
      icon: RotateCcw,
      text: "REFUND",
      value: formatAmount(summary?.refund?.amount),
      onClick: () => {
        setActiveCard("refund");
      },
      cardStyle:
        "bg-amber-100 text-amber-700 border border-amber-200 cursor-pointer",
      borderStyle: "border-b-[3px] border-amber-500",
    },

    {
      id: "failed",
      icon: XCircle,
      text: "CANCELLED",
      value: formatAmount(summary?.failed?.amount),
      onClick: () => {
        setActiveCard("failed");
      },
      cardStyle: "bg-red-100 text-red-600 border border-red-200 cursor-pointer",
      borderStyle: "border-b-[3px] border-red-500",
    },
  ];
};

export default paymentCardsConfig;
