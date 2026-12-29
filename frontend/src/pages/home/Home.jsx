import React, { Suspense, useState } from "react";
import { Hero, Footer, BlogSection } from "../../components";
import { bottom_banner } from "@/assets";
import Category from "./Category";
import { useSelector } from "react-redux";
import { leftPanelItems } from "@/constants/navigation";
import {
  Truck,
  Leaf,
  Coins,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import PageLoader from "@/components/common/PageLoader";
import MobileBottomNav from "@/components/navigation/MobileBottomNav";

const BANNER_SIZES = "(min-width: 768px) 46vw, 88vw";

function Home() {
  const location = useLocation();
  const { user: currentUser, isAuthenticated: isLogin } = useSelector(
    (state) => state.auth
  );
  const guestCart = useSelector((state) => state.cart.guestCart || []);

  const cartItems = isLogin ? (currentUser?.myCart || []) : guestCart;
  const userRole = currentUser?.role || "customer";
  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState(true);

  // If user is NOT logged in: Do NOT show left panel sidebar!
  if (!isLogin) {
    if (location.pathname === "/") {
      const items = [
        {
          text: "Fastest Delivery",
          text_info: "Groceries delivered in under 30 minutes.",
          icon: <Truck size={24} />,
        },
        {
          text: "Freshness Guaranteed",
          text_info: "Fresh produce straight from the source.",
          icon: <Leaf size={24} />,
        },
        {
          text: "Affordable Prices",
          text_info: "Quality groceries at unbeatable prices.",
          icon: <Coins size={24} />,
        },
        {
          text: "Trusted by Thousands",
          text_info: "Loved by 10,000+ happy customers.",
          icon: <ShieldCheck size={24} />,
        },
      ];
      return (
        <div className="h-full flex flex-col bg-white overflow-y-auto custom-scrollbar">
          <main>
            <Hero />
            <Category />
            <BlogSection />
            <section className="px-4 sm:px-6 lg:px-10 py-10 sm:py-14 bg-gray-50/80">
              <div className="mx-auto max-w-[100rem] flex flex-col md:flex-row gap-8 md:gap-12 bg-gradient-to-br from-sky-100 to-blue-200 rounded-3xl p-5 sm:p-8 lg:p-10 md:items-center shadow-sm">
                {/* left  */}
                <div className="w-full md:w-1/2 shrink-0">
                  <picture>
                    <source type="image/avif" srcSet={bottom_banner.avif} sizes={BANNER_SIZES} />
                    <source type="image/webp" srcSet={bottom_banner.webp} sizes={BANNER_SIZES} />
                    <img
                      src={bottom_banner.src}
                      width={bottom_banner.width}
                      height={bottom_banner.height}
                      loading="lazy"
                      alt="bottom banner image"
                      className="w-full h-auto rounded-2xl object-contain"
                    />
                  </picture>
                </div>
                {/* right  */}
                <div className="w-full">
                  <div>
                    <div className="text-green-700 text-2xl sm:text-3xl lg:text-4xl font-semibold mb-5 leading-tight">
                      <p>Why We Are the Best?</p>
                    </div>
                    {items.map((item, i) => {
                      return (
                        <div key={i} className="flex items-center gap-3 sm:gap-4 my-3">
                          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-green-700 border border-green-100 shadow-sm flex-shrink-0">
                            {item.icon}
                          </div>
                          <div>
                            <p className="font-semibold text-base sm:text-lg lg:text-xl text-[#364153]">
                              {item.text}
                            </p>
                            <p className="text-[#7b7985] text-xs sm:text-sm">
                              {item.text_info}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          </main>
          <Footer />
        </div>
      );
    }

    // For public routes (/stores, /cart, /product/:id, etc.) when NOT logged in:
    return (
      <div className="h-full flex flex-col bg-gray-50 overflow-y-auto custom-scrollbar">
        <main className="flex-1 max-w-[100rem] w-full mx-auto p-4 sm:px-6 sm:py-6 lg:px-10">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
        <Footer />
      </div>
    );
  }

  const menuItems = leftPanelItems.filter(
    (item) =>
      (userRole === "customer" && item.showToCustomer) ||
      (userRole === "seller" && item.showToSeller) ||
      (userRole === "driver" && item.showToDriver),
  );

  // If user IS logged in: Render Dashboard / Sidebar panel layout!
  return (
    <div className="flex h-full overflow-hidden relative">
      {/* Left panel (Desktop & Tablet only - hidden on mobile) */}
      <aside
        className={`hidden md:flex flex-col bg-white h-full shrink-0 overflow-y-auto scrollbar-none [&::-webkit-scrollbar]:hidden border-r border-gray-200/80 transition-[width] duration-200 ${
          isLeftPanelOpen ? "w-52" : "w-16"
        }`}
      >
        <div className={`flex px-3 pt-3 ${isLeftPanelOpen ? "justify-end" : "justify-center"}`}>
          <button
            type="button"
            aria-label={isLeftPanelOpen ? "Collapse menu" : "Expand menu"}
            title={isLeftPanelOpen ? "Collapse menu" : "Expand menu"}
            onClick={() => setIsLeftPanelOpen((prev) => !prev)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors"
          >
            {isLeftPanelOpen ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}
          </button>
        </div>

        <nav aria-label="Main menu" className="px-3 pt-1 pb-4 space-y-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              aria-label={item.children}
              title={isLeftPanelOpen ? undefined : item.children}
              className={({ isActive }) =>
                `flex items-center gap-3 w-full h-9 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  isLeftPanelOpen ? "px-3" : "justify-center"
                } ${
                  isActive
                    ? "bg-green-800 text-white shadow-sm"
                    : "text-gray-600 hover:bg-green-50 hover:text-green-800"
                }`
              }
            >
              <span className="relative flex items-center justify-center shrink-0">
                {item.svg}
                {item.to === "/cart" && cartItems?.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-green-500 ring-2 ring-white" />
                )}
              </span>
              {isLeftPanelOpen && <span>{item.children}</span>}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main content panel */}
      <main className="flex-1 h-full bg-gray-100 p-4 sm:p-5 pb-20 md:pb-5 overflow-y-auto [scrollbar-gutter:stable] custom-scrollbar">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav />
    </div>
  );
}

export default Home;