import React from 'react';
import { Bus, User } from 'lucide-react';

export const RoleSelection = ({ setRole }) => {
  return (
    <div className="role-container">
      <div 
        className="role-card glass-panel" 
        onClick={() => setRole('driver')}
      >
        <div className="role-icon-wrapper">
          <Bus size={40} />
        </div>
        <h2 className="role-title">I am a Driver</h2>
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '0 1rem' }}>
          Start a tracking session and broadcast your location.
        </p>
      </div>

      <div 
        className="role-card glass-panel" 
        onClick={() => setRole('student')}
      >
        <div className="role-icon-wrapper">
          <User size={40} />
        </div>
        <h2 className="role-title">I am a Student</h2>
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '0 1rem' }}>
          Enter a code to track the live location of your bus.
        </p>
      </div>
    </div>
  );
};
