import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShieldCheck, FileText, RotateCcw, LifeBuoy, Mail, Phone, MapPin } from "lucide-react";

const LAST_UPDATED = "December 1, 2026";

// One page for all four footer links. Each route scrolls to its section.
const SECTIONS = [
  {
    id: "privacy-policy",
    title: "Privacy Policy",
    icon: ShieldCheck,
    paragraphs: [
      "Novexa collects only the information needed to run your account and deliver your orders: your name, email, phone number, delivery addresses and order history. Sellers and drivers also share store or vehicle details. Card payments are processed securely by Stripe — we never see or store your full card number.",
      "We use your data to process orders, connect you with nearby stores and drivers, and send order updates. We share only what is needed with the seller and driver handling your order, and we never sell your personal information. You can update your details in your profile at any time, or contact us to have your account deleted.",
      "To see how Novexa is used and fix problems, we count page visits, searches, button clicks and actions such as placing an order with Umami Analytics, along with the type of device and approximate location. It uses no cookies. When you are logged in, these visits are linked to your account number and role, never to your name, email, phone number or address.",
    ],
  },
  {
    id: "terms-and-conditions",
    title: "Terms of Service",
    icon: FileText,
    paragraphs: [
      "By using Novexa you agree to provide accurate account information and to keep your login details private. Novexa is a marketplace: products are sold by independent local stores, which are responsible for their prices, stock and product quality. Delivery times shown are estimates and can vary with weather, traffic and store preparation time.",
      "Sellers must list only products they can legally sell and must keep stock and prices up to date. Drivers must deliver orders safely and as described. We may suspend accounts that misuse the platform, place fraudulent orders or harm other users. These terms may be updated from time to time; continuing to use Novexa means you accept the latest version.",
    ],
  },
  {
    id: "refund-policy",
    title: "Refund Policy",
    icon: RotateCcw,
    paragraphs: [
      "If an item arrives damaged, spoiled, missing or different from what you ordered, contact Help & Support within 24 hours of delivery with your order ID and, where possible, a photo. Approved refunds for online payments go back to your original payment method; for cash on delivery, our team will agree the refund with you.",
      "To cancel an order, contact Help & Support before the store starts preparing it. Once an order is being prepared or is out for delivery, it can no longer be cancelled. Fresh produce, dairy and cooked food can't be returned for change-of-mind reasons, but quality issues are always covered.",
    ],
  },
  {
    id: "help-support",
    title: "Help & Support",
    icon: LifeBuoy,
    paragraphs: [
      "Most questions about an order — where it is, what's in it, and what it cost — can be answered from the Orders page in your account. For anything else, reach us by email or phone and include your order ID so we can help faster.",
      "Our support team is available every day from 8 AM to 10 PM IST. We aim to reply to emails within a few hours, and urgent delivery issues are handled first.",
    ],
  },
];

const CONTACTS = [
  { icon: Mail, label: "Email", value: "support@example.com", href: "mailto:support@example.com" },
  { icon: Phone, label: "Phone", value: "+91 01234 56789", href: "tel:+910123456789" },
  { icon: MapPin, label: "Office", value: "Ahmedabad, Gujarat, India" },
];

function LegalPage() {
  const { pathname } = useLocation();
  const activeId = pathname.replace(/^\//, "");

  useEffect(() => {
    // Wait a tick so the app's scroll-to-top on route change runs first.
    const timer = setTimeout(() => {
      const el = document.getElementById(activeId);
      if (el) el.scrollIntoView({ block: "start" });
    }, 150);
    return () => clearTimeout(timer);
  }, [activeId]);

  return (
    <div className="py-2 sm:py-4">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-green-700">
          Legal & Support
        </span>
        <h1 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 tracking-tight">
          Policies and help
        </h1>
        <p className="mt-2 text-sm text-gray-500">Last updated {LAST_UPDATED}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6 lg:gap-10 items-start">
        {/* Section nav */}
        <nav className="lg:sticky lg:top-4 flex lg:flex-col gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {SECTIONS.map(({ id, title, icon: Icon }) => (
            <Link
              key={id}
              to={`/${id}`}
              replace
              className={`shrink-0 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold border transition-colors ${
                activeId === id
                  ? "bg-green-700 text-white border-green-700"
                  : "bg-white text-gray-600 border-gray-200 hover:border-green-400 hover:text-green-700"
              }`}
            >
              <Icon className="w-4 h-4" />
              {title}
            </Link>
          ))}
        </nav>

        {/* Sections */}
        <div className="space-y-6 min-w-0">
          {SECTIONS.map(({ id, title, icon: Icon, paragraphs }) => (
            <section
              key={id}
              id={id}
              className={`scroll-mt-4 rounded-2xl border bg-white p-5 sm:p-7 shadow-sm ${
                activeId === id ? "border-green-300 ring-1 ring-green-200" : "border-gray-100"
              }`}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-green-50 text-green-700 shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">{title}</h2>
              </div>
              {paragraphs.map((text, i) => (
                <p key={i} className="text-sm sm:text-[15px] text-gray-600 leading-relaxed mt-3 first:mt-0">
                  {text}
                </p>
              ))}

              {id === "help-support" && (
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {CONTACTS.map(({ icon: CIcon, label, value, href }) => {
                    const inner = (
                      <>
                        <CIcon className="w-4 h-4 text-green-700 shrink-0" />
                        <span className="min-w-0">
                          <span className="block text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                            {label}
                          </span>
                          <span className="block text-sm font-medium text-gray-800 truncate">
                            {value}
                          </span>
                        </span>
                      </>
                    );
                    const cls =
                      "flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3";
                    return href ? (
                      <a key={label} href={href} className={`${cls} hover:border-green-300 transition-colors`}>
                        {inner}
                      </a>
                    ) : (
                      <div key={label} className={cls}>
                        {inner}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

export default LegalPage;
