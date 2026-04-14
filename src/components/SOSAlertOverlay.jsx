import React, { useEffect } from 'react';

export const SOSAlertOverlay = ({ sosAlert, onDismiss }) => {
  useEffect(() => {
    if (sosAlert) {
      // Play a loud alert sound or vibrate (if supported)
      if (navigator.vibrate) navigator.vibrate([300, 100, 300, 100, 300]);
    }
  }, [sosAlert]);

  if (!sosAlert) return null;

  return (
    <div className="sos-overlay">
      <div className="sos-modal pulse-red">
        <div className="sos-icon">🚨</div>
        <h1 className="sos-title">EMERGENCY SOS</h1>
        <p className="sos-text">A student has triggered an emergency alert!</p>
        <div className="sos-details">
          <p><strong>Student ID:</strong> {sosAlert.studentId}</p>
          <p><strong>Location Alert:</strong> Their marker is flashing RED on your map.</p>
          <p className="sos-time">Received at: {new Date(sosAlert.timestamp).toLocaleTimeString()}</p>
        </div>
        <button className="action-btn dismiss-sos-btn" onClick={onDismiss}>
          Acknowledge & Dismiss
        </button>
      </div>
    </div>
  );
};
