import React, { useState } from 'react';

export const LocationDashboard = ({
  location, role, peerId, connectionStatus, connectedCount,
  remoteLocation, isTracking, error, routeDistance, routeDuration,
  notification, onSendNotification, onClearNotification,
  onStart, onStop, onResetRole,
}) => {
  const { latitude, longitude, speed } = location;
  const [collapsed, setCollapsed] = useState(false);
  const [notifyText, setNotifyText] = useState('');

  // ── Distance helpers ──
  const haversine = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return null;
    const R = 6371e3;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const straightDist = haversine(latitude, longitude, remoteLocation?.latitude, remoteLocation?.longitude);
  const dist = routeDistance ?? straightDist;
  const distDisplay = dist !== null && dist !== undefined ? Math.round(dist).toLocaleString() : '--';

  // ── ETA helper ──
  const formatETA = (seconds) => {
    if (seconds == null) return '--';
    if (seconds < 60) return `${Math.round(seconds)}s`;
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    if (m < 60) return `${m}m ${s}s`;
    const h = Math.floor(m / 60);
    return `${h}h ${m % 60}m`;
  };

  const handleSend = () => {
    if (notifyText.trim()) {
      onSendNotification(notifyText.trim());
      setNotifyText('');
    }
  };

  return (
    <div className={`dashboard-overlay glass-panel ${collapsed ? 'collapsed' : 'expanded'}`}>
      {/* Mobile toggle handle */}
      <div
        className="dashboard-toggle"
        onClick={() => setCollapsed(prev => !prev)}
        aria-label="Toggle dashboard"
      >
        <div className="toggle-handle" />
      </div>

      {/* Header */}
      <div className="dashboard-header">
        <h2 className="dashboard-title">
          {role === 'driver' ? '🚌 Driver' : '🎒 Student'}
        </h2>
        <div className="status-indicator">
          <div className={`status-dot ${isTracking ? 'active' : ''}`}></div>
          {isTracking ? 'Live' : 'Offline'}
        </div>
      </div>

      {/* Driver: share code + connected count */}
      {role === 'driver' && (
        <div className="code-display">
          <span className="code-label">Share this code</span>
          <strong className="code-value">{peerId || 'GENERATING...'}</strong>
          {connectedCount > 0 && (
            <span className="connected-badge">{connectedCount} student{connectedCount !== 1 ? 's' : ''} connected</span>
          )}
        </div>
      )}

      {/* Connection status */}
      {role && (
        <div className={`connection-status status-${connectionStatus}`}>
          {connectionStatus === 'connected'
            ? (role === 'driver' ? `✅ ${connectedCount} student${connectedCount !== 1 ? 's' : ''} online` : '✅ Connected to driver')
            : connectionStatus === 'connecting' ? '⏳ Connecting...'
            : role === 'driver' ? '📡 Waiting for students...' : '⚠️ Disconnected'}
        </div>
      )}

      {/* Student: Notification banner from driver */}
      {role === 'student' && notification && (
        <div className="notification-banner">
          <div className="notification-content">
            <span className="notification-icon">🔔</span>
            <span className="notification-text">{notification.text}</span>
          </div>
          <button className="notification-dismiss" onClick={onClearNotification}>✕</button>
        </div>
      )}

      {error && (
        <div className="error-card">{error}</div>
      )}

      {/* Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Distance</span>
          <span className="metric-value">
            {distDisplay} <span className="metric-unit">{distDisplay !== '--' ? 'm' : ''}</span>
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">ETA</span>
          <span className="metric-value">
            {formatETA(routeDuration)}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Speed</span>
          <span className="metric-value">
            {speed != null && speed > 0 ? (speed * 3.6).toFixed(1) : '0.0'} <span className="metric-unit">km/h</span>
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Status</span>
          <span className="metric-value metric-value-sm">
            {connectionStatus === 'connected' ? '🟢 Online' : '🔴 Waiting'}
          </span>
        </div>
      </div>

      {/* Driver: Notification composer */}
      {role === 'driver' && connectionStatus === 'connected' && (
        <div className="notify-composer">
          <input
            className="notify-input"
            type="text"
            placeholder="Notify students..."
            value={notifyText}
            onChange={(e) => setNotifyText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button className="notify-send" onClick={handleSend} disabled={!notifyText.trim()}>
            Send
          </button>
        </div>
      )}

      {/* Actions */}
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
