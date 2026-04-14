import React, { useEffect, useState, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap, ZoomControl } from 'react-leaflet';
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

const createInlineIcon = (bg, glow, ring, isSOS = false) => L.divIcon({
  className: 'custom-user-marker',
  html: `
    <div style="
      width:48px;height:48px;
      position:relative;
      display:flex;align-items:center;justify-content:center;
    ">
      <div style="
        width:48px;height:48px;
        background:${isSOS ? 'rgba(239,68,68,0.6)' : ring};
        border-radius:50%;
        position:absolute;top:0;left:0;
        animation:radarPulse ${isSOS ? '0.5s' : '2.2s'} infinite ${isSOS ? 'ease-in-out' : 'cubic-bezier(0.4,0,0.2,1)'};
      "></div>
      <div style="
        width:14px;height:14px;
        background:${isSOS ? '#ef4444' : bg};
        border-radius:50%;
        border:2.5px solid white;
        position:relative;z-index:2;
        box-shadow:0 0 12px ${isSOS ? 'rgba(239,68,68,0.8)' : glow},0 0 28px ${isSOS ? 'rgba(239,68,68,0.6)' : ring};
      "></div>
      ${isSOS ? `<div style="position:absolute;top:-25px;background:#ef4444;color:white;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:bold;white-space:nowrap;">SOS!</div>` : ''}
    </div>
  `,
  iconSize: [48, 48],
  iconAnchor: [24, 24],
});

const getDriverIcon = (status) => {
  if (status === 'full') return createInlineIcon('#ef4444', 'rgba(239,68,68,0.6)', 'rgba(239,68,68,0.35)'); // Red
  if (status === 'medium') return createInlineIcon('#f59e0b', 'rgba(245,158,11,0.6)', 'rgba(245,158,11,0.35)'); // Amber
  return createInlineIcon('#10b981', 'rgba(16,185,129,0.6)', 'rgba(16,185,129,0.35)'); // Green (empty/default)
};

const MOCK_STOPS = []; // Removed Delhi mock stops to prevent confusion during testing
const stopIcon = createInlineIcon('#9ca3af', 'rgba(156,163,175,0.4)', 'rgba(156,163,175,0.2)');

// ── Map auto-fit controller (only pans on FIRST fix, not on every update) ──
const MapController = ({ localLocation, allRemoteLocations }) => {
  const map = useMap();
  const fittedRef = useRef(false);

  useEffect(() => {
    const points = [];
    if (localLocation?.latitude) points.push([localLocation.latitude, localLocation.longitude]);
    allRemoteLocations.forEach(loc => {
      if (loc?.latitude) points.push([loc.latitude, loc.longitude]);
    });

    if (!fittedRef.current && points.length > 0) {
      fittedRef.current = true;
      if (points.length >= 2) {
        map.fitBounds(L.latLngBounds(points), { padding: [80, 80], animate: true, duration: 1 });
      } else {
        map.setView(points[0], 17, { animate: true, duration: 1 });
      }
    }
  }, [localLocation, allRemoteLocations, map]);

  return null;
};

// ── Floating "Locate Me" Button ──
const LocateMe = ({ location }) => {
  const map = useMap();
  const handleLocate = () => {
    if (location?.latitude && location?.longitude) {
      map.setView([location.latitude, location.longitude], 17, { animate: true });
    } else {
      alert('Still searching for GPS signal...');
    }
  };

  return (
    <div
      onClick={handleLocate}
      style={{
        position: 'absolute',
        bottom: '90px',
        left: '16px',
        zIndex: 1500,
        width: '44px',
        height: '44px',
        background: 'rgba(5, 10, 24, 0.92)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(59, 130, 246, 0.4)',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        boxShadow: '0 4px 16px rgba(0,0,0,0.4), 0 0 0 1px rgba(59,130,246,0.15)',
        fontSize: '20px',
        transition: 'all 0.2s ease',
        userSelect: 'none',
      }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(59,130,246,0.25)'}
      onMouseLeave={e => e.currentTarget.style.background = 'rgba(5,10,24,0.92)'}
    >
      📍
    </div>
  );
};

export const MapView = ({
  location, remoteLocation, studentLocations,
  isTracking, role, myColorIndex,
  crowdStatus, sosAlert,
  onRouteDistance, onRouteDuration,
  isLoading,
  isHighAccuracy,
  onSelectTarget,
  targetPeerId,
}) => {
  const [routeSegments, setRouteSegments] = useState([]);
  const [mapType, setMapType] = useState('road'); // 'road' | 'satellite' | 'hybrid' | 'terrain'
  const [is3D, setIs3D] = useState(false);
  const mapRef = useRef(null);

  const MAP_TILES = {
    road:      { url: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',   label: '🗺️ Map'       },
    satellite: { url: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',   label: '🛰️ Satellite' },
    hybrid:    { url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',   label: '🌍 Hybrid'    },
    terrain:   { url: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',   label: '⛰️ Terrain'   },
  };

  const routeTarget = remoteLocation;

  // Fetch OSRM route when both endpoints are known
  useEffect(() => {
    if (!location?.latitude || !routeTarget?.latitude) {
      setTimeout(() => setRouteSegments([]), 0);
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
          const rawPositions = route.geometry.coordinates.map(c => [c[1], c[0]]);
          
          // Generate Traffic Segments (Visual Mock)
          const segments = [];
          const chunkSize = Math.max(8, Math.floor(rawPositions.length / 6));
          const chunkColors = ['#3b82f6', '#f59e0b', '#3b82f6', '#ef4444', '#10b981', '#3b82f6'];
          
          for (let i = 0; i < rawPositions.length; i += chunkSize) {
            const color = chunkColors[(i / chunkSize) % chunkColors.length];
            const chunkPositions = rawPositions.slice(i, i + chunkSize + 1); // +1 to prevent gaps
            if (chunkPositions.length > 1) {
              segments.push({ positions: chunkPositions, color });
            }
          }
          setRouteSegments(segments);
          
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
    : [20.5937, 78.9629]; // Center of India instead of Delhi (as neutral fallback)

  const studentEntries = useMemo(() =>
    Object.entries(studentLocations ?? {}),
  [studentLocations]);

  const studentIconMap = useMemo(() => {
    const out = {};
    studentEntries.forEach(([id, loc]) => {
      const isSOS = sosAlert?.studentId === id || loc?.isSOS;
      const idx = (loc?.colorIndex ?? 0) % STUDENT_COLORS.length;
      const c = STUDENT_COLORS[idx];
      out[id] = createInlineIcon(c.bg, c.glow, c.ring, isSOS);
    });
    return out;
  }, [studentEntries, sosAlert]);

  const myColor = STUDENT_COLORS[(myColorIndex ?? 0) % STUDENT_COLORS.length];
  const selfIcon = role === 'student'
    ? createInlineIcon(myColor.bg, myColor.glow, myColor.ring, false)
    : getDriverIcon(crowdStatus || 'empty');

  const allRemoteLocations = useMemo(() => {
    if (role === 'driver') return studentEntries.map(([, loc]) => loc).filter(Boolean);
    return remoteLocation ? [remoteLocation] : [];
  }, [role, studentEntries, remoteLocation]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, overflow: 'hidden' }}>
      {/* 3D Perspective Wrapper */}
      <div 
        className="map-3d-wrapper"
        style={{
          width: '100%',
          height: '100%',
          transition: 'transform 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: is3D ? 'perspective(1200px) rotateX(45deg) scale(1.4) translateY(-10%)' : 'none',
          transformOrigin: 'center 75%',
        }}
      >
        <MapContainer
          center={mapCenter}
          zoom={5}
          minZoom={1}
          maxZoom={20}
          style={{ width: '100%', height: '100%' }}
          zoomControl={false}
          worldCopyJump={true}
          ref={mapRef}
        >
          <TileLayer
            key={mapType}
            attribution='&copy; <a href="https://maps.google.com/">Google</a>'
            url={MAP_TILES[mapType].url}
            minZoom={1}
            maxZoom={20}
          />
        <ZoomControl position="bottomleft" />
        <LocateMe location={location} />

        {/* Traffic/Route Segments */}
        {routeSegments.map((seg, idx) => (
          <Polyline 
            key={idx}
            positions={seg.positions}
            pathOptions={{ 
              color: seg.color, 
              weight: 6, 
              opacity: 0.9, 
              lineJoin: 'round',
              lineCap: 'round'
            }} 
          />
        ))}

        {/* Own location marker */}
        {isTracking && location?.latitude && location?.longitude && (
          <Marker position={[location.latitude, location.longitude]} icon={selfIcon} />
        )}

        {/* Student markers for Driver */}
        {role === 'driver' && studentEntries.map(([id, loc]) => (
          loc?.latitude && (
            <Marker 
              key={id} 
              position={[loc.latitude, loc.longitude]} 
              icon={studentIconMap[id]}
              eventHandlers={{
                click: () => onSelectTarget && onSelectTarget(targetPeerId === id ? null : id)
              }}
            />
          )
        ))}

        {/* Bus marker for Student */}
        {role === 'student' && remoteLocation?.latitude && (
          <Marker position={[remoteLocation.latitude, remoteLocation.longitude]} icon={getDriverIcon(crowdStatus || 'empty')} />
        )}

        {/* Mock Stops (Stationary markers) */}
        {MOCK_STOPS.map(stop => (
          <Marker key={stop.id} position={[stop.lat, stop.lng]} icon={stopIcon}>
            <div className="stop-popup">{stop.name}</div>
          </Marker>
        ))}

        {(isTracking || allRemoteLocations.length > 0) && (
          <MapController localLocation={location} allRemoteLocations={allRemoteLocations} />
        )}
        </MapContainer>
      </div>


      {/* DEBUG HUD: Coordinates & Status */}
      <div style={{
        position: 'absolute',
        top: '60px',
        left: '16px',
        zIndex: 2000,
        background: 'rgba(5, 10, 24, 0.88)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '12px',
        padding: '8px 12px',
        fontSize: '11px',
        color: '#94a3b8',
        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
        pointerEvents: 'none',
      }}>
        <div style={{ color: '#fff', fontWeight: 'bold', marginBottom: '4px' }}>📡 Satellite Link</div>
        <div style={{ color: isLoading ? '#fbbf24' : '#10b981' }}>
          Status: {isLoading ? 'Searching...' : 'Locked 🛰️'}
        </div>
        <div>Precision: {isHighAccuracy ? '🎯 High' : '📶 Standard'}</div>
        <div>Lat: {location?.latitude?.toFixed(5) || '--'}</div>
        <div>Lon: {location?.longitude?.toFixed(5) || '--'}</div>
        {location?.latitude && (
          <div style={{ marginTop: '4px', fontSize: '9px', opacity: 0.6 }}>FIX OBTAINED</div>
        )}
      </div>

      {/* macOS style Dock: Map Type Switcher */}
      <div className="macos-dock">
        {Object.entries(MAP_TILES).map(([key, { label }]) => (
          <button
            key={key}
            className={`dock-item ${mapType === key ? 'active' : ''}`}
            onClick={() => setMapType(key)}
            style={{ fontSize: '1.2rem' }}
          >
            <span className="dock-label">{label.split(' ')[1]}</span>
            {label.split(' ')[0]}
          </button>
        ))}

        <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.1)', margin: '0 4px' }} />

        {/* 3D Toggle in Dock */}
        <button
          className={`dock-item ${is3D ? 'active' : ''}`}
          onClick={() => {
            const newIs3D = !is3D;
            setIs3D(newIs3D);
            if (newIs3D) {
              setMapType('hybrid');
              if (location?.latitude && location?.longitude && mapRef.current) {
                mapRef.current.setView([location.latitude, location.longitude], 18, { animate: true });
              }
            }
          }}
          style={{ fontSize: '1.2rem' }}
        >
          <span className="dock-label">3D View</span>
          🏙️
        </button>
      </div>
    </div>
  );
};
