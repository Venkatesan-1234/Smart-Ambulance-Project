import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import PatientView from './pages/PatientView';
import DriverView from './pages/DriverView';
import AdminView from './pages/AdminView';
import RewardsView from './pages/RewardsView';
import AboutSystemView from './pages/AboutSystemView';
import HealthcareAdviceView from './pages/HealthcareAdviceView';
import './index.css';

const TABS = [
  { id: 'patient', label: 'Patient', icon: '🆘', view: PatientView },
  { id: 'driver', label: 'Driver', icon: '🚑', view: DriverView },
  { id: 'admin', label: 'Admin', icon: '📊', view: AdminView },
  { id: 'rewards', label: 'Rewards', icon: '🏆', view: RewardsView },
  { id: 'about', label: 'About This System', icon: '📋', view: AboutSystemView },
  { id: 'healthcare', label: 'Healthcare Advice', icon: '🏥', view: HealthcareAdviceView },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('patient');
  const ActiveView = TABS.find(t => t.id === activeTab)?.view || PatientView;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-900)' }}>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#18182a',
              color: '#f1f5f9',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 12
            }
          }}
        />

        {/* ─── Header / Navbar ─────────────────────────────────────────────── */}
        <header style={{
          flexShrink: 0,
          background: 'rgba(10,10,15,0.95)',
          borderBottom: '1px solid rgba(239,68,68,0.18)',
          backdropFilter: 'blur(20px)',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          height: 64,
          gap: 16,
          position: 'relative',
          zIndex: 1000,
          boxShadow: '0 4px 24px rgba(0,0,0,0.3), 0 1px 0 rgba(255,255,255,0.04) inset',
          transformStyle: 'preserve-3d',
          transform: 'translateZ(0)',
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, transformStyle: 'preserve-3d' }}>
            <div style={{
              width: 42, height: 42, borderRadius: 12,
              background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.35rem',
              boxShadow: '0 0 24px rgba(239,68,68,0.55), 0 4px 8px rgba(0,0,0,0.3)',
              transform: 'translateZ(4px)',
              transition: 'transform 0.3s ease',
            }}>🚑</div>
            <div>
              <div className="logo-glow" style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.5px', transform: 'translateZ(2px)' }}>
                SmartAmbulance
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', letterSpacing: '1.5px', textTransform: 'uppercase', transform: 'translateZ(1px)' }}>
                Emergency Dispatch System
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav style={{ display: 'flex', gap: 6, transformStyle: 'preserve-3d' }}>
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '8px 18px',
                  borderRadius: 10,
                  border: '1px solid ' + (activeTab === tab.id ? 'rgba(239,68,68,0.4)' : 'transparent'),
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  background: activeTab === tab.id ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.03)',
                  color: activeTab === tab.id ? '#f87171' : 'var(--text-muted)',
                  transform: activeTab === tab.id ? 'translateZ(4px)' : 'translateZ(0)',
                  boxShadow: activeTab === tab.id ? '0 4px 16px rgba(239,68,68,0.2)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  transformStyle: 'preserve-3d',
                }}
              >
                <span style={{ fontSize: '0.9rem' }}>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Live indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto', transformStyle: 'preserve-3d' }}>
            <span style={{ position: 'relative', display: 'inline-flex', width: 10, height: 10, transform: 'translateZ(2px)' }}>
              <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#22c55e', animation: 'ping 1.5s cubic-bezier(0,0,0.2,1) infinite', opacity: 0.75 }}></span>
              <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 8px rgba(34,197,94,0.6)' }}></span>
            </span>
            <span style={{ fontSize: '0.78rem', color: '#4ade80', fontWeight: 600, transform: 'translateZ(1px)' }}>System Live</span>
          </div>
        </header>

        {/* ─── Main Content ─────────────────────────────────────────────────── */}
        <main style={{ flex: 1, padding: 20, position: 'relative', zIndex: 1 }}>
          <ActiveView activeTab={activeTab} />
        </main>
      </div>
  );
}
