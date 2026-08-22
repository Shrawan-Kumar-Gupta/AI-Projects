import { TripItem } from '../types';

/**
 * Haversine formula to calculate distance in kilometers between two lat/lng coordinates
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

/**
 * Estimates travel time in minutes based on distance and transport mode
 */
export function estimateTravelTimeMin(
  distanceKm: number,
  mode: 'Walking' | 'Taxi' | 'Metro' | 'Bus' | 'Car' | 'Bicycle' | 'None'
): number {
  if (distanceKm <= 0) return 0;
  let speedKmH = 30; // default speed for car/taxi in city
  if (mode === 'Walking') speedKmH = 4.5;
  else if (mode === 'Bicycle') speedKmH = 12;
  else if (mode === 'Metro') speedKmH = 35;
  else if (mode === 'Bus') speedKmH = 20;
  else if (mode === 'Taxi' || mode === 'Car') speedKmH = 25;

  const timeHours = distanceKm / speedKmH;
  return Math.max(3, Math.round(timeHours * 60));
}

/**
 * Nearest-Neighbor TSP optimization to reorder itinerary stops logically
 */
export function optimizeItineraryRoute(items: TripItem[]): {
  optimizedItems: TripItem[];
  savedDistanceKm: number;
  savedTimeMin: number;
} {
  if (items.length <= 2) {
    return { optimizedItems: items, savedDistanceKm: 0, savedTimeMin: 0 };
  }

  // Calculate original total distance
  let originalDistance = 0;
  for (let i = 0; i < items.length - 1; i++) {
    originalDistance += calculateDistanceKm(
      items[i].lat,
      items[i].lng,
      items[i + 1].lat,
      items[i + 1].lng
    );
  }

  // Keep first item (e.g. Wake up / Hotel departure) fixed if applicable
  const unvisited = [...items.slice(1)];
  const result: TripItem[] = [items[0]];

  while (unvisited.length > 0) {
    const current = result[result.length - 1];
    let nearestIdx = 0;
    let minDistance = Infinity;

    for (let i = 0; i < unvisited.length; i++) {
      const dist = calculateDistanceKm(
        current.lat,
        current.lng,
        unvisited[i].lat,
        unvisited[i].lng
      );
      if (dist < minDistance) {
        minDistance = dist;
        nearestIdx = i;
      }
    }

    result.push(unvisited[nearestIdx]);
    unvisited.splice(nearestIdx, 1);
  }

  // Calculate optimized total distance
  let optimizedDistance = 0;
  for (let i = 0; i < result.length - 1; i++) {
    const dist = calculateDistanceKm(
      result[i].lat,
      result[i].lng,
      result[i + 1].lat,
      result[i + 1].lng
    );
    optimizedDistance += dist;
    
    // Update inter-stop distance and travel time metadata
    result[i + 1].distanceKm = dist;
    result[i + 1].travelTimeMin = estimateTravelTimeMin(
      dist,
      result[i + 1].transportType || 'Taxi'
    );
  }

  const savedDistanceKm = Math.max(0, Math.round((originalDistance - optimizedDistance) * 10) / 10);
  const savedTimeMin = Math.max(0, Math.round(savedDistanceKm * 2.5));

  return {
    optimizedItems: result,
    savedDistanceKm,
    savedTimeMin,
  };
}
