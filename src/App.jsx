import React, { useState, useEffect } from 'react';
import { useGeolocation } from './hooks/useGeolocation';
import { usePeerConnection } from './hooks/usePeerConnection';
import { MapView } from './components/MapView';
import { LocationDashboard } from './components/LocationDashboard';
import './index.css';

function App() {
  const { location, error: geoError, isTracking, startTracking, stopTracking } = useGeolocation();
  
  const [role, setRole] = useState(null); // 'driver' or 'student'
  const [codeInput, setCodeInput] = useState('');
  const [activeCode, setActiveCode] = useState(null);

  const {
    peerId,
    connectionStatus,
    remoteLocation,
    studentLocations,
    connectedCount,
    myColorIndex,
    notification,
    sendLocation,
    sendNotification,
    clearNotification,
    peerError,
  } = usePeerConnection(role, activeCode);

  // Send our location to peers whenever it updates
  useEffect(() => {
    if (location.latitude && location.longitude && connectionStatus === 'connected') {
      sendLocation(location);
    }
  }, [location, sendLocation, connectionStatus]);

  const [routeDistance, setRouteDistance] = useState(null);
  const [routeDuration, setRouteDuration] = useState(null);

  const handleSelectRole = (selectedRole) => {
    setRole(selectedRole);
    if (selectedRole === 'driver') {
      startTracking();
    }
  };

  const handleConnect = () => {
    if (codeInput.trim().length > 0) {
      setActiveCode(codeInput.trim().toUpperCase());
      startTracking();
    }
  };

  if (!role) {
    return (
      <div className="app-container role-selection neon-blue">
        <div className="glass-panel role-card">
          <h1>Bus Tracking System</h1>
          <p>Please select your role to continue:</p>
          <div className="role-buttons">
            <button className="action-btn driver-btn" onClick={() => handleSelectRole('driver')}>
              I am a Driver
            </button>
            <button className="action-btn student-btn" onClick={() => handleSelectRole('student')}>
              I am a Student
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (role === 'student' && !activeCode && connectionStatus === 'disconnected') {
    return (
      <div className="app-container role-selection neon-green">
        <div className="glass-panel role-card">
          <h2>Enter Tracking Code</h2>
          <p>Please enter the code provided by the driver:</p>
          <input 
            type="text" 
            className="code-input"
            placeholder="Enter driver code (e.g. A1B2C3)" 
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
          />
          <button className="action-btn" onClick={handleConnect} disabled={!codeInput.trim()}>
            Connect and Track
          </button>
          <button className="action-btn secondary" onClick={() => setRole(null)}>
            Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`app-container ${role === 'driver' ? 'neon-blue' : 'neon-green'}`}>
      <MapView 
        location={location} 
        remoteLocation={remoteLocation}
        studentLocations={studentLocations}
        isTracking={isTracking} 
        role={role}
        myColorIndex={myColorIndex}
        onRouteDistance={setRouteDistance}
        onRouteDuration={setRouteDuration}
      />
      <LocationDashboard
        location={location}
        role={role}
        peerId={peerId}
        connectionStatus={connectionStatus}
        connectedCount={connectedCount}
        remoteLocation={remoteLocation}
        isTracking={isTracking}
        error={geoError || peerError}
        routeDistance={routeDistance}
        routeDuration={routeDuration}
        notification={notification}
        onSendNotification={sendNotification}
        onClearNotification={clearNotification}
        onStart={startTracking}
        onStop={stopTracking}
        onResetRole={() => {
          stopTracking();
          setRole(null);
          setActiveCode(null);
          setCodeInput('');
          setRouteDistance(null);
          setRouteDuration(null);
        }}
      />
    </div>
  );
}

export default App;
