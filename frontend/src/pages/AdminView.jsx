import React, { useState, useEffect } from 'react';
import { socket } from '../api';
import MapView from '../components/MapView';
import CalcTable from '../components/CalcTable';

export default function AdminView() {
  const [ambulances, setAmbulances] = useState([]);
  const [requests, setRequests] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [lastScore, setLastScore] = useState([]);
  const [tab, setTab] = useState('map');
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState('');

  const fetchAll = async () => {
    try {
      const [a, r, h] = await Promise.all([
        import('../api').then(m => m.getAmbulances()),
        import('../api').then(m => m.getRequests()),
        import('../api').then(m => m.getHospitals()),
      ]);
      if (a.success) setAmbulances(a.ambulances);
      if (r.success) setRequests(r.requests);
      if (h.success) setHospitals(h.hospitals);
    } catch {
      // ignore fetch errors
    }
  };

  useEffect(() => {
    fetchAll();
    const timer = setInterval(fetchAll, 10000);

    socket.on('location_update', ({ ambulance_id, lat, lng }) => {
      setAmbulances(prev => prev.map(a => a.id === ambulance_id ? { ...a, lat, lng } : a));
    });
    socket.on('new_request', (req) => {
      setRequests(prev => [req, ...prev.slice(0, 19)]);
    });
    socket.on('ambulance_dispatched', ({ all_scores, ambulance }) => {
      setLastScore(all_scores);
      setAmbulances(prev => prev.map(a => a.id === ambulance.id ? { ...a, status: 'dispatched' } : a));
    });
    socket.on('ambulances_updated', (data) => setAmbulances(data));

    return () => {
      clearInterval(timer);
      socket.off('location_update');
      socket.off('new_request');
      socket.off('ambulance_dispatched');
      socket.off('ambulances_updated');
    };
  }, []);

  const seedAmbulances = async () => {
    setSeeding(true);
    setSeedMsg('');
    try {
      const data = await import('../api').then(m => m.seedAmbulances());
      if (data.success) {
        setSeedMsg(`✅ ${data.count} ambulances seeded!`);
        setAmbulances(data.ambulances);
      } else {
        setSeedMsg('❌ ' + data.error);
      }
    } catch (e) {
      setSeedMsg('❌ ' + e.message);
    }
    setSeeding(false);
  };

  const available = ambulances.filter(a => a.status === 'available').length;
  const dispatched = ambulances.filter(a => a.status === 'dispatched').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%', overflow: 'hidden' }}>
      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, flexShrink: 0 }}>
        <StatCard icon="🚑" label="Total Fleet" value={ambulances.length} color="#38bdf8" />
        <StatCard icon="✅" label="Available" value={available} color="#22c55e" />
        <StatCard icon="🚨" label="Active Dispatches" value={dispatched} color="#f59e0b" />
        <StatCard icon="📋" label="Total Requests" value={requests.length} color="#a78bfa" />
      </div>

      {/* Tabs */}
      <div className="glass-card" style={{ padding: '12px 16px', flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {['map', 'ambulances', 'requests', 'scores'].map(t => (
            <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t === 'map' ? '🗺️ Live Map' : t === 'ambulances' ? '🚑 Fleet' : t === 'requests' ? '📋 Requests' : '📊 Last Dispatch'}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {seedMsg && <span style={{ fontSize: '0.8rem', color: seedMsg.startsWith('✅') ? '#4ade80' : '#f87171' }}>{seedMsg}</span>}
          <button
            onClick={seedAmbulances}
            disabled={seeding}
            style={{ padding: '7px 16px', borderRadius: 8, background: seeding ? 'rgba(255,255,255,0.05)' : 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', cursor: seeding ? 'not-allowed' : 'pointer', fontSize: '0.82rem', fontWeight: 600 }}
          >
            {seeding ? '⏳ Seeding...' : '🌱 Seed Ambulances'}
          </button>
          <button
            onClick={fetchAll}
            style={{ padding: '7px 16px', borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.82rem' }}
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {tab === 'map' && (
          <div className="glass-card" style={{ height: '100%', padding: 4 }}>
            <MapView ambulances={ambulances} patient={null} selectedAmb={null} route={null} hospitals={hospitals} />
          </div>
        )}

        {tab === 'ambulances' && (
          <div className="sidebar glass-card" style={{ height: '100%', padding: 20 }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 14, color: '#38bdf8' }}>Fleet Status</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
              {ambulances.map(amb => (
                <div key={amb.id} style={{ padding: 14, borderRadius: 12, border: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.03)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ fontWeight: 700 }}>🚑 {amb.name}</div>
                    <span className={`badge ${amb.status === 'available' ? 'badge-available' : amb.status === 'dispatched' ? 'badge-dispatched' : 'badge-busy'}`}>{amb.status}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <span>👤 {amb.driver}</span>
                    <span>🚘 {amb.vehicle}</span>
                    <span>🏥 {amb.hospital}</span>
                    <span>📍 {amb.lat?.toFixed(4)}, {amb.lng?.toFixed(4)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'requests' && (
          <div className="sidebar glass-card" style={{ height: '100%', padding: 20 }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 14, color: '#a78bfa' }}>Request Log</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {requests.length === 0 && <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>No requests yet</div>}
              {requests.map(r => (
                <div key={r.id} style={{ padding: '12px 16px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.03)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{r.patient_name || 'Unknown'}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      📍 {r.patient_lat?.toFixed(4)}, {r.patient_lng?.toFixed(4)}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {new Date(r.created_at).toLocaleTimeString()}
                    </div>
                  </div>
                  <span className={`badge ${r.status === 'completed' ? 'badge-available' : r.status === 'dispatched' ? 'badge-dispatched' : 'badge-pending'}`}>
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'scores' && (
          <div className="glass-card" style={{ height: '100%', overflow: 'auto', padding: 20 }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 8, color: '#f59e0b' }}>📊 Last Dispatch Calculation</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 16 }}>
              Formula: <code style={{ color: '#38bdf8' }}>score = (0.5 × distance) + (0.4 × traffic_time) + (0.1 × availability)</code>
            </p>
            {lastScore.length === 0
              ? <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>No dispatch yet — trigger an Emergency from the Patient tab</div>
              : <CalcTable scores={lastScore} bestId={lastScore[0]?.id} />
            }
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="stat-card">
      <div style={{ fontSize: '1.5rem' }}>{icon}</div>
      <div>
        <div style={{ fontSize: '1.6rem', fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{label}</div>
      </div>
    </div>
  );
}
