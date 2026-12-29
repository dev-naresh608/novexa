import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { getPaymentHistoryApi } from "../services/payment.api";

export const usePayments = () => {
  const { user: currentUser } = useSelector((state) => state.auth);
  const userId = currentUser?._id || currentUser?.id;

  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [earnings, setEarnings] = useState(null);
  const [paginationMeta, setPaginationMeta] = useState(null);
  const [activeCard, setActiveCard] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchPayments = async () => {
      if (!userId) return;
      try {
        setLoading(true);
        const data = await getPaymentHistoryApi(userId, {
          page,
          limit,
          status: activeCard === "all" ? "" : activeCard,
        });
        if (!isMounted) return;

        if (!data || !data.success) {
          return toast.error(data?.message || "Failed to fetch payments");
        }

        setPayments(data.payments || []);
        setSummary(data.summary || null);
        setEarnings(data.earnings || null);
        setPaginationMeta(data.pagination || null);
      } catch (error) {
        if (!isMounted) return;
        console.error("Fetch payments error:", error);
        toast.error(error.response?.data?.message || "Failed to fetch payments");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPayments();
    return () => {
      isMounted = false;
    };
  }, [userId, page, limit, activeCard]);

  // Each card starts on its own first page
  const handleCardChange = useCallback((cardId) => {
    setActiveCard(cardId);
    setPage(1);
  }, []);

  const handleLimitChange = useCallback((newLimit) => {
    setLimit(newLimit);
    setPage(1);
  }, []);

  return {
    role: currentUser?.role || "customer",
    payments,
    summary,
    earnings,
    paginationMeta,
    activeCard,
    loading,
    page,
    limit,
    setPage,
    handleLimitChange,
    handleCardChange,
  };
};
