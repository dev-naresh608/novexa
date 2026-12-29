import React, { useState } from "react";
import {
  Package,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Sparkles,
  Trash2,
  Edit,
  Copy,
  Check,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import SortableHeading from "./SortableHeading";
import { formateDateTime } from "../../../../services/service";
import { toast } from "react-toastify";

// Fixed shares, so the columns don't move when other products are shown
const COLUMN_WIDTHS = [
  "4%", // checkbox
  "19.5%", // product
  "11.5%", // product id
  "10%", // price
  "13.5%", // stock
  "9.5%", // weight
  "10.5%", // show in menu
  "10%", // created
  "11.5%", // actions
];

// Cells of a product that is not in the menu
const HIDDEN_CELL = "grayscale opacity-50";

function ProductTable({
  allProducts = [],
  selectedIds = [],
  onToggleSelect,
  onSelectAll,
  onToggleMenuStatus,
  onDeleteProduct,
  menuToggleLoadingId,
  isBulkRunning = false,
  sortBy,
  onSortChange,
}) {
  const navigate = useNavigate();
  const [copiedId, setCopiedId] = useState(null);

  const isAllSelected =
    allProducts.length > 0 && selectedIds.length === allProducts.length;
  const isSomeSelected =
    selectedIds.length > 0 && selectedIds.length < allProducts.length;

  const handleCopyId = (e, id) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    toast.success("Product ID copied!", { autoClose: 1500 });
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-[300px] overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden border border-gray-200/90 rounded-2xl bg-white shadow-xs">
      <table className="w-full min-w-[960px] table-fixed text-left text-sm border-collapse">
        <colgroup>
          {COLUMN_WIDTHS.map((width, index) => (
            <col key={index} style={{ width }} />
          ))}
        </colgroup>
        {/* ================= TABLE HEAD ================= */}
        <thead className="border-b border-gray-200/90 bg-gray-50/80 text-gray-600 uppercase text-xs tracking-wider">
          <tr>
            {/* Selection Checkbox */}
            <th className="px-2.5 py-3.5 text-center whitespace-nowrap">
              <input
                type="checkbox"
                aria-label="Select all products"
                checked={isAllSelected}
                disabled={isBulkRunning}
                ref={(input) => {
                  if (input) input.indeterminate = isSomeSelected;
                }}
                onChange={onSelectAll}
                className="w-4 h-4 rounded border-gray-300 accent-emerald-700 cursor-pointer"
                title="Select all products"
              />
            </th>

            {/* Product info */}
            <SortableHeading
              orders={["name_asc", "name_desc"]}
              sortBy={sortBy}
              onSortChange={onSortChange}
            >
              Product
            </SortableHeading>

            {/* Product ID */}
            <th className="px-2.5 py-3.5 font-bold whitespace-nowrap">
              <span>Product ID</span>
            </th>

            {/* Pricing */}
            <SortableHeading
              orders={["price_low", "price_high"]}
              sortBy={sortBy}
              onSortChange={onSortChange}
            >
              Price
            </SortableHeading>

            {/* Stock Status */}
            <SortableHeading
              orders={["stock_in", "stock_out"]}
              sortBy={sortBy}
              onSortChange={onSortChange}
            >
              Stock
            </SortableHeading>

            {/* Weight / UOM */}
            <SortableHeading
              orders={["weight_low", "weight_high"]}
              sortBy={sortBy}
              onSortChange={onSortChange}
            >
              Weight
            </SortableHeading>

            {/* Show in Menu Toggle Flag */}
            <SortableHeading
              orders={["menu_shown", "menu_hidden"]}
              className="text-center"
              sortBy={sortBy}
              onSortChange={onSortChange}
            >
              Show in<wbr /> Menu
            </SortableHeading>

            {/* Created At */}
            <SortableHeading
              orders={["oldest", "newest"]}
              firstOrder="newest"
              sortBy={sortBy}
              onSortChange={onSortChange}
            >
              Created
            </SortableHeading>

            {/* Actions */}
            <th className="px-2.5 py-3.5 text-right font-bold whitespace-nowrap">
              <span>Actions</span>
            </th>
          </tr>
        </thead>

        {/* ================= TABLE BODY ================= */}
        <tbody className="divide-y divide-gray-100">
          {allProducts.map((p) => {
            const isSelected = selectedIds.includes(p._id);
            const isVisibleInMenu = p.show_in_menu !== false;
            const isInStock = p.is_product_in_stock !== false;
            const isToggling = isBulkRunning || menuToggleLoadingId === p._id;
            const cellFade = `transition duration-200 ${
              isVisibleInMenu ? "" : HIDDEN_CELL
            }`;

            return (
              <tr
                key={p._id}
                onClick={() => navigate(`/product/${p._id}`)}
                className={`cursor-pointer transition-colors duration-150 group ${
                  isSelected
                    ? "bg-emerald-50/60 hover:bg-emerald-50/90"
                    : isVisibleInMenu
                      ? "hover:bg-gray-50/80"
                      : "bg-gray-100/70 hover:bg-gray-100"
                }`}
              >
                {/* Checkbox */}
                <td
                  className="px-2.5 py-3.5 text-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    aria-label={`Select ${p.product_name}`}
                    checked={isSelected}
                    disabled={isBulkRunning}
                    onChange={() => onToggleSelect(p._id)}
                    className="w-4 h-4 rounded border-gray-300 accent-emerald-700 cursor-pointer"
                  />
                </td>

                {/* Product Info (Thumbnail + Name) */}
                <td className={`px-2.5 py-3.5 ${cellFade}`}>
                  <div className="flex items-center gap-3">
                    {/* Thumbnail */}
                    <div className="w-11 h-11 rounded-xl bg-gray-100 border border-gray-200/80 shrink-0 overflow-hidden flex items-center justify-center p-0.5 group-hover:shadow-xs transition-shadow">
                      {p.product_url ? (
                        <img
                          src={p.product_url}
                          alt={p.product_name}
                          className="w-full h-full object-contain rounded-lg"
                        />
                      ) : (
                        <Package size={18} className="text-gray-400" />
                      )}
                    </div>

                    {/* Titles */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-gray-800 text-sm leading-5 line-clamp-2 group-hover:text-emerald-700 transition-colors">
                          {p.product_name}
                        </p>
                        {p.is_offer_available === true &&
                          Number(p.product_offer_price) > 0 && (
                            <span className="flex shrink-0 items-center gap-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-black bg-rose-100 text-rose-700 border border-rose-200">
                              <Sparkles size={8} /> Offer
                            </span>
                          )}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Product ID with copy button */}
                <td className={`px-2.5 py-3.5 font-mono text-xs text-gray-600 whitespace-nowrap ${cellFade}`}>
                  <button
                    type="button"
                    onClick={(e) => handleCopyId(e, p._id)}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold transition-colors cursor-pointer"
                    title="Click to copy full Product ID"
                  >
                    <span>#{p._id?.slice(0, 8).toUpperCase()}</span>
                    {copiedId === p._id ? (
                      <Check size={12} className="text-emerald-600" />
                    ) : (
                      <Copy size={11} className="text-gray-400 opacity-60 group-hover:opacity-100" />
                    )}
                  </button>
                </td>

                {/* Pricing */}
                <td className={`px-2.5 py-3.5 whitespace-nowrap ${cellFade}`}>
                  {p.is_offer_available === true &&
                  Number(p.product_offer_price) > 0 ? (
                    <div className="flex flex-wrap items-baseline gap-x-1.5">
                      <span className="font-bold text-gray-900 text-sm">
                        ₹{p.product_offer_price}
                      </span>
                      <del className="text-xs text-gray-400 font-medium">
                        ₹{p.product_selling_price}
                      </del>
                    </div>
                  ) : (
                    <span className="font-bold text-gray-900 text-sm">
                      ₹{p.product_selling_price}
                    </span>
                  )}
                </td>

                {/* Stock Status Badge */}
                <td className={`px-2.5 py-3.5 whitespace-nowrap ${cellFade}`}>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                      isInStock
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-200/60"
                        : "bg-red-100 text-red-800 border border-red-200/60"
                    }`}
                  >
                    {isInStock ? (
                      <CheckCircle2 size={12} className="text-emerald-600" />
                    ) : (
                      <AlertTriangle size={12} className="text-red-600" />
                    )}
                    {isInStock ? "In Stock" : "Out of Stock"}
                  </span>
                </td>

                {/* Weight & UOM */}
                <td className={`px-2.5 py-3.5 whitespace-nowrap font-medium text-gray-700 text-xs ${cellFade}`}>
                  <span className="px-2 py-1 bg-gray-100 rounded-md">
                    {p.product_weight}{" "}
                    {p.product_weight_type !== "none" ? p.product_weight_type : ""}
                  </span>
                </td>

                {/* SHOW IN MENU TOGGLE SWITCH */}
                <td
                  className="px-2.5 py-3.5 whitespace-nowrap"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-center">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        aria-label={`Show ${p.product_name} in menu`}
                        disabled={isToggling}
                        checked={isVisibleInMenu}
                        onChange={() => onToggleMenuStatus(p._id, !isVisibleInMenu)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                  </div>
                </td>

                {/* Created At */}
                <td className={`px-2.5 py-3.5 text-xs text-gray-600 whitespace-nowrap font-medium ${cellFade}`}>
                  {formateDateTime(p?.createdAt, "date")}
                </td>

                {/* Action buttons */}
                <td
                  className="px-2.5 py-3.5 text-right whitespace-nowrap"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/product/${p._id}`, { state: { startEditing: true } })
                      }
                      className="p-1.5 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                      title="Edit Product"
                    >
                      <Edit size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProduct(p._id, p.product_name)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete Product"
                    >
                      <Trash2 size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Open ${p.product_name}`}
                      onClick={() => navigate(`/product/${p._id}`)}
                      className="p-1 text-gray-300 hover:text-gray-600 cursor-pointer"
                    >
                      <ChevronRight size={16} strokeWidth={2.5} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default ProductTable;
