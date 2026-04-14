import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Create a custom pulsing marker icon
const createCustomIcon = () => {
  return L.divIcon({
    className: 'custom-user-marker',
    html: `
      <div class="marker-ring"></div>
      <div class="marker-core"></div>
    `,
    iconSize: [48, 48],
    iconAnchor: [24, 24],
  });
};

const customIcon = createCustomIcon();

// Component to handle dynamic recentering
const MapController = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom(), {
        animate: true,
        duration: 1,
      });
    }
  }, [center, map]);
  return null;
};

export const MapView = ({ location, isTracking }) => {
  const defaultCenter = [0, 0]; // Default location
  const mapCenter = location.latitude && location.longitude 
    ? [location.latitude, location.longitude] 
    : defaultCenter;

  return (
    <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}>
      {/* 
        We use a dark themed tile layer from CartoDB to match the app's dark mode aesthetic.
        No API key required for low-moderate usage.
      */}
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
        
        {isTracking && location.latitude && location.longitude && (
          <Marker position={mapCenter} icon={customIcon} />
        )}

        {isTracking && <MapController center={mapCenter} />}
      </MapContainer>
    </div>
  );
};
