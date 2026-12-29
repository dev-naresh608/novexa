import { useState, useMemo, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateUser } from "@/modules/auth/store/authSlice";
import { toast } from "react-toastify";
import { toggleStoreStatusApi } from "@/modules/seller/services/product.api.service";
import { useModal, MODAL_TYPES } from "@/components";

const getRejectMessage = ({ newOrdersCount: count, paidOrdersCount: paid }) => {
  const orders =
    count === 1
      ? "You have 1 new order. If you close your store now, it will be rejected and the customer will be notified."
      : `You have ${count} new orders. If you close your store now, all of them will be rejected and the customers will be notified.`;
  const question = "This cannot be undone. Do you still want to close your store?";
  if (!paid) return `${orders} ${question}`;

  const refund =
    count === 1
      ? "It is already paid online, so the customer will need a refund."
      : `${paid} of them ${paid === 1 ? "is" : "are"} already paid online and will need a refund.`;
  return `${orders} ${refund} ${question}`;
};

export function useSellerDashboard() {
  const dispatch = useDispatch();
  const { openModal } = useModal();
  const { user: currentUser } = useSelector((state) => state.auth);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);

  const isStoreOpen = currentUser?.is_store_open !== false;
  const storeId = currentUser?.store_id || currentUser?._id;

  const handleToggleStoreStatus = useCallback(
    async (newStatus, rejectNewOrders = false) => {
      if (!storeId) {
        return toast.error("Store information not found");
      }

      try {
        setIsTogglingStatus(true);
        const res = await toggleStoreStatusApi(
          storeId,
          newStatus,
          rejectNewOrders
        );

        if (res && res.success) {
          dispatch(updateUser({ is_store_open: Boolean(res.is_store_open) }));
          toast.success(
            res.message ||
              (newStatus
                ? "Store is now Active & accepting orders!"
                : "Store is now Inactive / Closed.")
          );
        } else {
          toast.error(res?.message || "Failed to update store status");
        }
      } catch (err) {
        const details = err.response?.data;
        // Only new orders are in the way: the seller may reject them all
        if (details?.code === "NEW_ORDERS_WAITING") {
          openModal(MODAL_TYPES.CONFIRM, {
            title: "Reject all new orders?",
            message: getRejectMessage(details),
            confirmText: "Reject all & close",
            cancelText: "Keep open",
            type: "danger",
            onConfirm: () => handleToggleStoreStatus(false, true),
          });
          return;
        }

        const errorMsg =
          err.response?.data?.message ||
          err.message ||
          "Failed to update store status";
        toast.error(errorMsg);
      } finally {
        setIsTogglingStatus(false);
      }
    },
    [storeId, dispatch, openModal]
  );

  // Set Seller Stats safely with useMemo
  const sellerStats = useMemo(() => {
    const revenueValue = typeof currentUser?.myRevenue === "number"
      ? currentUser.myRevenue
      : typeof currentUser?.myRevanue === "number"
      ? currentUser.myRevanue
      : Array.isArray(currentUser?.myRevanue)
      ? currentUser.myRevanue.reduce((acc, curr) => acc + (Number(curr?.price || curr) || 0), 0)
      : 0;

    return {
      totalOrders: currentUser?.myOrders?.length || "0",
      revenue: `₹${revenueValue.toFixed ? revenueValue.toFixed(2) : revenueValue}`,
      products: currentUser?.productList?.length || "0",
      customers: currentUser?.myCustomers?.length || "0",
    };
  }, [currentUser?.myOrders, currentUser?.myRevenue, currentUser?.myRevanue, currentUser?.productList, currentUser?.myCustomers]);

  return {
    currentUser,
    sellerStats,
    isStoreOpen,
    isTogglingStatus,
    handleToggleStoreStatus,
  };
}
