import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { updateUser } from "@/modules/auth/store/authSlice";
import { ArrowRight, Clock } from "lucide-react";

import {
  OrderDashboardCard as DashboardCard,
  EmptyOrders,
  OrdersPageSkeleton,
  OrdersTableBodySkeleton,
  dashboardCardsConfig,
  OrdersTable,
  getAllOrdersSvc,
  sortOrderByDate,
} from "../index";

import { SearchBar } from "@/components";
import Pagination from "@/components/common/Pagination";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import { toast } from "react-toastify";

function Orders() {
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector((state) => state.auth);

  const [allOrders, setAllOrders] = useState([]);
  const [activeCard, setActiveCard] = useState("total");
  const [searchValue, setSearchValue] = useState("");

  // Pagination & Summary state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [paginationMeta, setPaginationMeta] = useState(null);
  const [summaryStats, setSummaryStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [hasNoOrders, setHasNoOrders] = useState(false);

  const goToFirstPage = useCallback(() => setPage(1), []);
  const searchTerm = useSearchTerm(searchValue, goToFirstPage);

  const userId = currentUser?._id || currentUser?.id;

  const isAllTab = activeCard === "total";

  useEffect(() => {
    let ignore = false; // set when a newer request has replaced this one
    const fetchOrderData = async () => {
      if (!userId) return;
      try {
        setLoading(true);
        const { data } = await getAllOrdersSvc(
          userId,
          currentUser.role || "customer",
          // The tab is filtered by the server, across every order. Filtering
          // here would only see the current page and miss older orders.
          { page, limit, search: searchTerm, status: isAllTab ? "" : activeCard }
        );
        if (ignore) return;

        if (!data || !data.success) {
          return toast.error(data?.message || "Failed to fetch orders");
        }

        const ordersList = data.orders || data.allOrders || [];
        const sortedOrders = sortOrderByDate(ordersList, "desc");

        setAllOrders(sortedOrders);
        if (data.pagination) {
          setPaginationMeta(data.pagination);
        }
        if (data.summary) {
          // "total" is only the grand total when no tab filter is applied
          setSummaryStats((prev) =>
            isAllTab || !prev
              ? data.summary
              : { ...data.summary, total: prev.total }
          );
        }
        if (isAllTab && !searchTerm) {
          setHasNoOrders(ordersList.length === 0);
          dispatch(updateUser({ myOrders: ordersList }));
        }
      } catch (err) {
        console.error("Fetch orders error:", err);
      } finally {
        if (!ignore) {
          setLoading(false);
          setIsFirstLoad(false);
        }
      }
    };

    fetchOrderData();
    return () => {
      ignore = true;
    };
  }, [userId, currentUser?.role, page, limit, searchTerm, activeCard, isAllTab, dispatch]);

  // Each tab starts on its own first page
  const handleCardChange = useCallback((cardId) => {
    setActiveCard(cardId);
    setPage(1);
  }, []);

  const handleLimitChange = (newLimit) => {
    setLimit(newLimit);
    setPage(1);
  };

  // Memoize dashboardCards at top level according to React Rules of Hooks
  const dashboardCards = useMemo(() => {
    return dashboardCardsConfig(
      currentUser,
      handleCardChange,
      allOrders,
      summaryStats
    );
  }, [currentUser, handleCardChange, allOrders, summaryStats]);

  // ===================== 1. LOADING STATE =====================
  // While fetching data on first load, render smooth shimmer skeleton
  if (isFirstLoad) {
    return <OrdersPageSkeleton />;
  }

  // ===================== 2. CLEAN EMPTY STATE =====================
  // If no orders exist in entire history, render pure empty state
  if (hasNoOrders) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center p-4">
        <EmptyOrders currentUserRole={currentUser?.role} />
      </div>
    );
  }

  // ===================== 3. FULL ORDER HISTORY LAYOUT =====================
  const commonCss = "bg-white rounded-2xl border border-gray-200/90";

  return (
    <div className="space-y-4 font-sans">
      {/* Active Orders Banner */}
      {summaryStats?.active > 0 && (
        <div className={`${commonCss} px-4 py-2.5 flex items-center justify-between gap-3`}>
          <p className="flex items-center gap-2.5 min-w-0 text-sm text-gray-600">
            <Clock size={16} className="text-gray-400 shrink-0" />
            <span>
              <b className="font-semibold text-gray-900">{summaryStats.active}</b>{" "}
              active order{summaryStats.active > 1 ? "s" : ""} in progress
            </span>
          </p>

          <Link
            to="/active-orders"
            className="inline-flex items-center gap-1 py-1 text-sm font-semibold text-green-800 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Track Live
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* ================= HEADER CARDS ================= */}
      <div className={`${commonCss} p-3`}>
        <div className="flex lg:grid lg:grid-cols-5 items-center gap-3 overflow-x-auto">
          {dashboardCards.map((card, i) => (
            <DashboardCard
              key={card.id || i}
              card={card}
              isActive={activeCard === card.id}
            />
          ))}
        </div>
      </div>

      <div className={`${commonCss} space-y-3 p-4`}>
        {/* ================= ORDER FILTER HEADER ================= */}
        <SearchBar
          searchValue={searchValue}
          setSearchValue={setSearchValue}
          placeholder="Search by order ID, name, phone, status..."
        />

        {/* ================= LOADING & CONTENT STATE ================= */}
        {loading ? (
          <OrdersTableBodySkeleton count={limit > 6 ? 6 : limit} />
        ) : allOrders.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <EmptyOrders
              currentUserRole={currentUser?.role}
              isSearchResult={Boolean(searchTerm)}
              searchValue={searchTerm}
              onClearSearch={() => setSearchValue("")}
            />
            {activeCard !== "total" && !searchTerm && (
              <button
                type="button"
                onClick={() => handleCardChange("total")}
                className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200 transition cursor-pointer"
              >
                View All Orders
              </button>
            )}
          </div>
        ) : (
          <OrdersTable
            currentUserRole={currentUser?.role}
            allOrders={allOrders}
          />
        )}

        {/* ================= PAGINATION CONTROLS ================= */}
        <Pagination
          page={page}
          perPage={limit}
          perPageOptions={[5, 10, 20, 50]}
          totalItems={paginationMeta?.totalItems}
          itemName="orders"
          disabled={loading}
          onPageChange={setPage}
          onPerPageChange={handleLimitChange}
        />
      </div>
    </div>
  );
}

export default Orders;
