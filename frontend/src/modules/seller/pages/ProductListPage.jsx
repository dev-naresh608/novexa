import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { updateUser } from "@/modules/auth/store/authSlice";
import { toast } from "react-toastify";
import {
  RefreshCw,
  Search,
  X,
  LayoutGrid,
  List,
  Eye,
  EyeOff,
  Trash2,
  Package,
  SlidersHorizontal,
  RotateCcw,
  Loader2,
} from "lucide-react";
import Pagination from "@/components/common/Pagination";

import {
  EmptyProducts,
  ProductListSkeleton,
  getAllProductsApi,
  toggleProductMenuStatusApi,
  deleteProductApi,
  ProductTable,
  ProductGridView,
  filterProductsSvc,
} from "../index";
import { useModal, MODAL_TYPES } from "@/components";

const DEFAULT_SORT = "name_asc";

const BULK_BUTTON_COLORS = {
  green: "bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-300",
  gray: "bg-white hover:bg-gray-100 text-gray-700 border-gray-300",
  red: "bg-red-50 hover:bg-red-100 text-red-700 border-red-300",
};

function BulkButton({ icon, label, color, isLoading, disabled, onClick }) {
  const Icon = isLoading ? Loader2 : icon;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-busy={isLoading}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:cursor-not-allowed ${
        disabled && !isLoading ? "opacity-50" : ""
      } ${BULK_BUTTON_COLORS[color]}`}
    >
      {Icon && <Icon size={13} className={isLoading ? "animate-spin" : ""} />}
      <span>{label}</span>
    </button>
  );
}

const countProducts = (count) =>
  `${count} ${count === 1 ? "product" : "products"}`;

function ProductListPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { openModal } = useModal();
  const { user: currentUser } = useSelector((state) => state.auth);

  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [menuToggleLoadingId, setMenuToggleLoadingId] = useState(null);

  // Single Source of Truth Filter States
  const [searchValue, setSearchValue] = useState("");
  const searchTerm = searchValue.trim(); // a space is not a new search
  const [menuFilter, setMenuFilter] = useState("all"); // "all", "in_menu", "hidden"
  const [stockFilter, setStockFilter] = useState("all"); // "all", "in_stock", "out_of_stock"
  const [offerFilter, setOfferFilter] = useState("all"); // "all", "offers_only"
  const [weightTypeFilter, setWeightTypeFilter] = useState("all"); // "all", "g", "kg", "ml", "ltr", "none"
  const [sortBy, setSortBy] = useState(DEFAULT_SORT); // see COMPARE in productFilter.service.js
  const [viewMode, setViewMode] = useState("table"); // "table" | "grid"

  // Multi-selection states for bulk actions
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkAction, setBulkAction] = useState(null); // "show" | "hide" | "delete" while running

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const sellerId = currentUser?.store_id || currentUser?._id;

  // ================= FETCH ALL PRODUCTS =================
  const fetchProducts = useCallback(
    async (isRefresh = false) => {
      if (!sellerId) return;
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const data = await getAllProductsApi(sellerId);
        if (!data || !data.success) {
          if (data?.message) toast.error(data.message);
          setAllProducts([]);
          return;
        }

        const products = data.result || data.products || [];
        setAllProducts(products);
        dispatch(updateUser({ productList: products }));

        if (isRefresh) {
          toast.success("Products refreshed!");
        }
      } catch (err) {
        toast.error(err.message || "Failed to fetch products");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [sellerId, dispatch]
  );

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ================= COMBINED FILTER & SORT =================
  const filteredProducts = useMemo(() => {
    return filterProductsSvc(allProducts, {
      searchValue: searchTerm,
      menuFilter,
      stockFilter,
      weightTypeFilter,
      offerFilter,
      sortBy,
    });
  }, [
    allProducts,
    searchTerm,
    menuFilter,
    stockFilter,
    weightTypeFilter,
    offerFilter,
    sortBy,
  ]);

  // Reset to page 1 & clear selections when filters change
  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [searchTerm, menuFilter, stockFilter, offerFilter, weightTypeFilter]);

  // A new order shows the same products, so the selection stays
  const handleSortChange = (newSort) => {
    setSortBy(newSort);
    setCurrentPage(1);
  };

  // ================= PAGINATION SLICING =================
  const totalItems = filteredProducts.length;
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredProducts, currentPage, itemsPerPage]);

  // ================= TOGGLE MENU STATUS (OPTIMISTIC) =================
  const handleToggleMenuStatus = async (productId, newStatus) => {
    const previousProducts = [...allProducts];

    // Optimistic update
    setAllProducts((prev) =>
      prev.map((p) => (p._id === productId ? { ...p, show_in_menu: newStatus } : p))
    );
    setMenuToggleLoadingId(productId);

    try {
      const response = await toggleProductMenuStatusApi(
        productId,
        currentUser?._id,
        newStatus
      );

      if (response && response.success) {
        toast.success(
          newStatus
            ? "Product is now visible in store menu!"
            : "Product hidden from store menu"
        );
      } else {
        throw new Error(response?.message || "Failed to update menu status");
      }
    } catch (error) {
      // Rollback
      setAllProducts(previousProducts);
      toast.error(error.message || "Failed to update menu status");
    } finally {
      setMenuToggleLoadingId(null);
    }
  };

  // ================= SINGLE DELETE PRODUCT =================
  const handleDeleteProduct = (productId, productName) => {
    openModal(MODAL_TYPES.CONFIRM, {
      title: "Delete Product?",
      message: `Are you sure you want to delete "${
        productName || "this product"
      }"? This will permanently remove it from your inventory.`,
      confirmText: "Delete",
      cancelText: "Cancel",
      type: "danger",
      onConfirm: async () => {
        try {
          const res = await deleteProductApi(productId, currentUser?._id);
          if (res && res.success) {
            setAllProducts((prev) => prev.filter((p) => p._id !== productId));
            setSelectedIds((prev) => prev.filter((id) => id !== productId));
            toast.success("Product deleted successfully");
          } else {
            toast.error(res?.message || "Failed to delete product");
          }
        } catch (error) {
          toast.error(error.message || "Failed to delete product");
        }
      },
    });
  };

  // ================= MULTI-SELECT HANDLERS =================
  const handleToggleSelect = (productId) => {
    setSelectedIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredProducts.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredProducts.map((p) => p._id));
    }
  };

  // ================= BULK ACTIONS =================
  const handleBulkMenuVisibility = async (status) => {
    if (selectedIds.length === 0 || bulkAction) return;
    const targetIds = [...selectedIds];
    setBulkAction(status ? "show" : "hide");

    // Optimistic update
    setAllProducts((prev) =>
      prev.map((p) =>
        targetIds.includes(p._id) ? { ...p, show_in_menu: status } : p
      )
    );

    try {
      await Promise.all(
        targetIds.map((id) =>
          toggleProductMenuStatusApi(id, currentUser?._id, status)
        )
      );
      toast.success(
        status
          ? `${countProducts(targetIds.length)} listed in store menu!`
          : `${countProducts(targetIds.length)} hidden from store menu!`
      );
      setSelectedIds([]);
    } catch (err) {
      toast.error("Some updates could not be completed. Refreshing list...");
      await fetchProducts();
    } finally {
      setBulkAction(null);
    }
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0 || bulkAction) return;

    openModal(MODAL_TYPES.CONFIRM, {
      title: `Delete ${selectedIds.length} Products?`,
      message: `Are you sure you want to permanently delete these ${selectedIds.length} selected products? This action cannot be undone.`,
      confirmText: "Delete Selected",
      cancelText: "Cancel",
      type: "danger",
      onConfirm: async () => {
        setBulkAction("delete");
        try {
          await Promise.all(
            selectedIds.map((id) => deleteProductApi(id, currentUser?._id))
          );
          setAllProducts((prev) =>
            prev.filter((p) => !selectedIds.includes(p._id))
          );
          toast.success(`${countProducts(selectedIds.length)} deleted successfully`);
          setSelectedIds([]);
        } catch (err) {
          toast.error("Failed to delete some products. Refreshing...");
          await fetchProducts();
        } finally {
          setBulkAction(null);
        }
      },
    });
  };

  // ================= RESET ALL FILTERS =================
  const handleResetFilters = () => {
    setSearchValue("");
    setMenuFilter("all");
    setStockFilter("all");
    setOfferFilter("all");
    setWeightTypeFilter("all");
    setSortBy(DEFAULT_SORT);
    setSelectedIds([]);
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchTerm !== "" ||
    menuFilter !== "all" ||
    stockFilter !== "all" ||
    offerFilter !== "all" ||
    weightTypeFilter !== "all" ||
    sortBy !== DEFAULT_SORT;

  // ================= LOADING STATE =================
  if (loading && allProducts.length === 0) {
    return <ProductListSkeleton />;
  }

  // ================= EMPTY STATE (NO PRODUCTS) =================
  if (!loading && allProducts.length === 0) {
    return <EmptyProducts />;
  }

  return (
    <div className="space-y-3.5 font-sans">
      {/* ================= 1. PAGE HEADER (ONE-LINE CLEAN LAYOUT) ================= */}
      <div className="bg-white rounded-2xl border border-gray-200/90 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5">
          {/* Left: Title & Subtitle */}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 mb-0.5">
              <Link
                to="/dashboard"
                className="hover:text-emerald-700 transition-colors"
              >
                Dashboard
              </Link>
              <span>/</span>
              <span className="text-emerald-700 font-bold">Menu</span>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight whitespace-nowrap">
                Store Menu
              </h1>
              <span className="px-2 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-200/80 whitespace-nowrap">
                {allProducts.length} Items
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5 font-medium whitespace-normal sm:whitespace-nowrap truncate">
              Manage menu items, pricing, stock availability, and visibility.
            </p>
          </div>

          {/* Right: Actions Header Buttons */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
            {/* Refresh */}
            <button
              type="button"
              onClick={() => fetchProducts(true)}
              disabled={refreshing}
              className="p-2 sm:px-3 sm:py-2 rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 active:scale-95 transition-all shadow-xs cursor-pointer flex items-center gap-1.5 text-xs font-bold whitespace-nowrap"
              title="Refresh Products"
            >
              <RefreshCw
                size={14}
                className={refreshing ? "animate-spin text-emerald-600" : ""}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            {/* Add Product */}
            <button
              type="button"
              onClick={() => navigate("/addproducts")}
              className="px-3.5 py-2 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 active:scale-95 text-emerald-800 font-bold text-xs transition-all flex items-center cursor-pointer shrink-0 whitespace-nowrap"
            >
              <span>Add Product</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================= 2. FILTER, SEARCH & CONTROLS ================= */}
      <div className="bg-white rounded-2xl border border-gray-200/90 p-3.5 sm:p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          {/* Live Search Input */}
          <div className="relative flex-1 min-w-[200px]">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search by product name, ID, price..."
              className="w-full pl-9 pr-9 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs sm:text-sm font-medium text-gray-800 placeholder-gray-400 outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => setSearchValue("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 rounded-full cursor-pointer"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Filter Dropdowns & Controls */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1 sm:pb-0 shrink-0">
            {/* Menu Visibility Filter */}
            <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 whitespace-nowrap">
              <Eye size={13} className="text-gray-500" />
              <select
                aria-label="Filter by menu visibility"
                value={menuFilter}
                onChange={(e) => setMenuFilter(e.target.value)}
                className="bg-transparent text-xs font-bold text-gray-700 outline-none cursor-pointer"
              >
                <option value="all">All Menu Status</option>
                <option value="in_menu">Listed in Menu</option>
                <option value="hidden">Hidden from Menu</option>
              </select>
            </div>

            {/* Stock Status Filter */}
            <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 whitespace-nowrap">
              <Package size={13} className="text-gray-500" />
              <select
                aria-label="Filter by stock"
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
                className="bg-transparent text-xs font-bold text-gray-700 outline-none cursor-pointer"
              >
                <option value="all">All Stock</option>
                <option value="in_stock">In Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 whitespace-nowrap">
              <SlidersHorizontal size={13} className="text-gray-500" />
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                className="bg-transparent text-xs font-bold text-gray-700 outline-none cursor-pointer"
              >
                <option value="name_asc">Name: A to Z</option>
                <option value="name_desc">Name: Z to A</option>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="margin_high">Highest Margin</option>
                <option value="stock_in">In Stock First</option>
                <option value="stock_out">Out of Stock First</option>
                <option value="weight_low">Weight: Low to High</option>
                <option value="weight_high">Weight: High to Low</option>
                <option value="menu_shown">In Menu First</option>
                <option value="menu_hidden">Hidden First</option>
              </select>
            </div>

            {/* View Mode Toggle (Table / Grid) */}
            <div className="flex items-center p-0.5 bg-gray-100 rounded-xl border border-gray-200/80 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === "table"
                    ? "bg-white text-emerald-700 shadow-xs font-bold"
                    : "text-gray-500 hover:text-gray-800"
                }`}
                title="Table View"
              >
                <List size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-white text-emerald-700 shadow-xs font-bold"
                    : "text-gray-500 hover:text-gray-800"
                }`}
                title="Grid Cards View"
              >
                <LayoutGrid size={15} />
              </button>
            </div>

            {/* Reset Filters button */}
            {/* Always in place, so the search bar keeps its width */}
            <button
              type="button"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-xl transition-colors border shrink-0 whitespace-nowrap border-rose-200 text-rose-600 hover:text-rose-700 hover:bg-rose-50 cursor-pointer disabled:border-gray-200 disabled:text-gray-400 disabled:bg-transparent disabled:cursor-default"
              title="Reset all search and filters"
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* ================= 4. BULK ACTIONS FLOATING / INLINE BAR ================= */}
        {selectedIds.length > 0 && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 animate-fadeIn">
            <p className="text-xs font-semibold text-gray-600">
              <b className="text-gray-900">{selectedIds.length}</b>{" "}
              {selectedIds.length === 1 ? "Product" : "Products"} Selected
            </p>

            <div className="flex items-center gap-2 flex-wrap">
              <BulkButton
                icon={Eye}
                label="Show in Menu"
                color="green"
                isLoading={bulkAction === "show"}
                disabled={Boolean(bulkAction)}
                onClick={() => handleBulkMenuVisibility(true)}
              />
              <BulkButton
                icon={EyeOff}
                label="Hide from Menu"
                color="gray"
                isLoading={bulkAction === "hide"}
                disabled={Boolean(bulkAction)}
                onClick={() => handleBulkMenuVisibility(false)}
              />
              <BulkButton
                icon={Trash2}
                label="Delete Selected"
                color="red"
                isLoading={bulkAction === "delete"}
                disabled={Boolean(bulkAction)}
                onClick={handleBulkDelete}
              />
              <BulkButton
                label="Clear"
                color="gray"
                disabled={Boolean(bulkAction)}
                onClick={() => setSelectedIds([])}
              />
            </div>
          </div>
        )}

        {/* ================= 5. PRODUCT LIST CONTENT (TABLE OR GRID) ================= */}
        {filteredProducts.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <Package size={36} className="text-gray-300 mb-2.5" />
            <h3 className="text-sm font-bold text-gray-700">
              No products found matching your filters
            </h3>
            <p className="text-xs text-gray-400 max-w-xs mt-1">
              Try changing your search term or clearing active filters.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-3.5 px-3.5 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl hover:bg-emerald-100 transition-colors cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        ) : viewMode === "table" ? (
          <ProductTable
            allProducts={paginatedProducts}
            sortBy={sortBy}
            onSortChange={handleSortChange}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onSelectAll={handleSelectAll}
            onToggleMenuStatus={handleToggleMenuStatus}
            onDeleteProduct={handleDeleteProduct}
            menuToggleLoadingId={menuToggleLoadingId}
            isBulkRunning={Boolean(bulkAction)}
          />
        ) : (
          <ProductGridView
            products={paginatedProducts}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onToggleMenuStatus={handleToggleMenuStatus}
            onDeleteProduct={handleDeleteProduct}
            menuToggleLoadingId={menuToggleLoadingId}
            isBulkRunning={Boolean(bulkAction)}
          />
        )}

        {/* ================= 6. PAGINATION CONTROLS ================= */}
        <Pagination
          page={currentPage}
          perPage={itemsPerPage}
          totalItems={totalItems}
          itemName="products"
          onPageChange={setCurrentPage}
          onPerPageChange={(count) => {
            setItemsPerPage(count);
            setCurrentPage(1);
          }}
        />
      </div>
    </div>
  );
}

export default ProductListPage;
