import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Component to handle dynamic recentering
const MapController = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, map.getZoom(), { animate: true, duration: 1 });
    }
  }, [center, map]);
  return null;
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
    
  const isLightMode = document.body.classList.contains('light');
  const tileUrl = isLightMode 
    ? "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

  const hasBoth = driverLocation?.latitude && studentLocation?.latitude;
  const polylinePositions = hasBoth ? [
    [driverLocation.latitude, driverLocation.longitude],
    [studentLocation.latitude, studentLocation.longitude]
  ] : [];

  // Wait for valid default center before rendering MapContainer to avoid Leaflet errors on init
  if (mapCenter[0] === 0 && mapCenter[1] === 0 && isTracking) {
      // It's fine to render 0,0 temporarily
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}>
      <MapContainer 
        center={mapCenter} 
        zoom={15} 
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; CARTO'
          url={tileUrl}
        />
        
        {driverLocation?.latitude && (
          <Marker position={[driverLocation.latitude, driverLocation.longitude]} icon={driverIcon} />
        )}

        {studentLocation?.latitude && (
          <Marker position={[studentLocation.latitude, studentLocation.longitude]} icon={studentIcon} />
        )}

        {hasBoth && (
          <Polyline 
            positions={polylinePositions} 
            pathOptions={{ color: '#3b82f6', weight: 4, dashArray: '8 8' }} 
          />
        )}

        {isTracking && <MapController center={mapCenter} />}
      </MapContainer>
    </div>
  );
};
