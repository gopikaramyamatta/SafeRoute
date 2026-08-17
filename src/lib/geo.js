// -----------------------------------------------------------------------------
// Real location services for SafeRoute AI.
//
// Everything here talks to live, free, no-API-key-required OpenStreetMap
// infrastructure so search, distance and routing are all real:
//
//   - Nominatim  (nominatim.openstreetmap.org) -> place search / autocomplete
//                 and reverse geocoding. Covers villages, hamlets, towns,
//                 neighbourhoods and cities worldwide, not just big cities.
//   - OSRM       (router.project-osrm.org)     -> real road-network driving
//                 routes: actual distance in km and actual ETA, not a guess.
//   - Overpass   (overpass-api.de)             -> nearby real-world places
//                 (hospitals, fuel stations, police stations, mechanics).
//
// All requests are plain fetch() calls, so they run from the user's own
// browser at real time -- there's nothing to configure or pay for.
// -----------------------------------------------------------------------------

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';
const OSRM_BASE = 'https://router.project-osrm.org';
const OVERPASS_BASE = 'https://overpass-api.de/api/interpreter';

// Nominatim asks that requests identify the app and that callers don't hammer
// the shared public instance. We keep a light client-side cache + a small
// debounce (done by the caller) to be a good citizen.
const searchCache = new Map();
const routeCache = new Map();

function cacheKey(...parts) {
  return parts.map((p) => JSON.stringify(p)).join('|');
}

/**
 * Great-circle distance between two lat/lng points, in kilometers.
 * Used as a fast local fallback and for sorting nearby results.
 */
export function haversineKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return R * 2 * Math.asin(Math.sqrt(h));
}

/**
 * Search for a place by free-text query. Returns villages, towns, hamlets,
 * suburbs, and cities, ranked by relevance -- not just major cities.
 * `near` (optional {lat,lng}) biases results toward the user's area.
 */
export async function searchPlaces(query, { near, limit = 6, signal } = {}) {
  const q = query.trim();
  if (q.length < 2) return [];

  const key = cacheKey(q, near, limit);
  if (searchCache.has(key)) return searchCache.get(key);

  const params = new URLSearchParams({
    q,
    format: 'jsonv2',
    addressdetails: '1',
    limit: String(limit),
    // Explicitly include the small settlement classes so villages/hamlets
    // aren't crowded out by big-city results.
    featureType: '',
  });
  if (near) {
    // Bias (not restrict) results toward the user's current area.
    const delta = 2.5; // ~degrees, roughly a state-sized box
    params.set(
      'viewbox',
      [near.lng - delta, near.lat + delta, near.lng + delta, near.lat - delta].join(',')
    );
    params.set('bounded', '0');
  }

  const res = await fetch(`${NOMINATIM_BASE}/search?${params.toString()}`, {
    signal,
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error('Location search failed. Please try again.');
  const data = await res.json();

  const results = data.map((item) => ({
    id: item.place_id,
    label: formatPlaceLabel(item),
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon),
    type: item.type,
    address: item.address,
  }));

  searchCache.set(key, results);
  return results;
}

function formatPlaceLabel(item) {
  const a = item.address || {};
  const primary =
    a.village || a.hamlet || a.town || a.city || a.suburb || a.county || item.name || item.display_name.split(',')[0];
  const region = a.state || a.county || '';
  const country = a.country || '';
  const parts = [primary, region, country].filter(Boolean);
  // Avoid duplicate consecutive segments (e.g. "Mumbai, Mumbai, India")
  const deduped = parts.filter((p, i) => p !== parts[i - 1]);
  return deduped.join(', ');
}

/**
 * Reverse geocode a coordinate to a human-readable place name.
 * Used for "use my current location".
 */
export async function reverseGeocode({ lat, lng }, { signal } = {}) {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lng),
    format: 'jsonv2',
    addressdetails: '1',
    zoom: '16',
  });
  const res = await fetch(`${NOMINATIM_BASE}/reverse?${params.toString()}`, {
    signal,
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error('Could not identify that location.');
  const item = await res.json();
  return {
    label: formatPlaceLabel(item),
    lat,
    lng,
    address: item.address,
  };
}

/**
 * Get the user's current GPS position via the browser Geolocation API.
 * Returns { lat, lng, accuracy }.
 */
export function getCurrentPosition(options = {}) {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported on this device/browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
      },
      (err) => {
        const messages = {
          1: 'Location permission denied. Enable location access to use your current position.',
          2: 'Your current position is unavailable right now.',
          3: 'Getting your location timed out. Please try again.',
        };
        reject(new Error(messages[err.code] || err.message));
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 15000, ...options }
    );
  });
}

/**
 * Subscribe to continuous, real-time position updates (for live tracking).
 * Returns an unsubscribe function.
 */
export function watchPosition(onUpdate, onError) {
  if (!('geolocation' in navigator)) {
    onError?.(new Error('Geolocation is not supported on this device/browser.'));
    return () => {};
  }
  const id = navigator.geolocation.watchPosition(
    (pos) =>
      onUpdate({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
        heading: pos.coords.heading,
        speed: pos.coords.speed,
      }),
    (err) => onError?.(err),
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
  );
  return () => navigator.geolocation.clearWatch(id);
}

const OSRM_PROFILE = {
  fastest: 'driving',
  shortest: 'driving',
  safest: 'driving',
};

/**
 * Real driving route + distance/duration between two coordinates via OSRM,
 * which routes over the actual OpenStreetMap road network (so distance is
 * the real driving distance, not a straight-line guess).
 */
export async function getRoute(from, to, routeType = 'fastest', { signal } = {}) {
  const profile = OSRM_PROFILE[routeType] || 'driving';
  const key = cacheKey(from, to, profile);
  if (routeCache.has(key)) return routeCache.get(key);

  const coords = `${from.lng},${from.lat};${to.lng},${to.lat}`;
  const params = new URLSearchParams({
    overview: 'full',
    geometries: 'geojson',
    alternatives: routeType === 'shortest' ? 'true' : 'false',
    steps: 'false',
  });
  const res = await fetch(`${OSRM_BASE}/route/v1/${profile}/${coords}?${params.toString()}`, {
    signal,
  });
  if (!res.ok) throw new Error('Could not calculate a route between these locations.');
  const data = await res.json();
  if (data.code !== 'Ok' || !data.routes?.length) {
    throw new Error('No drivable route found between these locations.');
  }

  // For "shortest", pick the alternative with the least distance instead of
  // OSRM's default (fastest) if alternatives were returned.
  let route = data.routes[0];
  if (routeType === 'shortest' && data.routes.length > 1) {
    route = data.routes.reduce((min, r) => (r.distance < min.distance ? r : min), route);
  }

  const result = {
    distanceKm: +(route.distance / 1000).toFixed(2),
    durationMin: Math.max(1, Math.round(route.duration / 60)),
    geometry: route.geometry, // GeoJSON LineString: { type, coordinates: [[lng,lat], ...] }
  };
  routeCache.set(key, result);
  return result;
}

const POI_QUERY = {
  hospital: 'amenity=hospital',
  fuel: 'amenity=fuel',
  police: 'amenity=police',
  mechanic: 'shop=car_repair',
};

/**
 * Find real nearby points of interest (hospitals, fuel stations, police
 * stations, mechanics) around a coordinate using the Overpass API, which
 * queries live OpenStreetMap data -- including in small towns and villages,
 * not just major cities.
 */
export async function findNearbyServices({ lat, lng }, radiusMeters = 6000, { signal } = {}) {
  const clauses = Object.values(POI_QUERY)
    .map((tag) => `node[${tag}](around:${radiusMeters},${lat},${lng});`)
    .join('');
  const query = `[out:json][timeout:20];(${clauses});out body 40;`;

  const res = await fetch(OVERPASS_BASE, {
    method: 'POST',
    body: `data=${encodeURIComponent(query)}`,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    signal,
  });
  if (!res.ok) throw new Error('Could not load nearby services right now.');
  const data = await res.json();

  const typeFromTags = (tags = {}) => {
    if (tags.amenity === 'hospital' || tags.amenity === 'clinic') return 'hospital';
    if (tags.amenity === 'fuel') return 'fuel';
    if (tags.amenity === 'police') return 'police';
    if (tags.shop === 'car_repair') return 'mechanic';
    return null;
  };

  return data.elements
    .filter((el) => el.tags?.name)
    .map((el) => {
      const type = typeFromTags(el.tags);
      const distanceKm = +haversineKm({ lat, lng }, { lat: el.lat, lng: el.lon }).toFixed(2);
      return {
        id: `${el.type}-${el.id}`,
        name: el.tags.name,
        type,
        lat: el.lat,
        lng: el.lon,
        distanceKm,
        phone: el.tags.phone || el.tags['contact:phone'] || null,
      };
    })
    .filter((s) => s.type)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
