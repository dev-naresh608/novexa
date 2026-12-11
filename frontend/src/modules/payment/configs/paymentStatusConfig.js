const paymentStatusConfig = (role) => {
  return {
    paid: {
      label:
        role === "driver" ? "Earned" : role === "seller" ? "Received" : "Paid",
      pillStyle: "bg-emerald-100 text-emerald-800 border-emerald-200",
    },
    pending: {
      label: role === "driver" ? "In Progress" : "Pending",
      pillStyle: "bg-yellow-100 text-yellow-800 border-yellow-200",
    },
    refund: {
      label: "Refund Due",
      pillStyle: "bg-amber-100 text-amber-800 border-amber-200",
    },
    refunded: {
      label: "Refunded",
      pillStyle: "bg-blue-100 text-blue-800 border-blue-200",
    },
    failed: {
      label: "Cancelled",
      pillStyle: "bg-red-100 text-red-700 border-red-200",
    },
  };
};

export default paymentStatusConfig;
