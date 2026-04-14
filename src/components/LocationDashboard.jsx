import React from 'react';

export const LocationDashboard = ({ location, role, peerId, connectionStatus, remoteLocation, isTracking, error, onStart, onStop, onResetRole }) => {
  const { latitude, longitude, accuracy, speed } = location;

  return (
    <div className="dashboard-overlay glass-panel">
      <div className="dashboard-header mb-4">
        <h2 className="dashboard-title">
          {role === 'driver' ? 'Driver Dashboard' : 'Student Dashboard'}
        </h2>
        <div className="status-indicator">
          <div className={`status-dot ${isTracking ? 'active' : ''}`}></div>
          {isTracking ? 'Tracking' : 'Offline'}
        </div>
      </div>

      {role === 'driver' && (
        <div className="code-display mb-4">
          <span className="code-label">Share this code with students:</span>
          <strong className="code-value">{peerId || 'GENERATING...'}</strong>
        </div>
      )}

      {role && (
        <div className={`connection-status mb-4 status-${connectionStatus}`}>
          {connectionStatus === 'connected' ? 'Connected to peer' 
          : connectionStatus === 'connecting' ? 'Connecting to peer...' 
          : role === 'driver' ? 'Waiting for students...' : 'Disconnected'}
        </div>
      )}

      {error && (
        <div className="error-card mb-4">
          {error}
        </div>
      )}

      <div className="metrics-grid mb-4">
        <div className="metric-card">
          <span className="metric-label">My Lat</span>
          <span className="metric-value">
            {latitude ? latitude.toFixed(5) : '--'}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">My Lng</span>
          <span className="metric-value">
            {longitude ? longitude.toFixed(5) : '--'}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Peer Lat</span>
          <span className="metric-value">
            {remoteLocation?.latitude ? remoteLocation.latitude.toFixed(5) : '--'}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Peer Lng</span>
          <span className="metric-value">
            {remoteLocation?.longitude ? remoteLocation.longitude.toFixed(5) : '--'}
          </span>
        </div>
      </div>

      <div className="dashboard-actions">
        {!isTracking ? (
          <button className="action-btn w-full" onClick={onStart}>
            Resume Tracking
          </button>
        ) : (
          <button className="action-btn stop w-full" onClick={onStop}>
            Pause Tracking
          </button>
        )}
        <button className="action-btn secondary w-full mt-2" onClick={onResetRole}>
          Exit
        </button>
      </div>
    </div>
  );
};
