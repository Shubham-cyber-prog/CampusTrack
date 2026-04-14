import React, { useState } from 'react';
import { GamificationPanel } from './GamificationPanel';

export const LocationDashboard = ({
  location, role, peerId, connectionStatus, connectedCount,
  remoteLocation, studentLocations, targetPeerId, onSelectTarget,
  isTracking, isLoading, isHighAccuracy, error, routeDistance, routeDuration,
  notification, crowdStatus, sendCrowdStatus, sendSOS, sendStudentMessage, onSendNotification, onClearNotification,
  onStart, onStop, onResetRole,
}) => {
  const { latitude, longitude, speed } = location;
  const [collapsed, setCollapsed] = useState(false);
  const [notifyText, setNotifyText] = useState('');
  const [studentMessage, setStudentMessage] = useState('');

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

  // ── Smart ETA Mock ──
  const aiDelay = routeDuration ? Math.round(routeDuration * 0.12) : 0; // 12% mock traffic delay
  const adjustedDuration = routeDuration ? routeDuration + aiDelay : null;

  const handleSend = () => {
    if (notifyText.trim()) {
      onSendNotification(notifyText.trim());
      setNotifyText('');
    }
  };

  const handleStudentMessageSend = () => {
    if (studentMessage.trim()) {
      sendStudentMessage(studentMessage.trim(), { latitude, longitude });
      setStudentMessage('');
    }
  };

  // ── Connection List Logic (Driver side) ──
  const proximityList = Object.entries(studentLocations || {}).map(([sid, payload]) => {
    const d = haversine(latitude, longitude, payload.latitude, payload.longitude);
    return {
      id: sid,
      distance: d,
      ...payload,
    };
  }).sort((a, b) => a.distance - b.distance);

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
        <>
          <div className={`connection-status status-${connectionStatus}`}>
            {connectionStatus === 'connected'
              ? (role === 'driver' ? `✅ ${connectedCount} student${connectedCount !== 1 ? 's' : ''} online` : '✅ Connected to driver')
              : connectionStatus === 'connecting' ? '⏳ Connecting...'
              : role === 'driver' ? '📡 Waiting for students...' : '⚠️ Disconnected'}
          </div>

          {isTracking && (
            <div className={`gps-status ${isLoading ? 'loading' : 'locked'}`} style={{
              fontSize: '0.75rem',
              padding: '4px 10px',
              borderRadius: '6px',
              background: isLoading ? 'rgba(251, 191, 36, 0.1)' : 'rgba(16, 185, 129, 0.1)',
              color: isLoading ? '#fbbf24' : '#10b981',
              marginTop: '8px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>{isLoading ? '📡 Searching signal...' : `🛰️ Location Fixed (${isHighAccuracy ? 'High' : 'Normal'} Precision)`}</span>
            </div>
          )}
        </>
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

      {/* Top Slider Pill Bar (Tesla Style) */}
      <div className="metrics-flex-bar">
        <div className="metric-pill">
          <span className="metric-value">
            {distDisplay} <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>{distDisplay !== '--' ? 'm' : ''}</span>
          </span>
          <span className="metric-label">Distance</span>
        </div>
        <div className="metric-pill relative-card">
          <span className="metric-value">
            {formatETA(adjustedDuration)}
          </span>
          <span className="metric-label">Smart ETA</span>
          {aiDelay > 0 && role === 'student' && (
            <div className="ai-delay-badge">+{formatETA(aiDelay)}</div>
          )}
        </div>
        <div className="metric-pill">
          <span className="metric-value">
            {speed != null && speed > 0 ? (speed * 3.6).toFixed(1) : '0.0'} <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>km/h</span>
          </span>
          <span className="metric-label">Speed</span>
        </div>
        <div className="metric-pill">
          <span className="metric-value">
            {connectionStatus === 'connected' ? '🟢' : '🔴'}
          </span>
          <span className="metric-label">Network</span>
        </div>
      </div>

      {/* Driver: Crowd Control & Notifications */}
      {role === 'driver' && connectionStatus === 'connected' && (
        <div className="driver-controls">
          <div className="control-group">
            <span className="control-label">👥 Crowd Status:</span>
            <div className="toggle-group">
              <button className={`toggle-btn ${crowdStatus === 'empty' ? 'active-empty' : ''}`} onClick={() => sendCrowdStatus('empty')}>🟢 Empty</button>
              <button className={`toggle-btn ${crowdStatus === 'medium' ? 'active-medium' : ''}`} onClick={() => sendCrowdStatus('medium')}>🟡 Medium</button>
              <button className={`toggle-btn ${crowdStatus === 'full' ? 'active-full' : ''}`} onClick={() => sendCrowdStatus('full')}>🔴 Full</button>
            </div>
          </div>
          <div className="control-group mt-2">
             <span className="control-label">⚡ Quick Notify:</span>
             <div className="quick-actions">
               <button className="quick-btn" onClick={() => onSendNotification('Arriving in 2 mins!')}>2 Mins</button>
               <button className="quick-btn" onClick={() => onSendNotification('Stuck in traffic. Running late.')}>Late</button>
               <button className="quick-btn" onClick={() => onSendNotification('Bus is full. Please wait for the next one.')}>Full</button>
             </div>
          </div>
          <div className="notify-composer mt-2">
            <input
              className="notify-input"
              type="text"
              placeholder="Custom notification..."
              value={notifyText}
              onChange={(e) => setNotifyText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button className="notify-send" onClick={handleSend} disabled={!notifyText.trim()}>
              Send
            </button>
          </div>
        </div>
      )}

      {/* Student: Gamification Island & Action Dock */}
      {role === 'student' && connectionStatus === 'connected' && (
        <div className="student-extras" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Top Dynamic Island */}
          <GamificationPanel isTracking={isTracking} />
          
          {/* Primary Action Button */}
          <button className="sos-btn" onClick={() => {
            sendSOS({ latitude, longitude, speed });
            alert('🚨 EMERGENCY SOS SENT TO DRIVER! Help is on the way.');
          }}>
            🚨 EMERGENCY SOS
          </button>

          {/* Chat Dock */}
          <div className="notify-composer" style={{
            background: 'rgba(255,255,255,0.05)',
            padding: '4px',
            borderRadius: '24px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <input
              className="notify-input"
              type="text"
              placeholder="Message driver immediately..."
              style={{
                border: 'none',
                background: 'transparent',
                paddingLeft: '16px',
                fontSize: '0.9rem'
              }}
              value={studentMessage}
              onChange={(e) => setStudentMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleStudentMessageSend()}
            />
            <button 
              className="notify-send" 
              style={{
                background: 'linear-gradient(135deg, #3b82f6, #60a5fa)',
                color: '#fff',
                borderRadius: '20px',
                padding: '10px 20px',
                fontWeight: 700
              }}
              onClick={handleStudentMessageSend} 
              disabled={!studentMessage.trim()}
            >
              Send
            </button>
          </div>
        </div>
      )}

      {/* Driver: Proximity Radar / Connection List */}
      {role === 'driver' && proximityList.length > 0 && (
        <div className="proximity-radar mt-2">
          <span className="control-label" style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.6 }}>
            📍 Nearby Connections
          </span>
          <div className="connection-scroll" style={{
            marginTop: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            maxHeight: '160px',
            overflowY: 'auto',
            paddingRight: '4px'
          }}>
            {proximityList.map((student) => (
              <div 
                key={student.id}
                onClick={() => onSelectTarget(targetPeerId === student.id ? null : student.id)}
                className={`student-card ${targetPeerId === student.id ? 'active' : ''}`}
                style={{
                  padding: '8px 12px',
                  borderRadius: '12px',
                  background: targetPeerId === student.id ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${targetPeerId === student.id ? 'rgba(59, 130, 246, 0.4)' : 'rgba(255,255,255,0.06)'}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: student.isSOS ? '#ef4444' : '#3b82f6',
                    boxShadow: student.isSOS ? '0 0 10px #ef4444' : 'none'
                  }} />
                  <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                    {student.id.slice(0, 4)}... {student.isSOS ? '🚨' : ''}
                  </span>
                </div>
                <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                  {Math.round(student.distance).toLocaleString()}m
                </span>
              </div>
            ))}
          </div>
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
