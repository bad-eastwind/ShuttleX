/**
 * Dynamic pricing engine for ShuttleX
 * Handles: base fare, distance multiplier, peak hours, surge
 */

/**
 * Calculate price for a given trip segment
 * @param {Object} trip - Trip document
 * @param {Object} route - Route document
 * @param {Number} boardingOrder - Stop order of boarding
 * @param {Number} alightingOrder - Stop order of alighting
 * @returns {Number} Price per seat in route currency
 */
const calculatePrice = (trip, route, boardingOrder = 0, alightingOrder = null) => {
  const pricing = route.pricing;
  if (!pricing) return 100; // fallback

  const maxOrder = (route.stops?.length || 0) + 1;
  const aOrder = alightingOrder ?? maxOrder;

  // Full route price
  const basePrice = pricing.basePrice;

  // Partial route discount based on segment fraction
  const segmentFraction = maxOrder > 0 ? (aOrder - boardingOrder) / maxOrder : 1;
  let price = basePrice * segmentFraction;

  // Distance-based component
  if (pricing.pricePerKm && route.totalDistanceKm) {
    const segmentKm = route.totalDistanceKm * segmentFraction;
    price += pricing.pricePerKm * segmentKm;
  }

  // Peak hour multiplier
  const now = new Date();
  const currentHour = now.getHours();
  const currentMin = now.getMinutes();
  const currentTotalMin = currentHour * 60 + currentMin;

  let isPeakHour = false;
  if (pricing.peakHours && pricing.peakHours.length > 0) {
    isPeakHour = pricing.peakHours.some((ph) => {
      const [sh, sm] = (ph.start || '00:00').split(':').map(Number);
      const [eh, em] = (ph.end || '00:00').split(':').map(Number);
      const startTotal = sh * 60 + sm;
      const endTotal = eh * 60 + em;
      return currentTotalMin >= startTotal && currentTotalMin <= endTotal;
    });
  }

  if (isPeakHour) {
    price *= pricing.peakHourMultiplier || 1.2;
  }

  // Surge multiplier (from trip)
  if (trip.fare?.surgeMultiplier && trip.fare.surgeMultiplier > 1) {
    price *= trip.fare.surgeMultiplier;
  }

  return Math.round(price);
};

/**
 * Calculate surge based on demand
 * @param {Number} bookedSeats
 * @param {Number} totalSeats
 * @returns {Number} surge multiplier (1.0 - 2.0)
 */
const calculateSurge = (bookedSeats, totalSeats) => {
  const occupancy = bookedSeats / totalSeats;
  if (occupancy >= 0.9) return 1.5;
  if (occupancy >= 0.75) return 1.3;
  if (occupancy >= 0.5) return 1.1;
  return 1.0;
};

/**
 * Get peak hour label
 */
const getPeakHourLabel = (time) => {
  const [h] = time.split(':').map(Number);
  if ((h >= 7 && h <= 10) || (h >= 17 && h <= 20)) return 'Peak Hour';
  if (h >= 22 || h <= 5) return 'Night Fare';
  return 'Regular';
};

module.exports = { calculatePrice, calculateSurge, getPeakHourLabel };
