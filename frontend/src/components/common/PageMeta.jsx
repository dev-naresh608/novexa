import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getPostBySlug } from "@/modules/blog/data/posts";

const HOME = {
  title: "Novexa",
  description:
    "Order groceries and everyday essentials from trusted local stores on Novexa. Browse stores by category, pay online or on delivery, and track your order.",
};

// First match wins. Pages without a description keep the home page one.
const PAGES = [
  [/^\/stores\/?$/, "Stores", "Browse every store on Novexa, search by name and filter by category."],
  [/^\/stores\//, "Store menu"],
  [/^\/allproduct/, "Products"],
  [/^\/product\//, "Product details"],
  [/^\/cart/, "Your cart"],
  [/^\/blog\/?$/, "Blog", "Seller journeys, delivery know-how, seasonal picks and the latest news from Novexa."],
  [/^\/privacy-policy/, "Privacy Policy", "What data Novexa collects, why it is needed and how to have it removed."],
  [/^\/terms-and-conditions/, "Terms of Service", "The rules for customers, sellers and drivers who use Novexa."],
  [/^\/refund-policy/, "Refund Policy", "How cancellations, damaged items and refunds work on Novexa."],
  [/^\/help-support/, "Help & Support", "Contact Novexa support and find answers about your order."],
  [/^\/dashboard/, "Dashboard"],
  [/^\/orders\/./, "Order details"],
  [/^\/orders/, "Orders"],
  [/^\/deliveryHistory/, "Delivery history"],
  [/^\/active-orders/, "Current orders"],
  [/^\/allnotifications/, "Notifications"],
  [/^\/(favourite|wishlist)/, "Favourite stores"],
  [/^\/addproducts/, "Add product"],
  [/^\/product-list/, "Menu"],
  [/^\/earnings/, "Earnings"],
  [/^\/vehicleDetails/, "Vehicle details"],
  [/^\/profile\/payments/, "Payments"],
  [/^\/profile/, "Profile"],
  [/^\/setting/, "Settings"],
  [/^\/(payment\/)?success/, "Payment successful"],
  [/^\/(payment\/)?cancel/, "Payment cancelled"],
];

const getPageMeta = (pathname) => {
  if (pathname === "/") return HOME;

  const post = getPostBySlug(pathname.match(/^\/blog\/([^/]+)/)?.[1]);
  if (post) return { title: `${post.title} | Novexa`, description: post.excerpt };

  const page = PAGES.find(([pattern]) => pattern.test(pathname));
  if (!page) return HOME;
  const [, title, description = HOME.description] = page;
  return { title: `${title} | Novexa`, description };
};

/** Keeps the tab title, description and canonical link in step with the route. */
export default function PageMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const { title, description } = getPageMeta(pathname);
    document.title = title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = window.location.origin + pathname;
  }, [pathname]);

  return null;
}
