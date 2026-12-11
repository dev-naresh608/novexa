import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeftIcon } from "lucide-react";
import api from "@/configs/api";
import { toast } from "react-toastify";
import {
  orderStatusConfig,
  OrderHeaderDetail,
  CustomerInfo,
  Address,
  PriceBreakdown,
  OrderItemsComponent,
  OrderIdInfo,
  OrderDetailSkeleton,
} from "../index";

function OrderDetail() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [orderItems, setOrderItems] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchOrder = async () => {
      if (!orderId) return;
      setLoading(true);
      try {
        const { data } = await api.get(`/order/detail/${orderId}`);
        if (!isMounted) return;

        if (!data || !data.success) {
          toast.error(data?.message || "Failed to load order details");
          return;
        }
        setOrder(data.result);
        setOrderItems(data.result?.order_items || []);
      } catch (error) {
        if (isMounted) {
          toast.error(error.message || "Failed to load order details");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchOrder();
    return () => {
      isMounted = false;
    };
  }, [orderId]);

  // ================== STATUS CONFIG ====================
  const STATUS_CONFIG = orderStatusConfig();
  const cfg = order
    ? STATUS_CONFIG[order.order_status] || {
        label: order.order_status ? order.order_status.replace(/_/g, " ") : "Order",
        pillStyle: "bg-gray-100 text-gray-700",
      }
    : null;

  if (loading) {
    return <OrderDetailSkeleton />;
  }

  if (!order) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl p-8 border border-gray-100 shadow-sm max-w-md mx-auto my-10">
        <h2 className="text-lg font-bold text-gray-800">Order Not Found</h2>
        <p className="text-sm text-gray-500 mt-1">We couldn't retrieve the details for this order.</p>
        <button
          type="button"
          onClick={() => navigate("/orders")}
          className="mt-5 px-5 py-2.5 bg-green-700 hover:bg-green-800 text-white rounded-2xl text-xs font-bold transition-all cursor-pointer border-none"
        >
          Back to Orders
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* ============= BACK TO ORDERS BUTTON ============== */}
      <div className="pb-2">
        <button
          onClick={() => navigate("/orders")}
          className="flex items-center gap-1 text-green-700 hover:text-green-800 font-semibold duration-100 cursor-pointer border-none bg-transparent"
        >
          <ArrowLeftIcon size={18} strokeWidth={2.5} />
          <span className="text-sm">Back to Orders</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-5 [&>div>*]:h-full">
        <div className="md:col-span-12">
          {/* ============= ORDER - HEADER ============== */}
          <OrderHeaderDetail
            orderId={orderId}
            createdAt={order?.createdAt}
            cfg={cfg}
          />
        </div>

        <div className="md:col-span-6 lg:col-span-4">
          {/* ================== CUSTOMER INFO COMPONENT ==================== */}
          <CustomerInfo order={order} />
        </div>
        <div className="md:col-span-6 lg:col-span-4">
          {/* ================== ADDRESS COMPONENT ==================== */}
          <Address
            order_address={order?.order_address}
            store_address={order?.store_address}
            store_name={order?.store_name}
          />
        </div>
        <div className="md:col-span-12 lg:col-span-4">
          {/* ================== ORDER PRICE BREAKDOWN COMPONENT ==================== */}
          <PriceBreakdown price_detail={order?.price_detail} />
        </div>
        <div className="md:col-span-12 lg:col-span-8">
          {/* ================== ORDER ITEMS COMPONENT==================== */}
          <OrderItemsComponent order={order} orderItems={orderItems} />
        </div>
        <div className="md:col-span-12 lg:col-span-4">
          {/* ================== ORDER ID'S COMPONENT ==================== */}
          <OrderIdInfo order={order} />
        </div>
      </div>
    </div>
  );
}

export default OrderDetail;
