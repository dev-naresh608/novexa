import React from "react";
import { Store, AlertCircle, ChartColumn, Package } from "lucide-react";
import DashboardCards from "../../common/components/DashboardCards.jsx";
import { dashboardCards } from "../../common/configs/dashboardCards.js";
import { useSellerDashboard } from "../hooks/useSellerDashboard.js";

function EmptyPanel({ title, text, icon, className = "" }) {
  const Icon = icon;
  return (
    <section
      className={`flex flex-col min-h-[220px] lg:min-h-[300px] rounded-2xl border border-gray-200/90 p-4 sm:p-5 bg-white ${className}`}
    >
      <h2 className="text-base font-semibold text-gray-900">{title}</h2>
      <div className="flex-1 flex flex-col items-center justify-center gap-2.5 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-400">
          <Icon size={18} />
        </span>
        <p className="text-[13px] leading-5 text-gray-500">{text}</p>
      </div>
    </section>
  );
}

function SellerDashboard() {
  const {
    currentUser,
    sellerStats,
    isStoreOpen,
    isTogglingStatus,
    handleToggleStoreStatus,
  } = useSellerDashboard();

  return (
    <div className="space-y-3.5 sm:space-y-4 font-sans">
      {/* ===== HEADER WITH STORE STATUS TOGGLE ===== */}
      <div className="bg-white rounded-2xl p-4 sm:px-5 border border-gray-200/90">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 sm:gap-4">
          {/* Left: Store Info */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center justify-center h-11 w-11 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 shrink-0">
              <Store size={20} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] leading-4 font-medium text-gray-500">
                  Seller Dashboard
                </span>
                {currentUser?.store_type && (
                  <span className="text-[11px] leading-4 font-medium text-emerald-700 bg-emerald-50 px-2 rounded-full border border-emerald-200/60">
                    {currentUser.store_type}
                  </span>
                )}
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight mt-0.5 truncate">
                {currentUser?.store_name || "My Store"}
              </h1>
            </div>
          </div>

          {/* Right: Interactive Store Status (Active / Deactive) Switch */}
          <div className="flex items-center justify-between sm:justify-end gap-3 bg-gray-50/90 border border-gray-200/80 px-3 py-2 rounded-xl shrink-0 self-stretch sm:self-auto">
            <div className="flex flex-col items-start sm:items-end">
              <span className="text-xs font-semibold text-gray-800 whitespace-nowrap">
                {isStoreOpen ? "Store Active" : "Store Inactive"}
              </span>
              <span className="text-[11px] leading-4 text-gray-500 whitespace-nowrap">
                {isStoreOpen ? "Accepting new orders" : "Closed for orders"}
              </span>
            </div>

            {/* Toggle Switch */}
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                aria-label="Store open"
                disabled={isTogglingStatus}
                checked={isStoreOpen}
                onChange={() => handleToggleStoreStatus(!isStoreOpen)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600 cursor-pointer disabled:opacity-50"></div>
            </label>
          </div>
        </div>

        {/* Informational Subtext */}
        {!isStoreOpen && (
          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2 text-xs font-semibold text-amber-700 bg-amber-50/80 p-2.5 rounded-xl border border-amber-200/60">
            <AlertCircle size={15} className="shrink-0 text-amber-600" />
            <span>
              Your store is currently inactive. Customers cannot browse products or place orders until you reactivate it.
            </span>
          </div>
        )}
      </div>

      {/* ===== CARDS ===== */}
      <DashboardCards cards={dashboardCards.seller} stats={sellerStats} />

      {/* ===== CHART + ORDERS ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 sm:gap-4">
        <EmptyPanel
          title="Sales Overview"
          text="Chart analytics will appear as you receive orders"
          icon={ChartColumn}
          className="lg:col-span-2"
        />
        <EmptyPanel title="Recent Orders" text="No recent orders" icon={Package} />
      </div>
    </div>
  );
}

export default SellerDashboard;
