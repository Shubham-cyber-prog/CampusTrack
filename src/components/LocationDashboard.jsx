import React from 'react';

export const LocationDashboard = ({ location, isTracking, error, onStart, onStop }) => {
  const { latitude, longitude, accuracy, speed } = location;

  return (
    <div className="dashboard-overlay glass-panel">
      <div className="dashboard-header">
        <h2 className="dashboard-title">Live Tracking</h2>
        <div className="status-indicator">
          <div className={`status-dot ${isTracking ? 'active' : ''}`}></div>
          {isTracking ? 'Active' : 'Offline'}
        </div>
      </div>

      {error && (
        <div className="glass-panel" style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#fca5a5', fontSize: '0.875rem' }}>
          {error}
        </div>
      )}

      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Latitude</span>
          <span className="metric-value">
            {latitude ? latitude.toFixed(6) : '--'}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Longitude</span>
          <span className="metric-value">
            {longitude ? longitude.toFixed(6) : '--'}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Accuracy</span>
          <span className="metric-value">
            {accuracy ? Math.round(accuracy) : '--'} <span className="metric-unit">m</span>
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Speed</span>
          <span className="metric-value">
            {speed ? (speed * 3.6).toFixed(1) : '0'} <span className="metric-unit">km/h</span>
          </span>
        </div>
      </div>

      {!isTracking ? (
        <button className="action-btn" onClick={onStart}>
          Start Tracking
        </button>
      ) : (
        <button className="action-btn stop" onClick={onStop}>
          Stop Tracking
        </button>
      )}
    </div>
  );
};
