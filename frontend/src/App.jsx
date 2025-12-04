import { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import './App.css'; // <--- IMPORT THE NEW CSS

// Use the Vercel variable or fallback to localhost
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function App() {
  const [status, setStatus] = useState("Connecting...");
  const [readings, setReadings] = useState([]);

  useEffect(() => {
    // Check Status
    axios.get(`${API_URL}/`)
      .then(res => setStatus("ONLINE"))
      .catch(err => setStatus("OFFLINE"));

    // Poll Data
    const interval = setInterval(fetchReadings, 2000);
    return () => clearInterval(interval);
  }, []);

  const fetchReadings = () => {
    axios.get(`${API_URL}/readings/`)
      .then(res => {
        const data = res.data.reverse(); 
        setReadings(data);
      })
      .catch(err => console.error(err));
  };

  // --- LOGIC ---
  const latest = readings[readings.length - 1] || {};
  const isCritical = latest.status === "CRITICAL_FIRE";
  const isWarning = latest.status === "WARNING";

  // Dynamic Colors (We still keep these in JS because they change logically)
  const accentColor = isCritical ? '#ff003c' : (isWarning ? '#ffa600' : '#00f2ff');
  const bgGradient = isCritical 
    ? 'linear-gradient(135deg, #2b0000 0%, #000000 100%)' 
    : 'linear-gradient(135deg, #0f172a 0%, #000000 100%)';

  return (
    <div className="dashboard-container" style={{ background: bgGradient }}>
      
      {/* HEADER */}
      <header style={{ borderColor: accentColor }}>
        <h1 style={{ textShadow: `0 0 10px ${accentColor}` }}>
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
      <div className="main-grid">
        
        {/* LEFT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* 1. Status Card */}
          <div className="glass-card" style={{ borderColor: `${accentColor}44` }}>
            <h3 style={{ margin: '0 0 10px 0', opacity: 0.7 }}>CURRENT SECTOR TEMP</h3>
            <div className="temp-display">
              <span className="big-temp" style={{ color: accentColor }}>
                {latest.temperature || "--"}°C
              </span>
              <span className="status-text" style={{ color: accentColor }}>
                {latest.status || "NO SIGNAL"}
              </span>
            </div>
            <p style={{ margin: 0, opacity: 0.5, fontSize: '0.9rem' }}>Device ID: {latest.device_id || "Searching..."}</p>
          </div>

          {/* 2. Chart Card */}
          <div className="glass-card" style={{ flex: 1, borderColor: `${accentColor}44` }}>
            <h3 style={{ margin: '0 0 20px 0', opacity: 0.7 }}>THERMAL HISTORY (Live)</h3>
            <ResponsiveContainer width="100%" height="100%">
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
        <div className="glass-card log-container" style={{ borderColor: `${accentColor}44`, overflowY: 'hidden' }}>
          <h3 style={{ margin: '0 0 15px 0', opacity: 0.7, borderBottom: '1px solid #333', paddingBottom: '10px' }}>
            EVENT LOG
          </h3>
          <ul className="log-list">
            {[...readings].reverse().map((r, i) => (
              <li key={i} className="log-item" style={{ 
                borderColor: r.status === 'CRITICAL_FIRE' ? '#ff003c' : (r.status === 'WARNING' ? '#ffa600' : '#00f2ff') 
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

export default App;