import React, { useState, useEffect } from 'react';
import { socket } from '../api';
import MapView from '../components/MapView';

export default function DriverView() {
  const [ambulances, setAmbulances] = useState([]);
  const [selectedAmb, setSelectedAmb] = useState(null);
  const [tracking, setTracking] = useState(false);
  const [position, setPosition] = useState(null);
  const [status, setStatus] = useState('idle');
  const [request, setRequest] = useState(null);
  const [watchId, setWatchId] = useState(null);
  const [simInterval, setSimInterval] = useState(null);

  useEffect(() => {
    import('../api').then(m => m.getAmbulances()).then(d => { if (d.success) setAmbulances(d.ambulances); });

    socket.on('dispatch_order', (data) => {
      setRequest(data);
      setStatus('dispatched');
    });

    socket.on('location_update', ({ ambulance_id, lat, lng }) => {
      setAmbulances(prev => prev.map(a => a.id === ambulance_id ? { ...a, lat, lng } : a));
    });

    return () => {
      socket.off('dispatch_order');
      socket.off('location_update');
    };
  }, []);

  const handleSelect = (amb) => {
    setSelectedAmb(amb);
    socket.emit('driver_register', { ambulance_id: amb.id });
    setStatus('ready');
  };

  const startTracking = () => {
    if (!selectedAmb) return;
    setTracking(true);

    if (navigator.geolocation) {
      const id = navigator.geolocation.watchPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setPosition(loc);
          socket.emit('driver_location', { ambulance_id: selectedAmb.id, ...loc });
        },
        () => startSimulation(),
        { enableHighAccuracy: true, maximumAge: 2000 }
      );
      setWatchId(id);
    } else {
      startSimulation();
    }
  };

  const startSimulation = () => {
    let lat = selectedAmb.lat;
    let lng = selectedAmb.lng;
    const interval = setInterval(() => {
      lat += (Math.random() - 0.5) * 0.001;
      lng += (Math.random() - 0.5) * 0.001;
      const loc = { lat, lng };
      setPosition(loc);
      socket.emit('driver_location', { ambulance_id: selectedAmb.id, ...loc });
    }, 3000);
    setSimInterval(interval);
  };

  const stopTracking = () => {
    setTracking(false);
    if (watchId) navigator.geolocation.clearWatch(watchId);
    if (simInterval) clearInterval(simInterval);
  };

  return (
    <div style={{ display: 'flex', gap: 20, height: '100%' }}>
      {/* Left */}
      <div className="sidebar" style={{ width: 320, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="glass-card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16, color: '#38bdf8' }}>🚑 Driver Panel</h2>

          {!selectedAmb ? (
            <>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 14 }}>Select your ambulance to begin:</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {ambulances.map(amb => (
                  <button
                    key={amb.id}
                    onClick={() => handleSelect(amb)}
                    style={{
                      padding: '12px 16px', borderRadius: 10, cursor: 'pointer',
                      background: 'rgba(56,189,248,0.08)', border: '1px solid rgba(56,189,248,0.25)',
                      color: '#f1f5f9', textAlign: 'left', transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>🚑 {amb.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Vehicle: {amb.vehicle}</div>
                    <span className={`badge ${amb.status === 'available' ? 'badge-available' : 'badge-busy'}`} style={{ marginTop: 4 }}>
                      {amb.status}
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div>
              <div className="amb-card selected" style={{ marginBottom: 16 }}>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>🚑 {selectedAmb.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Driver: {selectedAmb.driver}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Vehicle: {selectedAmb.vehicle}</div>
              </div>

              {/* Status */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Status:</span>
                  <span className={`badge ${status === 'dispatched' ? 'badge-dispatched' : status === 'ready' ? 'badge-available' : 'badge-pending'}`}>
                    {status === 'dispatched' ? '🚑 Dispatched' : status === 'ready' ? '✅ Ready' : '⏳ Idle'}
                  </span>
                </div>

                {/* Dispatch notification */}
                {request && (
                  <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(56,189,248,0.1)', border: '1px solid rgba(56,189,248,0.3)', marginBottom: 10 }}>
                    <div style={{ fontWeight: 700, color: '#38bdf8', fontSize: '0.88rem', marginBottom: 4 }}>📡 Dispatch Order Received!</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Patient: {request.patient_lat?.toFixed(4)}, {request.patient_lng?.toFixed(4)}
                    </div>
                  </div>
                )}

                {/* Position */}
                {position && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', padding: '8px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.03)' }}>
                    📍 Live: {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
                  </div>
                )}
              </div>

              {/* Controls */}
              {!tracking ? (
                <button
                  onClick={startTracking}
                  style={{ width: '100%', padding: '12px', borderRadius: 10, background: 'linear-gradient(135deg,#22c55e,#16a34a)', border: 'none', color: '#fff', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' }}
                >
                  📡 Start Location Sharing
                </button>
              ) : (
                <button
                  onClick={stopTracking}
                  style={{ width: '100%', padding: '12px', borderRadius: 10, background: 'linear-gradient(135deg,#ef4444,#b91c1c)', border: 'none', color: '#fff', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' }}
                >
                  ⏹ Stop Tracking
                </button>
              )}

              <button
                onClick={() => { stopTracking(); setSelectedAmb(null); setStatus('idle'); setRequest(null); }}
                style={{ width: '100%', marginTop: 8, padding: '10px', borderRadius: 10, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.82rem' }}
              >
                Switch Ambulance
              </button>
            </div>
          )}
        </div>

        {tracking && (
          <div className="glass-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e', animation: 'emergencyPulse 1.5s infinite', display: 'inline-block' }}></span>
              <span style={{ fontSize: '0.82rem', color: '#4ade80', fontWeight: 600 }}>Live Tracking Active</span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6 }}>
              Broadcasting your location every 3 seconds to all connected clients.
            </p>
          </div>
        )}
      </div>

      {/* Map */}
      <div className="glass-card" style={{ flex: 1, padding: 4 }}>
        <MapView
          ambulances={ambulances}
          patient={request ? { lat: request.patient_lat, lng: request.patient_lng } : null}
          selectedAmb={selectedAmb}
          route={null}
          hospitals={[]}
        />
      </div>
    </div>
  );
}
