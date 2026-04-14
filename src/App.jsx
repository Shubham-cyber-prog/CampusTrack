import React, { useState, useEffect } from 'react';
import { useGeolocation } from './hooks/useGeolocation';
import { usePeerConnection } from './hooks/usePeerConnection';
import { MapView } from './components/MapView';
import { LocationDashboard } from './components/LocationDashboard';
import { SOSAlertOverlay } from './components/SOSAlertOverlay';
import { DriverMessageOverlay } from './components/DriverMessageOverlay';
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/react';
import './index.css';

function App() {
  const { 
    location, 
    error: geoError, 
    isTracking, 
    isLoading, 
    isHighAccuracy, 
    startTracking, 
    stopTracking 
  } = useGeolocation();
  
  const [role, setRole] = useState(null); // 'driver' or 'student'
  const [codeInput, setCodeInput] = useState('');
  const [activeCode, setActiveCode] = useState(null);
  const [targetPeerId, setTargetPeerId] = useState(null); // Driver focusing on a specific student

  const {
    peerId,
    connectionStatus,
    remoteLocation,
    studentLocations,
    connectedCount,
    myColorIndex,
    notification,
    crowdStatus,
    sosAlert,
    driverMessage,
    sendLocation,
    sendNotification,
    clearNotification,
    sendCrowdStatus,
    sendSOS,
    sendStudentMessage,
    clearSosAlert,
    clearDriverMessage,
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

  return (
    <>
      <Show when="signed-out">
        <div className="app-container role-selection neon-blue">
          <div className="glass-panel role-card">
            <h1>Bus Tracking System</h1>
            <p>Please sign in to access the campus transport system.</p>
            <div className="role-buttons">
              <SignInButton mode="modal">
                <button className="action-btn driver-btn">Sign In</button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="action-btn student-btn">Sign Up</button>
              </SignUpButton>
            </div>
          </div>
        </div>
      </Show>

      <Show when="signed-in">
        <div className="user-button-container" style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 1100 }}>
          <UserButton afterSignOutUrl="/" />
        </div>

        {!role ? (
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
        ) : role === 'student' && !activeCode && connectionStatus === 'disconnected' ? (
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
        ) : (
          <div className={`app-container ${role === 'driver' ? 'neon-blue' : 'neon-green'}`}>
            <MapView 
              location={location} 
              remoteLocation={role === 'driver' ? studentLocations[targetPeerId] : remoteLocation}
              studentLocations={studentLocations}
              isTracking={isTracking} 
              role={role}
              myColorIndex={myColorIndex}
              crowdStatus={crowdStatus}
              sosAlert={sosAlert}
              clearSosAlert={clearSosAlert}
              onRouteDistance={setRouteDistance}
              onRouteDuration={setRouteDuration}
              isLoading={isLoading}
              isHighAccuracy={isHighAccuracy}
              onSelectTarget={setTargetPeerId}
              targetPeerId={targetPeerId}
            />
            <LocationDashboard
              location={location}
              role={role}
              peerId={peerId}
              connectionStatus={connectionStatus}
              connectedCount={connectedCount}
              remoteLocation={role === 'driver' ? studentLocations[targetPeerId] : remoteLocation}
              studentLocations={studentLocations}
              targetPeerId={targetPeerId}
              onSelectTarget={setTargetPeerId}
              isTracking={isTracking}
              isLoading={isLoading}
              isHighAccuracy={isHighAccuracy}
              error={geoError || peerError}
              routeDistance={routeDistance}
              routeDuration={routeDuration}
              notification={notification}
              crowdStatus={crowdStatus}
              sendCrowdStatus={sendCrowdStatus}
              sendSOS={sendSOS}
              sendStudentMessage={sendStudentMessage}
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
            
            {/* SOS & Messages Modal for Driver */}
            {role === 'driver' && <SOSAlertOverlay sosAlert={sosAlert} onDismiss={clearSosAlert} />}
            {role === 'driver' && <DriverMessageOverlay driverMessage={driverMessage} onDismiss={clearDriverMessage} />}
          </div>
        )}
      </Show>
    </>
  );
}

export default App;
