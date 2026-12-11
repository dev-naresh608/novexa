import Seller from "../seller/seller.model.js";
import { FALLBACK_COORDINATES } from "../address/address.service.js";
import { getDistanceAndETA } from "../../distanceCalculator.js";
import { validateCoordinates } from "../../utils/geo.schema.js";
import {
  DRIVER_PAY_SLABS,
  ROAD_DISTANCE_FACTOR,
} from "../../configs/driverPay.config.js";

// Real [longitude, latitude], or null when the location is not known
const getCoordinates = (location) => {
  const coordinates = location?.coordinates;
  if (!validateCoordinates(coordinates)) return null;

  // Addresses that could not be located are saved with a default point
  const isFallback =
    coordinates[0] === FALLBACK_COORDINATES[0] &&
    coordinates[1] === FALLBACK_COORDINATES[1];
  return isFallback ? null : coordinates;
};

/**
 * Distance and driver pay of one delivery.
 * When a location is missing, the distance is null and the first slab is paid.
 */
export const calculateDriverPay = (storeLocation, customerLocation) => {
  const store = getCoordinates(storeLocation);
  const customer = getCoordinates(customerLocation);

  if (!store || !customer) {
    return {
      delivery_distance_km: null,
      driver_earning: DRIVER_PAY_SLABS[0].amount,
    };
  }

  const { distanceKm } = getDistanceAndETA(
    store[1],
    store[0],
    customer[1],
    customer[0],
  );
  const roadKm = Math.round(distanceKm * ROAD_DISTANCE_FACTOR * 10) / 10;
  const slab = DRIVER_PAY_SLABS.find((s) => roadKm <= s.upToKm);

  return {
    delivery_distance_km: roadKm,
    driver_earning: slab.amount,
  };
};

/**
 * Adds delivery_distance_km and driver_earning to plain order objects.
 * Orders that already have an earning keep it, so changing the pay config
 * never changes the pay of trips that were accepted earlier.
 */
export const attachDriverPaySvc = async (orders) => {
  const needPay = orders.filter((o) => typeof o.driver_earning !== "number");
  if (needPay.length === 0) return orders;

  const sellers = await Seller.find({
    _id: { $in: needPay.map((o) => o.store_id) },
  })
    .select("location")
    .lean();
  const locationByStore = new Map(
    sellers.map((s) => [String(s._id), s.location]),
  );

  return orders.map((o) => {
    if (typeof o.driver_earning === "number") return o;
    return {
      ...o,
      ...calculateDriverPay(
        locationByStore.get(String(o.store_id)),
        o.order_address?.location,
      ),
    };
  });
};
