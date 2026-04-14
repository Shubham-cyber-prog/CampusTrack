import React, { useState, useEffect } from 'react';
import { usePeer } from '../hooks/usePeer';
import { useGeolocation } from '../hooks/useGeolocation';
import { MapView } from './MapView';
import { LocationDashboard } from './LocationDashboard';
import { ArrowRight } from 'lucide-react';

export const StudentScreen = ({ onBack }) => {
  const [inputCode, setInputCode] = useState('');
  const [hasJoined, setHasJoined] = useState(false);
  const { code, peerLocation, status, manuallyConnectStudent } = usePeer('student');
  const { location, error, isTracking, startTracking, stopTracking } = useGeolocation();

  useEffect(() => {
    if (hasJoined) startTracking();
    return () => stopTracking();
  }, [hasJoined]);

  const handleJoin = (e) => {
    e.preventDefault();
    if (inputCode.trim().length > 0) {
      manuallyConnectStudent(inputCode.trim().toUpperCase());
      setHasJoined(true);
    }
  };

  if (!hasJoined) {
    return (
      <div style={{ display: 'flex', height: '100%', width: '100%', alignItems: 'center', justifyContent: 'center' }}>
        <div className="code-input-section glass-panel" style={{ height: 'auto', borderRadius: '16px' }}>
          <h2 className="role-title" style={{ fontSize: '2rem' }}>Enter Bus Code</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Ask your driver for the 6-character broadcast code.</p>
          <form onSubmit={handleJoin} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%' }}>
            <input 
              type="text" 
              className="code-input"
              value={inputCode} 
              onChange={(e) => setInputCode(e.target.value)} 
              placeholder="XXXXXX"
              maxLength={6}
              autoFocus
            />
            <div style={{ display: 'flex', gap: '1rem', width: '100%', justifyContent: 'center' }}>
              <button type="button" className="action-btn stop" onClick={onBack} style={{ flex: 1, padding: '12px' }}>Back</button>
              <button type="submit" className="action-btn" style={{ flex: 1, padding: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>Join <ArrowRight size={20}/></button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <>
      <MapView 
        location={location} 
        isTracking={isTracking} 
        driverLocation={peerLocation} 
        studentLocation={location} 
      />
      <LocationDashboard
        role="student"
        code={inputCode}
        status={status}
        location={location}
        isTracking={isTracking}
        error={error}
        onBack={onBack}
        studentLocation={location}
        driverLocation={peerLocation}
      />
    </>
  );
};
