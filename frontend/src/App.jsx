import { lazy, useEffect } from "react";
import { Home } from "./pages/home";

import {
  Layout,
  useModal,
  MODAL_TYPES,
  ErrorBoundary,
  RouteErrorFallback,
} from "./components";

import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
  useNavigate,
  useParams,
  useSearchParams,
  Outlet,
  Navigate,
} from "react-router-dom";

import { useSelector, useDispatch } from "react-redux";
import { rotateToken } from "./modules/auth/store/authThunk";
import { fetchUnreadCountThunk } from "./modules/notification/store/notificationSlice";

// Route pages load on demand so the first visit only downloads what it needs.
const Profile = lazy(() => import("./modules/profile/pages/Profile.jsx"));
const PersonalInfo = lazy(() => import("./modules/profile/components/PersonalInfo.jsx"));
const Setting = lazy(() => import("./modules/profile/components/Setting.jsx"));
const Payments = lazy(() => import("./modules/payment/pages/Payments.jsx"));
const PaymentSuccess = lazy(() => import("./modules/payment/pages/PaymentSuccess.jsx"));
const PaymentCancel = lazy(() => import("./modules/payment/pages/PaymentCancel.jsx"));
const Orders = lazy(() => import("./modules/order/order-history/pages/OrdersPage.jsx"));
const OrderDetail = lazy(() => import("./modules/order/order-history/pages/OrderDetailPage.jsx"));
const CartPage = lazy(() => import("./modules/cart/pages/CartPage.jsx"));
const ProductListPage = lazy(() => import("./modules/seller/pages/ProductListPage.jsx"));
const ProductDetailPage = lazy(() => import("./modules/seller/pages/ProductDetailPage.jsx"));
const AddProduct = lazy(() => import("./modules/seller/pages/AddProduct.jsx"));
const ActiveOrders = lazy(() => import("./modules/order/active-orders/ActiveOrders.jsx"));
const Wishlist = lazy(() => import("./modules/wishlist/pages/Wishlist.jsx"));
const Category = lazy(() => import("./pages/home/Category.jsx"));
const Dashboard = lazy(() => import("./modules/dashboard/pages/Dashboard.jsx"));
const DeliveryHistory = lazy(() => import("./modules/driver/DeliveryHistory.jsx"));
const VehicleDetails = lazy(() => import("./modules/driver/VehicleDetails.jsx"));
const Earnings = lazy(() => import("./modules/driver/Earnings.jsx"));
const ShowAllNotifications = lazy(() => import("./modules/notification/ShowAllNotifications.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));
const AllProducts = lazy(() => import("./modules/seller/features/store/features/products/AllProducts.jsx"));
const CategoryWiseProducts = lazy(() => import("./modules/seller/features/store/pages/CategoryWiseProducts.jsx"));
const SearchProduct = lazy(() => import("./modules/seller/features/store/features/products/SearchProduct.jsx"));
const AllStores = lazy(() => import("./modules/seller/features/store/pages/AllStores.jsx"));
const BlogListPage = lazy(() => import("./modules/blog/pages/BlogListPage.jsx"));
const BlogPostPage = lazy(() => import("./modules/blog/pages/BlogPostPage.jsx"));
const LegalPage = lazy(() => import("./pages/legal/LegalPage.jsx"));

const LoginRedirect = () => {
  const { openModal } = useModal();
  const navigate = useNavigate();
  useEffect(() => {
    navigate("/", { replace: true });
    openModal(MODAL_TYPES.LOGIN);
  }, [openModal, navigate]);
  return null;
};

const SignupRedirect = () => {
  const { openModal } = useModal();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const role = searchParams.get("role");

  useEffect(() => {
    navigate(role ? `/?role=${role}` : "/", { replace: true });
    openModal(MODAL_TYPES.SIGNUP, { role: role || "customer" });
  }, [openModal, navigate, role]);
  return null;
};

const HomeIndexRoute = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  if (isAuthenticated) {
    return <Dashboard />;
  }
  return null;
};

const CategoryWiseRedirect = () => {
  const { catName } = useParams();
  return (
    <Navigate
      to={`/stores?category=${encodeURIComponent(catName || "")}`}
      replace
    />
  );
};

const ProtectedRoute = () => {
  const { isAuthenticated, isCheckingAuth } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated && !isCheckingAuth) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, isCheckingAuth, navigate]);

  if (isCheckingAuth) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-semibold text-gray-400">Verifying session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <Outlet />;
};

// Customer / Guest browsing route guard - blocks logged in drivers and sellers from shopping/browsing routes
const CustomerOnlyBrowsingRoute = () => {
  const { isAuthenticated, user, isCheckingAuth } = useSelector((state) => state.auth);

  // If authenticated as driver or seller, redirect away to dashboard
  if (!isCheckingAuth && isAuthenticated && (user?.role === "driver" || user?.role === "seller")) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

// Route guard that blocks only driver role (allows guest, customer, and seller)
const DriverBlockedRoute = () => {
  const { isAuthenticated, user, isCheckingAuth } = useSelector((state) => state.auth);

  // If authenticated as driver, redirect away to dashboard
  if (!isCheckingAuth && isAuthenticated && user?.role === "driver") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

// Strict Role Guard for role-specific routes
const RoleRoute = ({ allowedRoles = [] }) => {
  const { isAuthenticated, user, isCheckingAuth } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated && !isCheckingAuth) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, isCheckingAuth, navigate]);

  if (isCheckingAuth) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-semibold text-gray-400">Verifying session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const role = user?.role || "customer";
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

// Built once, outside App: creating it during render remounted the whole app
// every time the user changed (login, or any cart update).
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<Layout />} errorElement={<RouteErrorFallback />}>
      {/* ! general path */}
      <Route path="/login" element={<LoginRedirect />}></Route>
      <Route path="/signup" element={<SignupRedirect />}></Route>
      {/* ! end of general paths */}

      {/* ! show in panel  */}
      <Route path="/" element={<Home />}>
        {/* Dashboard root */}
        <Route index element={<HomeIndexRoute />} />

        {/* Blog — public for everyone */}
        <Route path="blog" element={<BlogListPage />} />
        <Route path="blog/:slug" element={<BlogPostPage />} />

        {/* Legal & Support — one page, each link scrolls to its section */}
        <Route path="privacy-policy" element={<LegalPage />} />
        <Route path="terms-and-conditions" element={<LegalPage />} />
        <Route path="refund-policy" element={<LegalPage />} />
        <Route path="help-support" element={<LegalPage />} />

        {/* Customer / Guest Browsing Routes (Blocked for Driver & Seller) */}
        <Route element={<CustomerOnlyBrowsingRoute />}>
          <Route
            path="categories"
            element={<Navigate to="/stores" replace />}
          />
          <Route
            path="categories/categoryWiseProducts/:catName"
            element={<CategoryWiseRedirect />}
          />
          <Route path="cart" element={<CartPage />}></Route>
          <Route path="payment/success" element={<PaymentSuccess />} />
          <Route path="success" element={<PaymentSuccess />} />
          <Route path="payment/cancel" element={<PaymentCancel />} />
          <Route path="cancel" element={<PaymentCancel />} />
          <Route path="stores" element={<AllStores />}></Route>
          <Route path="/stores/menu/:restId" element={<AllProducts />} />
          <Route path="/stores/allproducts/:restId" element={<AllProducts />} />
          <Route path="allproduct" element={<AllProducts />}></Route>
          <Route
            path="/allproducts/searchproduct/:searchValue"
            element={<SearchProduct />}
          />
        </Route>

        {/* Product Detail Page (Accessible by Customer, Guest & Seller - Blocked for Driver) */}
        <Route element={<DriverBlockedRoute />}>
          <Route
            path="product/:productId"
            element={<ProductDetailPage />}
          ></Route>
        </Route>

        {/* General Protected Routes (All authenticated users) */}
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<Dashboard />}></Route>
          <Route path="orders" element={<Orders />}></Route>
          <Route path="orders/:orderId" element={<OrderDetail />} />
          <Route path="active-orders" element={<ActiveOrders />}></Route>
          <Route
            path="allnotifications"
            element={<ShowAllNotifications />}
          ></Route>
          <Route path="setting" element={<Setting />}></Route>
        </Route>

        {/* Customer-Only Protected Routes */}
        <Route element={<RoleRoute allowedRoles={["customer"]} />}>
          <Route path="favourite" element={<Wishlist />}></Route>
          <Route path="wishlist" element={<Wishlist />}></Route>
        </Route>

        {/* Seller-Only Protected Routes */}
        <Route element={<RoleRoute allowedRoles={["seller"]} />}>
          <Route path="addproducts" element={<AddProduct />}></Route>
          <Route path="product-list" element={<ProductListPage />}></Route>
        </Route>

        {/* Driver-Only Protected Routes */}
        <Route element={<RoleRoute allowedRoles={["driver"]} />}>
          <Route path="deliveryHistory" element={<Orders />}></Route>
          <Route path="earnings" element={<Earnings />}></Route>
          <Route path="vehicleDetails" element={<VehicleDetails />}></Route>
        </Route>
      </Route>
      {/* ! end to show in panel  */}

      {/* ! profile path  */}
      <Route element={<ProtectedRoute />}>
        <Route path="profile" element={<Profile />}>
          <Route
            path="personalinformation"
            element={<PersonalInfo />}
          ></Route>
          <Route path="payments" element={<Payments />}></Route>
          <Route path="setting" element={<Setting />}></Route>
        </Route>
      </Route>
      {/* ! end - profile path  */}
      <Route path="*" element={<NotFound />} />
    </Route>,
  ),
);

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(rotateToken());
  }, [dispatch]);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (isAuthenticated && userId) {
      dispatch(fetchUnreadCountThunk(userId));
    }
  }, [dispatch, isAuthenticated, user?._id, user?.id]);

  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
}
export default App;
