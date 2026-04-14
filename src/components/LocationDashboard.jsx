import React, { useState } from 'react';

export const LocationDashboard = ({ location, role, peerId, connectionStatus, remoteLocation, isTracking, error, routeDistance, onStart, onStop, onResetRole }) => {
  const { latitude, longitude, accuracy, speed } = location;
  const [collapsed, setCollapsed] = useState(false);

  const getDistanceFromLatLonInMeters = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return null;
    const R = 6371e3;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const straightLineDistance = getDistanceFromLatLonInMeters(latitude, longitude, remoteLocation?.latitude, remoteLocation?.longitude);
  const activeDistance = routeDistance !== null && routeDistance !== undefined ? routeDistance : straightLineDistance;
  const displayDistance = activeDistance !== null ? Math.round(activeDistance).toLocaleString() : '--';

  return (
    <div className={`dashboard-overlay glass-panel ${collapsed ? 'collapsed' : 'expanded'}`}>
      {/* Mobile drag handle / toggle button */}
      <div
        className="dashboard-toggle"
        onClick={() => setCollapsed(prev => !prev)}
        title={collapsed ? 'Expand' : 'Collapse'}
        aria-label="Toggle dashboard"
      >
        <div className="toggle-handle" />
      </div>

      <div className="dashboard-header mb-4">
        <h2 className="dashboard-title">
          {role === 'driver' ? '🚌 Driver' : '🎒 Student'}
        </h2>
        <div className="status-indicator">
          <div className={`status-dot ${isTracking ? 'active' : ''}`}></div>
          {isTracking ? 'Tracking' : 'Offline'}
        </div>
      </div>

      {role === 'driver' && (
        <div className="code-display mb-4">
          <span className="code-label">Share this code:</span>
          <strong className="code-value">{peerId || 'GENERATING...'}</strong>
        </div>
      )}

      {role && (
        <div className={`connection-status mb-4 status-${connectionStatus}`}>
          {connectionStatus === 'connected' ? '✅ Connected to peer'
            : connectionStatus === 'connecting' ? '⏳ Connecting...'
            : role === 'driver' ? '📡 Waiting for students...' : '⚠️ Disconnected'}
        </div>
      )}

      {error && (
        <div className="error-card mb-4">{error}</div>
      )}

      <div className="metrics-grid mb-4">
        <div className="metric-card">
          <span className="metric-label">Distance</span>
          <span className="metric-value">
            {displayDistance} <span className="metric-unit">{displayDistance !== '--' ? 'm' : ''}</span>
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Speed</span>
          <span className="metric-value">
            {speed !== null && speed !== undefined && speed > 0 ? (speed * 3.6).toFixed(1) : '0.0'} <span className="metric-unit">km/h</span>
          </span>
        </div>
      </div>

      <div className="dashboard-actions">
        {!isTracking ? (
          <button className="action-btn w-full" onClick={onStart}>Resume Tracking</button>
        ) : (
          <button className="action-btn stop w-full" onClick={onStop}>Pause Tracking</button>
        )}
        <button className="action-btn secondary w-full mt-2" onClick={onResetRole}>Exit</button>
      </div>
    </div>
  );
};

