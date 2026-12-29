import { escapeRegex } from "../../../utils/pagination.js";

const asText = (field) => ({
  $convert: { input: field, to: "string", onError: "", onNull: "" },
});

const textMatches = (field, regex) => ({
  $expr: { $regexMatch: { input: asText(field), regex, options: "i" } },
});

/**
 * Mongo condition for the search box of the orders list. It covers what the
 * table shows: order id, name, store address, phone, status, payment and total.
 * Returns null when there is nothing to search for.
 */
export const buildOrderSearch = (rawSearch) => {
  const text = String(rawSearch || "").trim().slice(0, 100);
  // The table writes ids as "#6B1ED32F" and totals as "₹244.8"
  const plain = text.replace(/^[#₹]\s*/, "");
  if (!plain) return null;

  const contains = { $regex: escapeRegex(text), $options: "i" };
  const conditions = [
    { store_name: contains },
    { customer_name: contains },
    { store_address: contains },
    { "store_address.street": contains },
    { "store_address.city": contains },
    { payment_method: contains },
    // Stored as "out_for_delivery", shown as "Out for delivery"
    {
      order_status: {
        $regex: escapeRegex(text).replace(/\s+/g, "[ _]"),
        $options: "i",
      },
    },
  ];

  // Short pieces only match the start of an id: "71" sits somewhere inside
  // many ids and would bring up unrelated orders.
  if (/^[0-9a-f]{1,24}$/i.test(plain) && !text.startsWith("₹")) {
    conditions.push(textMatches("$_id", plain.length >= 4 ? plain : `^${plain}`));
  }

  if (/^\d+(\.\d*)?$/.test(plain) && !text.startsWith("#")) {
    conditions.push(
      textMatches("$price_detail.finalPrice", `^${escapeRegex(plain)}`),
    );
  }

  const digits = text.replace(/[\s+()-]/g, "");
  if (/^\d{4,}$/.test(digits)) {
    // Phones are saved without the country code
    const phone = digits.length === 12 ? digits.replace(/^91/, "") : digits;
    conditions.push(
      { customer_phone: { $regex: phone } },
      textMatches("$order_address.phone", phone),
    );
  }

  return { $or: conditions };
};
