import React, { useEffect } from 'react';
import { usePeer } from '../hooks/usePeer';
import { useGeolocation } from '../hooks/useGeolocation';
import { MapView } from './MapView';
import { LocationDashboard } from './LocationDashboard';

export const DriverScreen = ({ onBack }) => {
  const { code, peerLocation, status, sendLocation } = usePeer('driver');
  const { location, error, isTracking, startTracking, stopTracking } = useGeolocation();

  // Start tracking immediately upon entering driver mode
  useEffect(() => {
    startTracking();
    return () => stopTracking();
  }, []);

  // Send location to student whenever it changes or new connection opens
  useEffect(() => {
    if (status === 'connected' && location.latitude && location.longitude) {
      sendLocation(location);
    }
  }, [location, status]);

  return (
    <>
      <MapView 
        location={location} 
        isTracking={isTracking} 
        driverLocation={location} 
        studentLocation={peerLocation} 
      />
      <LocationDashboard
        role="driver"
        code={code}
        status={status}
        location={location}
        isTracking={isTracking}
        error={error}
        onBack={onBack}
        studentLocation={peerLocation}
        driverLocation={location}
      />
    </>
  );
};
