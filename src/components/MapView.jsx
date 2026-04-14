import React, { useEffect, useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Palette of distinct neon colors for student markers
const STUDENT_COLORS = [
  { bg: '#10b981', glow: 'rgba(16,185,129,0.55)',  ring: 'rgba(16,185,129,0.35)'  }, // emerald
  { bg: '#f59e0b', glow: 'rgba(245,158,11,0.55)',  ring: 'rgba(245,158,11,0.35)'  }, // amber
  { bg: '#8b5cf6', glow: 'rgba(139,92,246,0.55)',  ring: 'rgba(139,92,246,0.35)'  }, // violet
  { bg: '#ef4444', glow: 'rgba(239,68,68,0.55)',   ring: 'rgba(239,68,68,0.35)'   }, // red
  { bg: '#ec4899', glow: 'rgba(236,72,153,0.55)',  ring: 'rgba(236,72,153,0.35)'  }, // pink
  { bg: '#06b6d4', glow: 'rgba(6,182,212,0.55)',   ring: 'rgba(6,182,212,0.35)'   }, // cyan
  { bg: '#a3e635', glow: 'rgba(163,230,53,0.55)',  ring: 'rgba(163,230,53,0.35)'  }, // lime
  { bg: '#fb923c', glow: 'rgba(251,146,60,0.55)',  ring: 'rgba(251,146,60,0.35)'  }, // orange
];

const createInlineIcon = (bg, glow, ring) => L.divIcon({
  className: 'custom-user-marker',
  html: `
    <div style="
      width:48px;height:48px;
      position:relative;
      display:flex;align-items:center;justify-content:center;
    ">
      <div style="
        width:48px;height:48px;
        background:${ring};
        border-radius:50%;
        position:absolute;top:0;left:0;
        animation:radarPulse 2.2s infinite cubic-bezier(0.4,0,0.2,1);
      "></div>
      <div style="
        width:14px;height:14px;
        background:${bg};
        border-radius:50%;
        border:2.5px solid white;
        position:relative;z-index:2;
        box-shadow:0 0 12px ${glow},0 0 28px ${ring};
      "></div>
    </div>
  `,
  iconSize: [48, 48],
  iconAnchor: [24, 24],
});

// Driver always stays blue
const driverIcon = createInlineIcon('#3b82f6', 'rgba(59,130,246,0.6)', 'rgba(59,130,246,0.35)');

// ── Map auto-fit controller ──
const MapController = ({ localLocation, allRemoteLocations }) => {
  const map = useMap();
  useEffect(() => {
    const points = [];
    if (localLocation?.latitude) points.push([localLocation.latitude, localLocation.longitude]);
    allRemoteLocations.forEach(loc => {
      if (loc?.latitude) points.push([loc.latitude, loc.longitude]);
    });
    if (points.length >= 2) {
      map.fitBounds(L.latLngBounds(points), { padding: [80, 80], animate: true, duration: 1 });
    } else if (points.length === 1) {
      map.setView(points[0], 15, { animate: true, duration: 1 });
    }
  }, [localLocation, allRemoteLocations, map]);
  return null;
};

export const MapView = ({
  location, remoteLocation, studentLocations,
  isTracking, role, myColorIndex,
  onRouteDistance, onRouteDuration,
}) => {
  const [routePositions, setRoutePositions] = useState([]);

  const routeTarget = remoteLocation;

  // Fetch OSRM route when both endpoints are known
  useEffect(() => {
    if (!location?.latitude || !routeTarget?.latitude) {
      setRoutePositions([]);
      if (onRouteDistance) onRouteDistance(null);
      if (onRouteDuration) onRouteDuration(null);
      return;
    }

    const fetchRoute = async () => {
      try {
        const start = `${location.longitude},${location.latitude}`;
        const end = `${routeTarget.longitude},${routeTarget.latitude}`;
        const res = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${start};${end}?overview=full&geometries=geojson`
        );
        const data = await res.json();
        if (data.routes?.length > 0) {
          const route = data.routes[0];
          setRoutePositions(route.geometry.coordinates.map(c => [c[1], c[0]]));
          if (onRouteDistance) onRouteDistance(route.distance);
          if (onRouteDuration) onRouteDuration(route.duration);
        }
      } catch (e) {
        console.error('Route fetch failed:', e);
      }
    };

    const id = setInterval(fetchRoute, 5000);
    fetchRoute();
    return () => clearInterval(id);
  }, [
    location?.latitude, location?.longitude,
    routeTarget?.latitude, routeTarget?.longitude,
    onRouteDistance, onRouteDuration,
  ]);

  const mapCenter = location?.latitude && location?.longitude
    ? [location.latitude, location.longitude]
    : [28.6139, 77.2090];

  // ── Student entries from the shared location map ──
  const studentEntries = useMemo(() =>
    Object.entries(studentLocations ?? {}),
  [studentLocations]);

  // Each student icon uses the colorIndex assigned by the driver and
  // baked into the location payload
  const studentIconMap = useMemo(() => {
    const out = {};
    studentEntries.forEach(([id, loc]) => {
      const idx = (loc?.colorIndex ?? 0) % STUDENT_COLORS.length;
      const c = STUDENT_COLORS[idx];
      out[id] = createInlineIcon(c.bg, c.glow, c.ring);
    });
    return out;
  }, [studentEntries]);

  // Student's own marker uses their driver-assigned color index
  const myColor = STUDENT_COLORS[(myColorIndex ?? 0) % STUDENT_COLORS.length];
  const selfIcon = role === 'student'
    ? createInlineIcon(myColor.bg, myColor.glow, myColor.ring)
    : driverIcon;

  const allRemoteLocations = useMemo(() => {
    if (role === 'driver') return studentEntries.map(([, loc]) => loc).filter(Boolean);
    return remoteLocation ? [remoteLocation] : [];
  }, [role, studentEntries, remoteLocation]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}>
      <MapContainer
        center={mapCenter}
        zoom={15}
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {/* Own location marker — blue for driver, assigned color for student */}
        {isTracking && location?.latitude && location?.longitude && (
          <Marker position={mapCenter} icon={selfIcon} />
        )}

        {/* Driver view: one distinct color marker per connected student */}
        {role === 'driver' && studentEntries.map(([id, loc]) =>
          loc?.latitude && loc?.longitude ? (
            <Marker
              key={id}
              position={[loc.latitude, loc.longitude]}
              icon={studentIconMap[id]}
            />
          ) : null
        )}

        {/* Student view: driver marker (always blue) */}
        {role === 'student' && remoteLocation?.latitude && remoteLocation?.longitude && (
          <Marker
            position={[remoteLocation.latitude, remoteLocation.longitude]}
            icon={driverIcon}
          />
        )}

        {/* Route line */}
        {routePositions.length > 0 && (
          <Polyline
            positions={routePositions}
            color="#3b82f6"
            weight={4}
            opacity={0.85}
            dashArray="10, 10"
          />
        )}

        {(isTracking || allRemoteLocations.length > 0) && (
          <MapController localLocation={location} allRemoteLocations={allRemoteLocations} />
        )}
      </MapContainer>
    </div>
  );
};
