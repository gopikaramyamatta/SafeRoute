import { useEffect } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useTheme } from '@/hooks/useTheme';

// Leaflet's default marker icons reference image files via bundler-relative
// paths that don't resolve under Vite. Rebuild them from the installed
// package assets so pins actually render instead of showing broken images.
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const defaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});
L.Marker.prototype.options.icon = defaultIcon;

function coloredIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div style="width:16px;height:16px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,.4)"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

function FitBounds({ points }) {
  const map = useMap();
  const pointsKey = JSON.stringify(points);
  useEffect(() => {
    if (!points || points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 14);
      return;
    }
    map.fitBounds(L.latLngBounds(points), { padding: [32, 32] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pointsKey, map]);
  return null;
}

/**
 * Live map. Give it either:
 *  - `from` / `to` / `routeGeometry` for a route (SmartNavigation), or
 *  - `markers` for a set of nearby-service pins (ServiceMap).
 */
export default function RouteMap({ from, to, routeGeometry, markers = [], height = 320, className }) {
  const { theme } = useTheme();

  const tileUrl =
    theme === 'dark'
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

  const routeLatLngs = routeGeometry?.coordinates?.map(([lng, lat]) => [lat, lng]) || [];

  const boundsPoints = [
    ...(from ? [[from.lat, from.lng]] : []),
    ...(to ? [[to.lat, to.lng]] : []),
    ...routeLatLngs,
    ...markers.map((m) => [m.lat, m.lng]),
  ];

  const center = boundsPoints[0] || [20.5937, 78.9629]; // fallback: center of India

  return (
    <div className={className} style={{ height, width: '100%', borderRadius: 12, overflow: 'hidden' }}>
      <MapContainer center={center} zoom={12} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url={tileUrl}
        />
        {from && (
          <Marker position={[from.lat, from.lng]} icon={coloredIcon('#22c55e')}>
            <Popup>{from.label || 'Start'}</Popup>
          </Marker>
        )}
        {to && (
          <Marker position={[to.lat, to.lng]} icon={coloredIcon('#ef4444')}>
            <Popup>{to.label || 'Destination'}</Popup>
          </Marker>
        )}
        {routeLatLngs.length > 0 && <Polyline positions={routeLatLngs} pathOptions={{ color: '#3b82f6', weight: 5, opacity: 0.85 }} />}
        {markers.map((m) => (
          <Marker key={m.id} position={[m.lat, m.lng]}>
            <Popup>
              <strong>{m.name}</strong>
              <br />
              {m.distanceKm} km away
            </Popup>
          </Marker>
        ))}
        <FitBounds points={boundsPoints} />
      </MapContainer>
    </div>
  );
}
