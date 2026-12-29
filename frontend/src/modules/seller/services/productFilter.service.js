// SEARCH
export const searchProductsSvc = (allProducts = [], searchValue = "") => {
  if (!allProducts || allProducts.length === 0) return [];
  if (!searchValue?.trim()) return allProducts;

  const search = searchValue.toLowerCase().trim();

  return allProducts.filter((p) => {
    const nameMatch = p.product_name?.toLowerCase().includes(search);
    const idMatch = p._id?.toLowerCase().includes(search);
    const descMatch = p.product_description?.toLowerCase().includes(search);
    const sellingPriceMatch = String(p.product_selling_price || "").includes(search);
    const costPriceMatch = String(p.product_cost_price || "").includes(search);
    const weightMatch = String(p.product_weight || "").includes(search);
    const weightTypeMatch = p.product_weight_type?.toLowerCase().includes(search);

    return (
      nameMatch ||
      idMatch ||
      descMatch ||
      sellingPriceMatch ||
      costPriceMatch ||
      weightMatch ||
      weightTypeMatch
    );
  });
};

// MULTI-CRITERIA FILTER
export const filterProductsSvc = (
  products = [],
  {
    searchValue = "",
    menuFilter = "all", // "all" | "in_menu" | "hidden"
    stockFilter = "all", // "all" | "in_stock" | "out_of_stock"
    weightTypeFilter = "all", // "all" | "g" | "kg" | "ml" | "ltr" | "none"
    offerFilter = "all", // "all" | "offers_only"
    sortBy = "name_asc", // "newest" | "oldest" | "price_low" | "price_high" | "name_asc" | "name_desc" | "margin_high"
  } = {}
) => {
  if (!products || products.length === 0) return [];

  // 1. Search
  let result = searchProductsSvc(products, searchValue);

  // 2. Menu Filter
  if (menuFilter === "in_menu") {
    result = result.filter((p) => p.show_in_menu !== false);
  } else if (menuFilter === "hidden") {
    result = result.filter((p) => p.show_in_menu === false);
  }

  // 3. Stock Filter
  if (stockFilter === "in_stock") {
    result = result.filter((p) => p.is_product_in_stock !== false);
  } else if (stockFilter === "out_of_stock") {
    result = result.filter((p) => p.is_product_in_stock === false);
  }

  // 4. Weight Type Filter
  if (weightTypeFilter && weightTypeFilter !== "all") {
    result = result.filter(
      (p) => p.product_weight_type?.toLowerCase() === weightTypeFilter.toLowerCase()
    );
  }

  // 5. Offer Filter
  if (offerFilter === "offers_only") {
    result = result.filter(
      (p) => p.is_offer_available === true && Number(p.product_offer_price) > 0
    );
  }

  // 6. Sorting
  return sortProductsSvc(result, sortBy);
};

// SORTING
const isOutOfStock = (p) => p.is_product_in_stock === false;
const isHidden = (p) => p.show_in_menu === false;
const createdAt = (p) => new Date(p.createdAt || 0).getTime();
const margin = (p) =>
  Number(p.product_selling_price || 0) - Number(p.product_cost_price || 0);

// What the buyer pays, the same price the table shows
const price = (p) =>
  p.is_offer_available === true && Number(p.product_offer_price) > 0
    ? Number(p.product_offer_price)
    : Number(p.product_selling_price || 0);

const byName = (a, b) =>
  (a.product_name || "").localeCompare(b.product_name || "", undefined, {
    sensitivity: "base",
  });

// Products without a unit come first, then liquids, solids and counted items.
// Inside a group the real amount counts: 500 g < 1 kg, 250 ml < 1 ltr
const NO_UNIT = { group: 0, size: 1 };
const WEIGHT_UNITS = {
  ml: { group: 1, size: 1 },
  ltr: { group: 1, size: 1000 },
  g: { group: 2, size: 1 },
  kg: { group: 2, size: 1000 },
  pcs: { group: 3, size: 1 },
  dozen: { group: 3, size: 12 },
};

const byWeight = (a, b) => {
  const unitA = WEIGHT_UNITS[a.product_weight_type?.toLowerCase()] || NO_UNIT;
  const unitB = WEIGHT_UNITS[b.product_weight_type?.toLowerCase()] || NO_UNIT;
  return (
    unitA.group - unitB.group ||
    Number(a.product_weight || 0) * unitA.size -
      Number(b.product_weight || 0) * unitB.size
  );
};

const COMPARE = {
  newest: (a, b) => createdAt(b) - createdAt(a),
  oldest: (a, b) => createdAt(a) - createdAt(b),
  price_low: (a, b) => price(a) - price(b),
  price_high: (a, b) => price(b) - price(a),
  name_asc: byName,
  name_desc: (a, b) => byName(b, a),
  margin_high: (a, b) => margin(b) - margin(a),
  weight_low: byWeight,
  weight_high: (a, b) => byWeight(b, a),
  menu_shown: (a, b) => isHidden(a) - isHidden(b),
  menu_hidden: (a, b) => isHidden(b) - isHidden(a),
  stock_in: (a, b) => isOutOfStock(a) - isOutOfStock(b),
  stock_out: (a, b) => isOutOfStock(b) - isOutOfStock(a),
};

export const sortProductsSvc = (products = [], sortBy = "name_asc") => {
  if (!products || products.length === 0) return [];

  // Equal products, such as two with the same price, stay in name order
  const list = [...products].sort(byName);
  return COMPARE[sortBy] ? list.sort(COMPARE[sortBy]) : list;
};

// STATS CALCULATION
export const calculateProductStats = (products = []) => {
  if (!products || products.length === 0) {
    return {
      total: 0,
      inMenu: 0,
      hidden: 0,
      inStock: 0,
      outOfStock: 0,
      hasOffers: 0,
      inMenuPercent: 0,
    };
  }

  const total = products.length;
  let inMenu = 0;
  let hidden = 0;
  let inStock = 0;
  let outOfStock = 0;
  let hasOffers = 0;

  products.forEach((p) => {
    if (p.show_in_menu !== false) {
      inMenu += 1;
    } else {
      hidden += 1;
    }

    if (p.is_product_in_stock !== false) {
      inStock += 1;
    } else {
      outOfStock += 1;
    }

    if (p.is_offer_available === true && Number(p.product_offer_price) > 0) {
      hasOffers += 1;
    }
  });

  const inMenuPercent = total > 0 ? Math.round((inMenu / total) * 100) : 0;

  return {
    total,
    inMenu,
    hidden,
    inStock,
    outOfStock,
    hasOffers,
    inMenuPercent,
  };
};

// EXPORT TO CSV
export const exportProductsToCsv = (products = []) => {
  if (!products || products.length === 0) return;

  const headers = [
    "Product ID",
    "Product Name",
    "Selling Price (INR)",
    "Cost Price (INR)",
    "Offer Price (INR)",
    "Profit Margin (INR)",
    "Weight",
    "UOM",
    "Stock Status",
    "Show in Menu",
    "Created Date",
  ];

  const rows = products.map((p) => {
    const profit = Number(p.product_selling_price || 0) - Number(p.product_cost_price || 0);
    return [
      `"${p._id || ""}"`,
      `"${(p.product_name || "").replace(/"/g, '""')}"`,
      p.product_selling_price || 0,
      p.product_cost_price || 0,
      p.product_offer_price || 0,
      profit,
      p.product_weight || 0,
      `"${p.product_weight_type || "none"}"`,
      p.is_product_in_stock !== false ? "In Stock" : "Out of Stock",
      p.show_in_menu !== false ? "Visible in Menu" : "Hidden",
      `"${p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ""}"`,
    ];
  });

  const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `products_export_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
