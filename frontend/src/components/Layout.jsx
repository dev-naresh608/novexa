import React, { Suspense, lazy } from "react";
import { Header, Footer } from ".";
import { Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { ToastContainer } from "react-toastify";
import { ModalProvider } from "./ui/modal";
import ScrollToTop from "./common/ScrollToTop";
import PageMeta from "./common/PageMeta";
import { ErrorBoundary } from "./common";
import PageLoader from "./common/PageLoader";
import { useAfterLoad } from "@/hooks/useAfterLoad";
import { useNovieHidden } from "@/app/avatar/novieVisibility";

// Not needed for the first paint, so these load after the page instead of
// holding it up. The drawer also loads at once if the visitor opens the cart.
const CartDrawer = lazy(() => import("@/modules/cart/components/CartDrawer"));
const MascotCompanion = lazy(() => import("@/app/avatar/MascotCompanion"));

function Layout() {
  const location = useLocation();
  const showExtras = useAfterLoad();
  const isLogin = useSelector((state) => state.auth.isAuthenticated);
  const isNovieHidden = useNovieHidden();
  const showMascot = useAfterLoad(1500) && !isNovieHidden;
  const isCartDrawerOpen = useSelector((state) => state.cart.isCartDrawerOpen);

  return (
    <ModalProvider>
      <ScrollToTop />
      <PageMeta />
      <div
        className="flex flex-col h-screen overflow-hidden"
        data-signed-in={isLogin || undefined}
      >
        <Header />
        <div className="flex-1 overflow-hidden">
          <ErrorBoundary resetKey={location.pathname}>
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </div>
      </div>
      <ErrorBoundary resetKey={location.pathname}>
        {(showExtras || isCartDrawerOpen) && (
          <Suspense fallback={null}>
            <CartDrawer />
          </Suspense>
        )}
      </ErrorBoundary>
      <ErrorBoundary>
        {showMascot && (
          <Suspense fallback={null}>
            <MascotCompanion />
          </Suspense>
        )}
      </ErrorBoundary>
      <ToastContainer
          position="top-right"
          autoClose={500}
          hideProgressBar={false}
          newestOnTop={true}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />

    </ModalProvider>
  );
}

export default Layout;
