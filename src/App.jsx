import React from 'react';
import { useGeolocation } from './hooks/useGeolocation';
import { MapView } from './components/MapView';
import { LocationDashboard } from './components/LocationDashboard';
import './index.css';

function App() {
  const { location, error, isTracking, startTracking, stopTracking } = useGeolocation();

  return (
    <div className="app-container">
      <MapView location={location} isTracking={isTracking} />
      <LocationDashboard
        location={location}
        isTracking={isTracking}
        error={error}
        onStart={startTracking}
        onStop={stopTracking}
      />
    </div>
  );
}

export default App;
