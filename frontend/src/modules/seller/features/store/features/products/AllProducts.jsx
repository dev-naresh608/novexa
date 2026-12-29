import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import ProductBuyCard from "./ProductBuyCard";
import api from "@/configs/api";
import { Store, ArrowLeft } from "lucide-react";
import { track } from "@/analytics";

function AllProducts() {
  const { restId = null } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [totalProducts, setTotalProducts] = useState([]);
  const [storeInfo, setStoreInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const productsList = useSelector((state) => state.product.productsList);
  const { isAuthenticated: isLogin } = useSelector((state) => state.auth);

  const storeName = storeInfo?.store_name;
  useEffect(() => {
    if (storeName) track("Store opened", { store: storeName });
  }, [storeName]);

  useEffect(() => {
    let isMounted = true;
    const passedState = location.state;

    // 1. If store details were passed from StoreCard navigation, reuse them instantly!
    if (passedState && passedState.store_name) {
      const isClosed = passedState.is_store_open === false;
      if (isMounted) {
        setStoreInfo({
          store_name: passedState.store_name,
          store_address: passedState.store_address,
          store_type: passedState.store_type,
          is_store_open: !isClosed,
        });
      }

      // If store is closed, skip ALL network requests (0 API calls!)
      if (isClosed) {
        if (isMounted) {
          setTotalProducts([]);
          setIsLoading(false);
        }
        return;
      }
    }

    const fetchProductAndStore = async () => {
      if (!restId) {
        if (isMounted) {
          setTotalProducts(productsList || []);
          setIsLoading(false);
        }
        return;
      }

      try {
        setIsLoading(true);

        // 2. Only fetch store details if NOT already passed in location.state (e.g. direct URL / browser refresh)
        if (!passedState || !passedState.store_name) {
          const storeRes = await api.get(`/stores/${restId}`);
          if (!isMounted) return;

          const currentStore = storeRes.data?.store || null;
          setStoreInfo(currentStore);

          if (currentStore && currentStore.is_store_open === false) {
            setTotalProducts([]);
            setIsLoading(false);
            return;
          }
        }

        // 3. Exactly 1 API call for store menu products!
        const productsRes = await api.get(`/stores/allproducts/${restId}`);
        if (!isMounted) return;

        if (productsRes.data?.success) {
          setTotalProducts(productsRes.data.result || []);
        } else {
          setTotalProducts([]);
        }
      } catch {
        if (isMounted) setTotalProducts([]);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchProductAndStore();
    return () => {
      isMounted = false;
    };
  }, [productsList, restId, location.state]);

  const isStoreOpen = storeInfo ? storeInfo.is_store_open !== false : true;

  // 1. Unified Full Page Skeleton while loading - no half-static elements
  if (isLoading) {
    return (
      <div
        aria-hidden="true"
        className={`py-0 min-h-screen select-none pointer-events-none space-y-4 ${
          isLogin ? "" : "mb-10"
        }`}
      >
        {/* Shimmer Breadcrumb */}
        <div className="h-4 w-40 bg-gray-200/90 rounded-md skeleton-shimmer" />

        {/* Shimmer Grid of Product Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-4">
          {[...Array(6)].map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-gray-100 rounded-2xl shadow-xs p-2.5 sm:p-3 space-y-2.5"
            >
              <div className="w-full aspect-square bg-gray-100/90 rounded-xl skeleton-shimmer" />
              <div className="space-y-1.5">
                <div className="h-3.5 bg-gray-200/90 rounded w-3/4 skeleton-shimmer" />
                <div className="h-3 bg-gray-100 rounded w-1/3 skeleton-shimmer" />
                <div className="flex items-center justify-between mt-2 pt-1 border-t border-gray-50">
                  <div className="h-4 bg-gray-200/90 rounded w-12 skeleton-shimmer" />
                  <div className="h-7 bg-emerald-50 rounded-xl w-14 sm:w-16 skeleton-shimmer" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`py-0 min-h-screen ${
        isLogin ? "" : "mb-10"
      }`}
    >
      {/* Breadcrumbs - horizontally scrollable without breaking on small screens */}
      <nav className="flex mb-3 sm:mb-4 overflow-x-auto scrollbar-none whitespace-nowrap py-1" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1 md:space-x-2 text-xs sm:text-sm font-semibold">
          <li className="inline-flex items-center">
            <Link
              to={isLogin ? "/dashboard" : "/"}
              className="inline-flex items-center text-gray-500 hover:text-green-700 transition-colors"
            >
              Novexa
            </Link>
          </li>
          <li>
            <div className="flex items-center">
              <span className="text-gray-400 mx-1 sm:mx-1.5">/</span>
              <Link
                to="/stores"
                className="text-gray-500 hover:text-green-700 transition-colors"
              >
                Stores
              </Link>
            </div>
          </li>
          {storeInfo?.store_name && (
            <li>
              <div className="flex items-center">
                <span className="text-gray-400 mx-1 sm:mx-1.5">/</span>
                <span className="text-gray-600 font-medium truncate max-w-[150px] sm:max-w-xs">
                  {storeInfo.store_name}
                </span>
              </div>
            </li>
          )}
          <li aria-current="page">
            <div className="flex items-center">
              <span className="text-gray-400 mx-1 sm:mx-1.5">/</span>
              <span className="text-emerald-700 font-bold underline px-2 py-0.5 rounded-full border border-green-100 text-[11px] sm:text-xs">
                Menu
              </span>
            </div>
          </li>
        </ol>
      </nav>

      <h1 className="sr-only">{storeInfo?.store_name || "Store"} menu</h1>

      {!isStoreOpen ? (
        /* CLOSED STORE VIEW */
        <div className="bg-white rounded-3xl p-6 sm:p-14 text-center border border-gray-200/90 shadow-xs max-w-2xl mx-auto my-8">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-amber-50 text-amber-600 border border-amber-200/80 rounded-3xl flex items-center justify-center mx-auto mb-4 sm:mb-5 shadow-xs">
            <Store size={34} strokeWidth={1.8} />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold bg-red-100 text-red-700 border border-red-200 mb-3 uppercase tracking-wider">
            Closed Currently
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            {storeInfo?.store_name || "This Store"} is Currently Closed
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-2 max-w-md mx-auto leading-relaxed">
            The seller has temporarily paused store operations and is not accepting new orders at this time. Menu items are unavailable until the store re-opens.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/stores")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all cursor-pointer"
            >
              <ArrowLeft size={16} />
              Browse Other Active Stores
            </button>
          </div>
        </div>
      ) : !totalProducts || totalProducts.length === 0 ? (
        <div className="flex min-h-[50vh] flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-3 text-gray-400">
            <Store size={30} />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-gray-700">
            No Menu Items Available
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 max-w-sm">
            There are no products listed in this store menu right now.
          </p>
          <button
            type="button"
            onClick={() => navigate("/stores")}
            className="mt-4 text-xs sm:text-sm font-semibold text-emerald-700 hover:underline cursor-pointer border-none bg-transparent"
          >
            ← Back to Stores
          </button>
        </div>
      ) : (
        /* ACTIVE STORE PRODUCTS GRID - Responsive 2 columns on mobile, scaling up cleanly */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-4">
          {totalProducts?.map((p, index) => (
            <ProductBuyCard
              name={p.product_name}
              src={p.product_url}
              price={p.product_selling_price}
              id={p._id}
              key={p._id || index}
              is_product_in_stock={p.is_product_in_stock}
              is_offer_available={p.is_offer_available}
              offer_price={p.product_offer_price}
              is_store_open={isStoreOpen}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default AllProducts;
