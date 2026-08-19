import React from 'react';

const overviewContent = [
  {
    icon: '🏥',
    title: 'Smart Ambulance System',
    desc: 'Real-time emergency ambulance dispatch system using AI-powered routing and intelligent hospital selection.'
  },
  {
    icon: '🤖',
    title: 'AI-Powered Assistance',
    desc: 'Get instant answers to emergency questions. Ask about ambulance location, ETA, or medical guidance via chat or voice.'
  },
  {
    icon: '📍',
    title: 'Live Tracking',
    desc: 'Track your ambulance in real-time on an interactive map. See exact location and estimated arrival time.'
  },
  {
    icon: '🏥',
    title: 'Smart Hospital Selection',
    desc: 'System automatically selects the nearest hospital based on distance, traffic, and current load capacity.'
  },
  {
    icon: '🚑',
    title: 'Multiple Ambulances',
    desc: 'Access to a fleet of equipped ambulances stationed across the city for fastest response times.'
  },
  {
    icon: '📊',
    title: 'Score-Based Matching',
    desc: 'Advanced algorithm scores ambulances based on distance, traffic conditions, and availability for optimal dispatch.'
  }
];

export default function AboutSystemView() {
  return (
    <div style={{
      background: 'rgba(15, 23, 42, 0.7)',
      borderRadius: 12,
      border: '1px solid rgba(100, 200, 255, 0.2)',
      overflow: 'hidden',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
    }}>
      <div style={{
        padding: '16px',
        borderBottom: '1px solid rgba(100, 200, 255, 0.1)',
        background: 'rgba(0, 0, 0, 0.2)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '1.2rem' }}>📋</span>
          <div>
            <div style={{ fontWeight: 700, color: '#64c8ff', fontSize: '0.95rem' }}>About This System</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>How SmartAmbulance works</div>
          </div>
        </div>
      </div>

      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}>
        <div style={{
          background: 'linear-gradient(135deg, rgba(100, 200, 255, 0.15), rgba(100, 200, 255, 0.05))',
          border: '1px solid rgba(100, 200, 255, 0.2)',
          borderRadius: 8,
          padding: '12px',
          marginBottom: 8,
        }}>
          <div style={{ fontWeight: 700, color: '#64c8ff', marginBottom: 6, fontSize: '0.9rem' }}>
            ⚡ How It Works
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            1. Click "EMERGENCY" to report your location <br/>
            2. AI scores all nearby ambulances instantly <br/>
            3. Best ambulance is dispatched in real-time <br/>
            4. Track movement on live map with updates <br/>
            5. Nearest hospital is automatically selected <br/>
            6. Chat with AI or use voice for guidance
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {overviewContent.map((item, idx) => (
            <div
              key={idx}
              style={{
                background: 'rgba(100, 200, 255, 0.05)',
                border: '1px solid rgba(100, 200, 255, 0.1)',
                borderRadius: 8,
                padding: '10px',
              }}
            >
              <div style={{ fontSize: '1.2rem', marginBottom: 4 }}>{item.icon}</div>
              <div style={{ fontWeight: 600, color: '#64c8ff', fontSize: '0.85rem', marginBottom: 3 }}>
                {item.title}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                {item.desc}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
