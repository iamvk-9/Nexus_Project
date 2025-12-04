import { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

function App() {
  const [status, setStatus] = useState("Connecting...");
  const [readings, setReadings] = useState([]);
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

  useEffect(() => {
    // Check Backend Status
    axios.get('http://localhost:8000/')
      .then(res => setStatus("ONLINE"))
      .catch(err => setStatus("OFFLINE"));

    // Poll Data every 2 seconds
    const interval = setInterval(fetchReadings, 2000);
    return () => clearInterval(interval);
  }, []);

  const fetchReadings = () => {
    axios.get('http://localhost:8000/readings/')
      .then(res => {
        // Reverse array so chart goes Left (Old) -> Right (New)
        const data = res.data.reverse(); 
        setReadings(data);
      })
      .catch(err => console.error(err));
  };

  // --- STYLING & LOGIC ---
  const latest = readings[readings.length - 1] || {}; // Get the newest item (last in reversed array)
  const isCritical = latest.status === "CRITICAL_FIRE";
  const isWarning = latest.status === "WARNING";

  // Dynamic Theme Colors
  const accentColor = isCritical ? '#ff003c' : (isWarning ? '#ffa600' : '#00f2ff');
  const bgGradient = isCritical 
    ? 'linear-gradient(135deg, #2b0000 0%, #000000 100%)' 
    : 'linear-gradient(135deg, #0f172a 0%, #000000 100%)';

  return (
    <div style={{
      minHeight: '100vh',
      background: bgGradient,
      color: '#e2e8f0',
      fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      padding: '20px',
      transition: 'background 0.5s ease'
    }}>
      
      {/* HEADER */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: `1px solid ${accentColor}`, paddingBottom: '10px' }}>
        <h1 style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '2px', textShadow: `0 0 10px ${accentColor}` }}>
          🛡️ Nexus Command
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>SYSTEM STATUS:</span>
          <span style={{ 
            fontWeight: 'bold', 
            color: status === "ONLINE" ? '#00ff9d' : '#ff003c',
            textShadow: status === "ONLINE" ? '0 0 10px #00ff9d' : 'none'
          }}>
            {status} ●
          </span>
        </div>
      </header>

      {/* MAIN GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px', height: 'calc(100vh - 120px)' }}>
        
        {/* LEFT COLUMN: CHART & BIG STATS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* 1. Big Status Card */}
          <div style={cardStyle(accentColor)}>
            <h3 style={{ margin: '0 0 10px 0', opacity: 0.7 }}>CURRENT SECTOR TEMP</h3>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '15px' }}>
              <span style={{ fontSize: '4rem', fontWeight: 'bold', color: accentColor }}>
                {latest.temperature || "--"}°C
              </span>
              <span style={{ fontSize: '1.5rem', textTransform: 'uppercase', letterSpacing: '1px', color: accentColor }}>
                {latest.status || "NO SIGNAL"}
              </span>
            </div>
            <p style={{ margin: 0, opacity: 0.5, fontSize: '0.9rem' }}>Device ID: {latest.device_id || "Searching..."}</p>
          </div>

          {/* 2. The Chart */}
          <div style={{ ...cardStyle(accentColor), flex: 1, minHeight: '300px' }}>
            <h3 style={{ margin: '0 0 20px 0', opacity: 0.7 }}>THERMAL HISTORY (Live)</h3>
            <ResponsiveContainer width="100%" height="90%">
              <LineChart data={readings}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="timestamp" tick={false} />
                <YAxis domain={[0, 100]} stroke="#666" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#000', border: `1px solid ${accentColor}` }}
                  itemStyle={{ color: accentColor }}
                />
                <Line 
                  type="monotone" 
                  dataKey="temperature" 
                  stroke={accentColor} 
                  strokeWidth={3} 
                  dot={false} 
                  activeDot={{ r: 8 }}
                  animationDuration={500}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* RIGHT COLUMN: LOGS */}
        <div style={{ ...cardStyle(accentColor), overflowY: 'auto' }}>
          <h3 style={{ margin: '0 0 15px 0', opacity: 0.7, borderBottom: '1px solid #333', paddingBottom: '10px' }}>
            EVENT LOG
          </h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {/* Show reversed array again so newest is at top of list */}
            {[...readings].reverse().map((r, i) => (
              <li key={i} style={{ 
                marginBottom: '10px', 
                padding: '10px', 
                background: 'rgba(255,255,255,0.03)', 
                borderLeft: `3px solid ${r.status === 'CRITICAL_FIRE' ? '#ff003c' : (r.status === 'WARNING' ? '#ffa600' : '#00f2ff')}` 
              }}>
                <div style={{ fontSize: '0.8rem', opacity: 0.5 }}>{r.timestamp.split('T')[1].split('.')[0]}</div>
                <div style={{ fontWeight: 'bold' }}>{r.temperature}°C</div>
                <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', opacity: 0.8 }}>{r.status}</div>
              </li>
            ))}
          </ul>
        </div>

      </div>
    </div>
  );
}

// Helper for Glassmorphism Card Style
const cardStyle = (borderColor) => ({
  background: 'rgba(25, 25, 35, 0.6)',
  backdropFilter: 'blur(10px)',
  borderRadius: '12px',
  padding: '20px',
  border: `1px solid rgba(255, 255, 255, 0.1)`,
  boxShadow: '0 4px 30px rgba(0, 0, 0, 0.5)',
  transition: 'border-color 0.3s ease',
  borderColor: `${borderColor}44` // Adds transparency to the border color
});

export default App;