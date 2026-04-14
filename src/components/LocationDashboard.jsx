import React from 'react';
import { calculateDistance } from '../utils/distance';

export const LocationDashboard = ({ role, code, status, location, isTracking, error, onBack, studentLocation, driverLocation }) => {
  const { latitude, longitude, accuracy, speed } = location;

  const getDistanceStr = () => {
    if (studentLocation && studentLocation.latitude && driverLocation && driverLocation.latitude) {
      const d = calculateDistance(studentLocation.latitude, studentLocation.longitude, driverLocation.latitude, driverLocation.longitude);
      if (d === null) return '--';
      return d < 1000 ? `${Math.round(d)} m` : `${(d / 1000).toFixed(2)} km`;
    }
    return '--';
  };

  return (
    <div className="dashboard-overlay glass-panel">
      <div className="dashboard-header" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
          <h2 className="dashboard-title">
            {role === 'driver' ? 'Driver Session' : 'Bus Tracker'}
          </h2>
          <div className="status-indicator">
            <div className={`status-dot ${isTracking ? 'active' : ''}`}></div>
            {isTracking ? 'Live' : 'Offline'}
          </div>
        </div>
        
        {role === 'driver' ? (
          <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '12px', borderRadius: '8px', width: '100%', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Broadcast Code</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '0.1em', color: 'var(--accent-color)' }}>{code || '...'}</div>
            <div style={{ fontSize: '0.875rem', color: status === 'connected' ? 'var(--success)' : 'var(--text-secondary)' }}>
              Status: {status}
            </div>
          </div>
        ) : (
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '12px', borderRadius: '8px', width: '100%', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Connected to Bus</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '0.1em', color: 'var(--success)' }}>{code || '...'}</div>
            <div style={{ fontSize: '0.875rem', color: status === 'connected' ? 'var(--success)' : 'var(--text-secondary)' }}>
              Status: {status}
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="glass-panel" style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#fca5a5', fontSize: '0.875rem' }}>
          {error}
        </div>
      )}

      <div className="metrics-grid">
        <div className="metric-card" style={{ gridColumn: 'span 2', background: 'rgba(59,130,246,0.05)' }}>
          <span className="metric-label">Distance to Bus</span>
          <span className="metric-value" style={{ fontSize: '2rem', color: 'var(--accent-color)' }}>
            {getDistanceStr()}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">My Speed</span>
          <span className="metric-value">
            {speed ? (speed * 3.6).toFixed(1) : '0'} <span className="metric-unit">km/h</span>
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Accuracy</span>
          <span className="metric-value">
            {accuracy ? Math.round(accuracy) : '--'} <span className="metric-unit">m</span>
          </span>
        </div>
      </div>

      <button className="action-btn stop" onClick={onBack}>
        End Session
      </button>
    </div>
  );
};
