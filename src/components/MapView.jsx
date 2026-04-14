import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';

// Component to securely trace the geographic road paths entirely using the free OSRM backend
const RoutingMachine = ({ driverLocation, studentLocation }) => {
  const map = useMap();

  useEffect(() => {
    if (!map || !driverLocation?.latitude || !studentLocation?.latitude) return;

    // Safety check to ensure the routing plugin injected itself properly without wiping out React
    if (typeof L === 'undefined' || !L.Routing || !L.Routing.control) {
        console.warn("Leaflet routing machine skipped (Not loaded in window). Falling back gracefully.");
        return;
    }

    let routingControl = null;

    try {
      routingControl = L.Routing.control({
        waypoints: [
          L.latLng(driverLocation.latitude, driverLocation.longitude),
          L.latLng(studentLocation.latitude, studentLocation.longitude)
        ],
        routeWhileDragging: false,
        addWaypoints: false,
        fitSelectedRoutes: false,
        showAlternatives: false,
        show: false, // Hides the annoying turn-by-turn text box
        lineOptions: {
          styles: [{ color: '#3b82f6', weight: 5, opacity: 0.8 }]
        },
        createMarker: () => null // We handle our own markers via custom-user-marker
      }).addTo(map);
    } catch (e) {
      console.error("OSRM Routing failed:", e);
    }

    return () => {
      try {
        if (map && routingControl && map.hasLayer(routingControl)) {
          map.removeControl(routingControl);
        }
      } catch (e) {
        console.error("Cleanup routing error:", e);
      }
    };
  }, [map, driverLocation?.latitude, driverLocation?.longitude, studentLocation?.latitude, studentLocation?.longitude]);

  return null;
};

// Fixes center aggressively dragging map
const MapController = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    // Only center strictly if we establish valid connection for the first time
    if (center && center[0] && center[1]) {
      map.setView(center, 15, { animate: true, duration: 1.5 });
    }
  }, []); // Run on mount only allowing users to drag afterwards

  return null;
};

// Button component inside map
const RecenterButton = ({ center }) => {
  const map = useMap();
  return (
    <button 
      style={{ position: 'absolute', bottom: '30px', left: '20px', zIndex: 1000, padding: '12px', borderRadius: '12px', background: 'var(--accent-color)', color: '#fff', border: 'none', cursor: 'pointer', boxShadow: 'var(--glass-shadow)', fontWeight: 'bold' }}
      onClick={() => {
        if (center[0] !== 0) map.setView(center, 15, { animate: true });
      }}
    >
      Recenter
    </button>
  );
};

const driverIcon = L.divIcon({
  className: 'custom-user-marker',
  html: `
    <div class="marker-ring"></div>
    <div class="marker-core"></div>
  `,
  iconSize: [48, 48],
  iconAnchor: [24, 24],
});

const studentIcon = L.divIcon({
  className: 'custom-user-marker',
  html: `
    <div class="student-marker-ring"></div>
    <div class="student-marker-core"></div>
  `,
  iconSize: [48, 48],
  iconAnchor: [24, 24],
});

export const MapView = ({ location, isTracking, driverLocation, studentLocation }) => {
  const defaultCenter = [0, 0];
  const mapCenter = location?.latitude && location?.longitude 
    ? [location.latitude, location.longitude] 
    : defaultCenter;
    
  const hasBoth = driverLocation?.latitude && studentLocation?.latitude;
  
  return (
    <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}>
      {/* We lock firmly into dark theme tileset */}
      <MapContainer 
        center={mapCenter} 
        zoom={15} 
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; CARTO'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {driverLocation?.latitude && (
          <Marker position={[driverLocation.latitude, driverLocation.longitude]} icon={driverIcon} />
        )}

        {studentLocation?.latitude && (
          <Marker position={[studentLocation.latitude, studentLocation.longitude]} icon={studentIcon} />
        )}

        {hasBoth && (
          <RoutingMachine driverLocation={driverLocation} studentLocation={studentLocation} />
        )}

        {isTracking && <MapController center={mapCenter} />}
        {isTracking && <RecenterButton center={mapCenter} />}
      </MapContainer>
    </div>
  );
};
