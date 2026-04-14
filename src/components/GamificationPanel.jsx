import React, { useEffect, useState } from 'react';

export const GamificationPanel = ({ isTracking }) => {
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [showAnimation, setShowAnimation] = useState(false);

  useEffect(() => {
    // Load from local storage
    const savedXp = parseInt(localStorage.getItem('travel_xp') || '0', 10);
    setXp(savedXp);
    setLevel(Math.floor(savedXp / 100) + 1);
  }, []);

  useEffect(() => {
    // Save to local storage whenever XP changes
    localStorage.setItem('travel_xp', xp.toString());
    setLevel(Math.floor(xp / 100) + 1);
  }, [xp]);

  useEffect(() => {
    if (isTracking) {
      // Simulate earning XP while tracking
      const interval = setInterval(() => {
        setXp((prev) => {
          setShowAnimation(true);
          setTimeout(() => setShowAnimation(false), 1500);
          return prev + 5;
        });
      }, 10000); // 5 XP every 10 seconds for demo
      return () => clearInterval(interval);
    }
  }, [isTracking]);

  const progress = (xp % 100) + '%';
  const pointsToNext = 100 - (xp % 100);

  return (
    <div className="gamification-card" style={{ 
      background: 'rgba(0,0,0,0.4)', 
      border: '1px solid rgba(34, 211, 238, 0.2)',
      borderRadius: '24px',
      padding: '8px 16px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ 
          background: 'rgba(34, 211, 238, 0.15)', 
          padding: '8px 12px', 
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'baseline',
          gap: '4px'
        }}>
          <span className={`gami-xp ${showAnimation ? 'xp-bounce' : ''}`} style={{ fontSize: '1.2rem' }}>{xp}</span>
          <span style={{ fontSize: '0.65rem', color: '#67e8f9', fontWeight: 800 }}>XP</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span className="gami-level" style={{ background: 'transparent', padding: 0, fontSize: '0.8rem', color: '#fff' }}>Level {level}</span>
          <span style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.5)' }}>{pointsToNext} to next</span>
        </div>
      </div>
      
      <div style={{ width: '60px', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
        <div className="gami-progress-bar" style={{ width: progress }}></div>
      </div>
    </div>
  );
};
