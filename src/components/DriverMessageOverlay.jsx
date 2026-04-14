import React, { useEffect } from 'react';

export const DriverMessageOverlay = ({ driverMessage, onDismiss }) => {
  useEffect(() => {
    if (driverMessage && navigator.vibrate) {
      navigator.vibrate([100, 50, 100]);
    }
  }, [driverMessage]);

  if (!driverMessage) return null;

  return (
    <div className="message-overlay" style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(5, 5, 5, 0.7)',
      backdropFilter: 'blur(5px)',
      zIndex: 9998,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div className="message-modal" style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        border: '1px solid rgba(59, 130, 246, 0.4)',
        borderRadius: '20px',
        padding: '24px',
        maxWidth: '400px',
        width: '100%',
        boxShadow: '0 10px 40px rgba(59, 130, 246, 0.3)',
        animation: 'popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
      }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '10px', textAlign: 'center' }}>💬</div>
        <h2 style={{ color: '#60a5fa', fontSize: '1.2rem', fontWeight: 800, textAlign: 'center', marginBottom: '16px' }}>
          New Student Message
        </h2>
        <div style={{
          background: 'rgba(0,0,0,0.3)',
          padding: '16px',
          borderRadius: '12px',
          borderLeft: '4px solid #3b82f6',
          marginBottom: '20px',
          color: '#f8fafc',
          fontSize: '1rem',
          lineHeight: 1.5
        }}>
          "{driverMessage.text}"
        </div>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', textAlign: 'center', marginBottom: '8px' }}>
          Student ID: {driverMessage.studentId} • {new Date(driverMessage.timestamp).toLocaleTimeString()}
        </p>
        {driverMessage.location?.latitude && driverMessage.location?.longitude && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: '#34d399',
            padding: '8px',
            borderRadius: '8px',
            fontSize: '0.75rem',
            textAlign: 'center',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}>
            <span>📍</span>
            Live Location Attached: {driverMessage.location.latitude.toFixed(4)}, {driverMessage.location.longitude.toFixed(4)}
          </div>
        )}
        <button className="action-btn w-full" onClick={onDismiss}>
          Close message
        </button>
      </div>
    </div>
  );
};
