import React, { useState, useEffect } from 'react';
import { RoleSelection } from './components/RoleSelection';
import { DriverScreen } from './components/DriverScreen';
import { StudentScreen } from './components/StudentScreen';
import { Sun, Moon } from 'lucide-react';
import './index.css';

function App() {
  const [role, setRole] = useState(null); // 'driver', 'student'
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light');
    } else {
      document.body.classList.remove('light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleBack = () => setRole(null);

  return (
    <div className="app-container">
      <button className="theme-toggle" onClick={toggleTheme} title="Toggle Theme">
        {theme === 'dark' ? <Sun size={24} /> : <Moon size={24} />}
      </button>

      {!role && <RoleSelection setRole={setRole} />}
      {role === 'driver' && <DriverScreen onBack={handleBack} />}
      {role === 'student' && <StudentScreen onBack={handleBack} />}
    </div>
  );
}

export default App;
