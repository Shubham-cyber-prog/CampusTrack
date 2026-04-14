import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Create a custom pulsing marker icon
const createCustomIcon = (colorClass) => {
  return L.divIcon({
    className: `custom-user-marker ${colorClass}`,
    html: `
      <div class="marker-ring"></div>
      <div class="marker-core"></div>
    `,
    iconSize: [48, 48],
    iconAnchor: [24, 24],
  });
};

const driverIcon = createCustomIcon('driver-color');
const studentIcon = createCustomIcon('student-color');

// Component to handle dynamic recentering and bounds fitting
const MapController = ({ localLocation, remoteLocation }) => {
  const map = useMap();
  useEffect(() => {
    if (localLocation && localLocation.latitude && remoteLocation && remoteLocation.latitude) {
      const bounds = L.latLngBounds([
        [localLocation.latitude, localLocation.longitude],
        [remoteLocation.latitude, remoteLocation.longitude]
      ]);
      map.fitBounds(bounds, { padding: [80, 80], animate: true, duration: 1 });
    } else if (localLocation && localLocation.latitude) {
      map.setView([localLocation.latitude, localLocation.longitude], 15, {
        animate: true,
        duration: 1,
      });
    }
  }, [localLocation, remoteLocation, map]);
  return null;
};

export const MapView = ({ location, remoteLocation, isTracking, role, onRouteDistance }) => {
  const [routePositions, setRoutePositions] = useState([]);

  // Fetch route from OSRM when both locations are available
  useEffect(() => {
    if (!location?.latitude || !remoteLocation?.latitude) {
      setRoutePositions([]);
      if (onRouteDistance) onRouteDistance(null);
      return;
    }

    const fetchRoute = async () => {
      try {
        const start = `${location.longitude},${location.latitude}`;
        const end = `${remoteLocation.longitude},${remoteLocation.latitude}`;
        // Using Open Source Routing Machine
        const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${start};${end}?overview=full&geometries=geojson`);
        const data = await response.json();
        
        if (data.routes && data.routes.length > 0) {
          const coordinates = data.routes[0].geometry.coordinates;
          // Leaflet expects [lat, lng], but GeoJSON uses [lng, lat]
          const latLngs = coordinates.map(coord => [coord[1], coord[0]]);
          setRoutePositions(latLngs);
          if (onRouteDistance) {
            onRouteDistance(data.routes[0].distance);
          }
        }
      } catch (error) {
        console.error("Failed to fetch route:", error);
      }
    };

    const intervalId = setInterval(fetchRoute, 5000); // Fetch every 5 seconds to reduce rate limiting but keep it live
    fetchRoute(); // Fetch immediately on load/change

    return () => clearInterval(intervalId);
  }, [location?.latitude, location?.longitude, remoteLocation?.latitude, remoteLocation?.longitude, onRouteDistance]);

  const defaultCenter = [0, 0]; // Default location
  const mapCenter = location?.latitude && location?.longitude 
    ? [location.latitude, location.longitude] 
    : defaultCenter;

  const localIcon = role === 'driver' ? driverIcon : studentIcon;
  const remoteIcon = role === 'driver' ? studentIcon : driverIcon;

  return (
    <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}>
      {/* 
        We use a dark themed tile layer from CartoDB to match the app's dark mode aesthetic.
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
        
        {isTracking && location?.latitude && location?.longitude && (
          <Marker position={mapCenter} icon={localIcon} />
        )}

        {remoteLocation?.latitude && remoteLocation?.longitude && (
          <Marker 
            position={[remoteLocation.latitude, remoteLocation.longitude]} 
            icon={remoteIcon} 
          />
        )}

        {routePositions.length > 0 && (
          <Polyline 
            positions={routePositions} 
            color="#3b82f6" 
            weight={4} 
            opacity={0.8} 
            dashArray="10, 10" 
          />
        )}

        {(isTracking || remoteLocation) && (
          <MapController localLocation={location} remoteLocation={remoteLocation} />
        )}
      </MapContainer>
    </div>
  );
};
