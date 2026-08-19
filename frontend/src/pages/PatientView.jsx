import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { socket } from '../api';
import MapView from '../components/MapView';
import AmbulanceCard from '../components/AmbulanceCard';
import CalcTable from '../components/CalcTable';
import CollapsibleChatBot from '../components/CollapsibleChatBot';

// ─── Phase constants ──────────────────────────────────────────────────────────
const PHASE = {
  IDLE: 'idle',
  REQUESTING: 'requesting',
  CALCULATING: 'calculating',
  TO_PATIENT: 'to_patient',        // ambulance moving to patient
  ARRIVED_PATIENT: 'arrived_patient', // ambulance at patient, picking up
  FINDING_HOSPITAL: 'finding_hospital',
  TO_HOSPITAL: 'to_hospital',      // ambulance moving to hospital
  ARRIVED_HOSPITAL: 'arrived_hospital',
};

const PHASE_STEPS = [
  { id: PHASE.REQUESTING, icon: '📡', label: 'Locating You' },
  { id: PHASE.CALCULATING, icon: '🧠', label: 'Scoring Ambulances' },
  { id: PHASE.TO_PATIENT, icon: '🚑', label: 'Ambulance En Route' },
  { id: PHASE.ARRIVED_PATIENT, icon: '🩺', label: 'Patient Picked Up' },
  { id: PHASE.FINDING_HOSPITAL, icon: '🏥', label: 'Finding Hospital' },
  { id: PHASE.TO_HOSPITAL, icon: '🚀', label: 'Racing to Hospital' },
  { id: PHASE.ARRIVED_HOSPITAL, icon: '✅', label: 'Arrived at Hospital' },
];

const PHASE_ORDER = [PHASE.IDLE, PHASE.REQUESTING, PHASE.CALCULATING, PHASE.TO_PATIENT, PHASE.ARRIVED_PATIENT, PHASE.FINDING_HOSPITAL, PHASE.TO_HOSPITAL, PHASE.ARRIVED_HOSPITAL];

function phaseIndex(phase) { return PHASE_ORDER.indexOf(phase); }

// Returns the distance travelled along a road route at the point closest to the
// live ambulance location. Route coordinates are GeoJSON [longitude, latitude].
function routeProgressFromPosition(geometry, position) {
  const points = geometry?.type === 'LineString' ? geometry.coordinates : [];
  if (points.length < 2 || !position) return 0;

  const metersPerDegreeLat = 111_320;
  const metersPerDegreeLng = metersPerDegreeLat * Math.cos((position.lat * Math.PI) / 180);
  let total = 0;
  let closestAlong = 0;
  let closestDistanceSquared = Number.POSITIVE_INFINITY;

  for (let index = 1; index < points.length; index += 1) {
    const [startLng, startLat] = points[index - 1];
    const [endLng, endLat] = points[index];
    const startX = startLng * metersPerDegreeLng;
    const startY = startLat * metersPerDegreeLat;
    const segmentX = endLng * metersPerDegreeLng - startX;
    const segmentY = endLat * metersPerDegreeLat - startY;
    const segmentLength = Math.hypot(segmentX, segmentY);
    if (!segmentLength) continue;

    const pointX = position.lng * metersPerDegreeLng;
    const pointY = position.lat * metersPerDegreeLat;
    const projection = Math.max(0, Math.min(1, ((pointX - startX) * segmentX + (pointY - startY) * segmentY) / (segmentLength ** 2)));
    const projectedX = startX + projection * segmentX;
    const projectedY = startY + projection * segmentY;
    const distanceSquared = (pointX - projectedX) ** 2 + (pointY - projectedY) ** 2;
    if (distanceSquared < closestDistanceSquared) {
      closestDistanceSquared = distanceSquared;
      closestAlong = total + projection * segmentLength;
    }
    total += segmentLength;
  }

  return total ? Math.round(Math.max(0, Math.min(100, (closestAlong / total) * 100))) : 0;
}

function routeDistanceKm(geometry) {
  const points = geometry?.type === 'LineString' ? geometry.coordinates : [];
  return points.slice(1).reduce((total, [lng, lat], index) => {
    const [previousLng, previousLat] = points[index];
    const latKm = (lat - previousLat) * 111.32;
    const lngKm = (lng - previousLng) * 111.32 * Math.cos((lat * Math.PI) / 180);
    return total + Math.hypot(latKm, lngKm);
  }, 0);
}

export default function PatientView() {
  const [phase, setPhase] = useState(PHASE.IDLE);
  const [ambulances, setAmbulances] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [patient, setPatient] = useState(null);
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');

  // Dispatch state
  const [allAmbScores, setAllAmbScores] = useState([]);
  const [bestAmb, setBestAmb] = useState(null);
  const [ambRoute, setAmbRoute] = useState(null);   // route: ambulance → patient
  const [ambProgress, setAmbProgress] = useState(0); // 0-100 %

  // Hospital state
  const [allHospScores, setAllHospScores] = useState([]);
  const [bestHosp, setBestHosp] = useState(null);
  const [hospRoute, setHospRoute] = useState(null);  // route: patient → hospital
  const [hospProgress, setHospProgress] = useState(0);

  const [, setArrivedHospName] = useState('');
  const [panel, setPanel] = useState('amb'); // 'amb' | 'hosp'

  // Live tracked ambulance position
  const [liveAmbPos, setLiveAmbPos] = useState(null);
  const bestAmbRef = useRef(null);
  const bestHospRef = useRef(null);

  // ─── Fetch data ─────────────────────────────────────────────────────────────
  const fetchAmbulances = async () => {
    try {
      const data = await import('../api').then(m => m.getAmbulances());
      if (data?.success) setAmbulances(data.ambulances);
    } catch {
      // ignore
    }
  };

  const fetchHospitals = async () => {
    try {
      const data = await import('../api').then(m => m.getHospitals());
      if (data?.success) setHospitals(data.hospitals);
    } catch {
      // ignore
    }
  };

  // ─── Socket listeners ────────────────────────────────────────────────────────
  useEffect(() => {
    fetchAmbulances();
    fetchHospitals();

    socket.on('location_update', ({ ambulance_id, lat, lng, phase: serverPhase, step, total }) => {
      setAmbulances(prev => prev.map(a => a.id === ambulance_id ? { ...a, lat, lng } : a));
      // Update live position for tracked ambulance
      if (bestAmbRef.current && ambulance_id === bestAmbRef.current.id) {
        setLiveAmbPos({ lat, lng });
        if (serverPhase === 'to_hospital') {
          // Phase two is position-based: project each live update onto the
          // patient-to-hospital road route instead of advancing a timer.
          setHospProgress(routeProgressFromPosition(bestHospRef.current?.geometry, { lat, lng }));
        }
        if (step !== undefined && total !== undefined) {
          const pct = Math.round((step / total) * 100);
          if (serverPhase === 'to_patient') setAmbProgress(pct);
        }
      }
    });

    socket.on('ambulance_dispatched', ({ ambulance, all_scores }) => {
      setAllAmbScores(all_scores);
      setBestAmb(ambulance);
      bestAmbRef.current = ambulance;
      setAmbRoute(ambulance.geometry);
      setLiveAmbPos({ lat: ambulance.lat, lng: ambulance.lng });
      setPhase(PHASE.TO_PATIENT);
      setPanel('amb');
      const eta = Math.ceil(ambulance.trafficTime || ambulance.duration);
      toast.success(`🚑 ${ambulance.name} dispatched! ETA ~${eta} min`, { duration: 4000 });
    });

    socket.on('ambulance_arrived_patient', () => {
      setPhase(PHASE.ARRIVED_PATIENT);
      setAmbProgress(100);
      toast('🩺 Ambulance reached patient! Finding nearest hospital...', { icon: '🩺', duration: 3500 });
      // Brief pause, then show finding_hospital phase
      setTimeout(() => setPhase(PHASE.FINDING_HOSPITAL), 1800);
    });

    socket.on('hospital_selected', ({ best_hospital, all_hospital_scores }) => {
      setAllHospScores(all_hospital_scores);
      setBestHosp(best_hospital);
      bestHospRef.current = best_hospital;
      setHospRoute(best_hospital.geometry);
      setHospProgress(0);
      setPhase(PHASE.TO_HOSPITAL);
      setPanel('hosp');
      const eta = Math.ceil(best_hospital.trafficTime || best_hospital.duration);
      toast.success(`🏥 ${best_hospital.name} selected! ETA ~${eta} min`, { duration: 4000 });
    });

    socket.on('ambulance_arrived_hospital', ({ hospital_name }) => {
      setPhase(PHASE.ARRIVED_HOSPITAL);
      setHospProgress(100);
      setArrivedHospName(hospital_name);
      toast.success(`✅ Patient safely delivered to ${hospital_name}!`, { duration: 6000 });
    });

    socket.on('ambulances_updated', (data) => setAmbulances(data));

    return () => {
      socket.off('location_update');
      socket.off('ambulance_dispatched');
      socket.off('ambulance_arrived_patient');
      socket.off('hospital_selected');
      socket.off('ambulance_arrived_hospital');
      socket.off('ambulances_updated');
    };
  }, []);

  // ─── GPS / Location ──────────────────────────────────────────────────────────
  const getLocation = () =>
    new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ lat: 13.0827 + (Math.random() - 0.5) * 0.015, lng: 80.2707 + (Math.random() - 0.5) * 0.015 });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => resolve({ lat: 13.0827 + (Math.random() - 0.5) * 0.015, lng: 80.2707 + (Math.random() - 0.5) * 0.015 }),
        { timeout: 5000 }
      );
    });

  // ─── Emergency handler ────────────────────────────────────────────────────────
  const handleEmergency = async () => {
    if (phase !== PHASE.IDLE) return;
    setPhase(PHASE.REQUESTING);
    toast.loading('📍 Detecting your location...', { id: 'loc' });

    try {
      const loc = await getLocation();
      setPatient(loc);
      toast.success('📍 Location acquired!', { id: 'loc' });

      // Create DB request
      const r1 = await import('../api').then(m => m.requestAmbulance({
        patient_name: patientName || 'Emergency Patient',
        patient_lat: loc.lat,
        patient_lng: loc.lng,
        patient_phone: patientPhone
      }));
      const d1 = r1;
      if (!d1.success) throw new Error(d1.error);

      setPhase(PHASE.CALCULATING);
      toast.loading('🧠 Scoring all ambulances...', { id: 'calc' });

      // Score & assign
      const r2 = await import('../api').then(m => m.assignBest({
        request_id: d1.request.id,
        patient_lat: loc.lat,
        patient_lng: loc.lng
      }));
      const d2 = r2;
      toast.dismiss('calc');

      if (!d2.success) throw new Error(d2.error);
      // ambulance_dispatched socket event will handle the rest
      fetchAmbulances();
    } catch (err) {
      toast.error('Error: ' + err.message, { id: 'loc' });
      setPhase(PHASE.IDLE);
    }
  };

  const handleReset = () => {
    setPhase(PHASE.IDLE);
    setPatient(null);
    setAllAmbScores([]); setBestAmb(null); setAmbRoute(null); setAmbProgress(0);
    setAllHospScores([]); setBestHosp(null); setHospRoute(null); setHospProgress(0);
    setLiveAmbPos(null);
    setArrivedHospName('');
    setPanel('amb');
    bestAmbRef.current = null;
    bestHospRef.current = null;
    fetchAmbulances();
  };

  // ─── Derived ─────────────────────────────────────────────────────────────────
  const currentPhaseIdx = phaseIndex(phase);
  const isActive = phase !== PHASE.IDLE;

  // ─── Ambulances to show on map ────────────────────────────────────────────────
  // During hospital phase, use live position for best ambulance
  const mapAmbulances = ambulances.map(a =>
    (bestAmb && a.id === bestAmb.id && liveAmbPos)
      ? { ...a, lat: liveAmbPos.lat, lng: liveAmbPos.lng }
      : a
  );
  const activeRoute = phase === PHASE.TO_HOSPITAL || phase === PHASE.ARRIVED_HOSPITAL ? hospRoute : ambRoute;
  const activeProgress = phase === PHASE.TO_HOSPITAL || phase === PHASE.ARRIVED_HOSPITAL ? hospProgress : ambProgress;
  const activeRouteDistance = routeDistanceKm(activeRoute);
  const trackingContext = {
    emergency_phase: phase,
    journey_stage: phase === PHASE.TO_HOSPITAL || phase === PHASE.ARRIVED_HOSPITAL ? 'patient_to_hospital' : 'ambulance_to_patient',
    ambulance: bestAmb ? { name: bestAmb.name, driver: bestAmb.driver, status: phase, location: liveAmbPos || null } : null,
    patient_location: patient || null,
    selected_hospital: bestHosp ? { name: bestHosp.name, address: bestHosp.address || null, location: { lat: bestHosp.lat, lng: bestHosp.lng } } : null,
    progress_percent: isActive ? activeProgress : null,
    road_route_distance_km: activeRouteDistance ? Number(activeRouteDistance.toFixed(2)) : null,
    road_distance_remaining_km: activeRouteDistance && isActive ? Number((activeRouteDistance * (1 - activeProgress / 100)).toFixed(2)) : null,
    eta_minutes: bestAmb && phase === PHASE.TO_PATIENT ? Math.ceil((bestAmb.trafficTime || bestAmb.duration) * (1 - ambProgress / 100)) : bestHosp && (phase === PHASE.TO_HOSPITAL || phase === PHASE.ARRIVED_HOSPITAL) ? Math.ceil((bestHosp.trafficTime || bestHosp.duration) * (1 - hospProgress / 100)) : null,
    patient_picked_up: [PHASE.FINDING_HOSPITAL, PHASE.TO_HOSPITAL, PHASE.ARRIVED_HOSPITAL].includes(phase),
    hospital_reached: phase === PHASE.ARRIVED_HOSPITAL,
  };

  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, minHeight: '100%', overflow: 'visible' }}>
      {/* ══════════════════ LEFT PANEL ══════════════════ */}
      <div className="sidebar" style={{ width: 400, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>

        {/* Emergency Button Card */}
        <div className="glass-card" style={{ padding: 24, textAlign: 'center', flexShrink: 0 }}>
          {phase === PHASE.IDLE && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20, textAlign: 'left' }}>
              <input
                placeholder="Your name (optional)"
                value={patientName}
                onChange={e => setPatientName(e.target.value)}
                style={inputStyle}
              />
              <input
                placeholder="Phone number (optional)"
                value={patientPhone}
                onChange={e => setPatientPhone(e.target.value)}
                style={inputStyle}
              />
            </div>
          )}

          {/* Big emergency button */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
            <button
              className="btn-emergency"
              onClick={handleEmergency}
              disabled={phase !== PHASE.IDLE}
              style={{ opacity: phase !== PHASE.IDLE ? 0.6 : 1, cursor: phase !== PHASE.IDLE ? 'not-allowed' : 'pointer' }}
            >
              {phase === PHASE.IDLE && <><span style={{ fontSize: '1.6rem' }}>🆘</span><br />EMERGENCY</>}
              {phase === PHASE.REQUESTING && <><span style={{ fontSize: '1.6rem' }}>📡</span><br />Locating...</>}
              {phase === PHASE.CALCULATING && <><span style={{ fontSize: '1.6rem' }}>🧠</span><br />Scoring...</>}
              {phase === PHASE.TO_PATIENT && <><span style={{ fontSize: '1.6rem' }}>🚑</span><br />En Route</>}
              {phase === PHASE.ARRIVED_PATIENT && <><span style={{ fontSize: '1.6rem' }}>🩺</span><br />Picking Up</>}
              {phase === PHASE.FINDING_HOSPITAL && <><span style={{ fontSize: '1.6rem' }}>🏥</span><br />Finding...</>}
              {phase === PHASE.TO_HOSPITAL && <><span style={{ fontSize: '1.6rem' }}>🚀</span><br />To Hospital</>}
              {phase === PHASE.ARRIVED_HOSPITAL && <><span style={{ fontSize: '1.6rem' }}>✅</span><br />Arrived!</>}
            </button>
          </div>

          {/* Phase Stepper */}
          {isActive && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {PHASE_STEPS.map(({ id, icon, label }) => {
                const idx = phaseIndex(id);
                const isDone = currentPhaseIdx > idx;
                const isCurrent = currentPhaseIdx === idx;
                return (
                  <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem' }}>
                    <span style={{
                      width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                      background: isDone ? '#22c55e' : isCurrent ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.07)',
                      border: isCurrent ? '2px solid #ef4444' : '2px solid transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: isDone ? '0.7rem' : '0.75rem',
                      color: isDone ? '#fff' : isCurrent ? '#ef4444' : 'var(--text-muted)',
                      transition: 'all 0.4s',
                    }}>
                      {isDone ? '✓' : icon}
                    </span>
                    <span style={{ color: isDone ? '#4ade80' : isCurrent ? '#f1f5f9' : 'var(--text-muted)', fontWeight: isCurrent ? 700 : 400 }}>
                      {label}
                    </span>
                    {isCurrent && (
                      <span style={{ marginLeft: 'auto', width: 8, height: 8, borderRadius: '50%', background: '#ef4444', animation: 'emergencyPulse 1.2s infinite', flexShrink: 0 }}></span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Reset */}
          {phase === PHASE.ARRIVED_HOSPITAL && (
            <button onClick={handleReset} style={{ marginTop: 14, width: '100%', padding: '11px', borderRadius: 10, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.35)', color: '#4ade80', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 700 }}>
              🔄 New Emergency
            </button>
          )}
        </div>

        {/* Progress bars */}
        {(phase === PHASE.TO_PATIENT || phase === PHASE.ARRIVED_PATIENT) && (
          <ProgressCard
            label="Ambulance → Patient"
            icon="🚑"
            progress={ambProgress}
            color="#ef4444"
            detail={bestAmb ? `${bestAmb.name} · ETA ~${Math.ceil(bestAmb.trafficTime || bestAmb.duration)} min` : ''}
          />
        )}
        {(phase === PHASE.TO_HOSPITAL || phase === PHASE.ARRIVED_HOSPITAL) && (
          <ProgressCard
            label="Patient → Hospital"
            icon="🏥"
            progress={hospProgress}
            color="#8b5cf6"
            detail={phase === PHASE.ARRIVED_HOSPITAL ? 'Hospital Reached' : `Journey Progress: ${hospProgress}%${bestHosp ? ` · ${bestHosp.name}` : ''}`}
            showEndpoints
          />
        )}

        {/* Score cards in left sidebar */}
      </div>

      {/* ══════════════════ RIGHT: MAP + INFO ══════════════════ */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, overflow: 'visible' }}>
        {/* Top: Map (2/3 height) */}
        <div className="glass-card" style={{ height: 520, padding: 4 }}>
          <MapView
            ambulances={mapAmbulances}
            patient={patient}
            selectedAmb={bestAmb}
            destHospital={phase === PHASE.TO_HOSPITAL || phase === PHASE.ARRIVED_HOSPITAL ? bestHosp : null}
            ambRoute={ambRoute}
            hospRoute={hospRoute}
            hospitals={hospitals}
            phase={phase}
          />
        </div>

        {/* Bottom: Score Table */}
        <div style={{ overflow: 'visible' }}>
              {/* Score Panel Toggle */}
              {(allAmbScores.length > 0 || allHospScores.length > 0) && (
                <div className="glass-card" style={{ padding: '10px 14px', display: 'flex', gap: 6, marginBottom: 14 }}>
                  {allAmbScores.length > 0 && (
                    <button className={`tab-btn ${panel === 'amb' ? 'active' : ''}`} onClick={() => setPanel('amb')} style={{ flex: 1, textAlign: 'center' }}>
                      🚑 Ambulance Scores
                    </button>
                  )}
                  {allHospScores.length > 0 && (
                    <button className={`tab-btn ${panel === 'hosp' ? 'active' : ''}`} onClick={() => setPanel('hosp')} style={{ flex: 1, textAlign: 'center' }}>
                      🏥 Hospital Scores
                    </button>
                  )}
                </div>
              )}

              {/* Ambulance score table */}
              {allAmbScores.length > 0 && panel === 'amb' && (
                <div className="glass-card" style={{ flexShrink: 0, padding: 20 }}>
                  <div style={{ marginBottom: 10 }}>
                    <h3 style={{ fontSize: '0.88rem', fontWeight: 700 }}>📊 Ambulance Dispatch Score Comparison</h3>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 3 }}>
                      Formula: <code style={{ color: '#38bdf8' }}>score = (0.5 × distance) + (0.4 × traffic_time) + (0.1 × availability)</code>
                    </p>
                  </div>
                  <CalcTable scores={allAmbScores} bestId={bestAmb?.id} />
                </div>
              )}

              {/* Hospital score table */}
              {allHospScores.length > 0 && panel === 'hosp' && (
                <div className="glass-card" style={{ flexShrink: 0, padding: 20 }}>
                  <div style={{ marginBottom: 10 }}>
                    <h3 style={{ fontSize: '0.88rem', fontWeight: 700 }}>🏥 Hospital Selection Score Comparison</h3>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 3 }}>
                      Formula: <code style={{ color: '#38bdf8' }}>score = (0.5 × distance) + (0.4 × traffic_time)</code> — lowest = selected
                    </p>
                  </div>
                  <CalcTable scores={allHospScores} bestId={bestHosp?.id} />
                </div>
              )}
        </div>
      </div>

      {/* Floating Collapsible Chat Bot */}
      <CollapsibleChatBot trackingContext={trackingContext} />
    </div>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

const inputStyle = {
  width: '100%', padding: '10px 14px', borderRadius: 10,
  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
  color: '#f1f5f9', fontSize: '0.88rem', outline: 'none'
};

function ProgressCard({ label, icon, progress, color, detail, showEndpoints = false }) {
  return (
    <div className="glass-card" style={{ padding: '14px 18px', flexShrink: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{icon} {label}</span>
        <span style={{ fontWeight: 800, color, fontSize: '1rem' }}>{progress}%</span>
      </div>
      <div style={{ height: 8, borderRadius: 6, background: 'rgba(255,255,255,0.07)', overflow: 'hidden', marginBottom: 6 }}>
        <div style={{ height: '100%', width: `${progress}%`, background: `linear-gradient(90deg, ${color}aa, ${color})`, borderRadius: 6, transition: 'width 1.8s ease' }} />
      </div>
      {showEndpoints && <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 6 }}><span>0%</span><span>100%</span></div>}
      {detail && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{detail}</div>}
    </div>
  );
}

function HospitalCard({ hosp, isBest, rank, maxScore }) {
  const pct = Math.min(100, (hosp.score / (maxScore || 1)) * 100);
  const barColor = pct < 40 ? '#22c55e' : pct < 70 ? '#f59e0b' : '#ef4444';

  return (
    <div className={`amb-card ${isBest ? 'best' : ''} animate-fadeinup`} style={{ animationDelay: `${rank * 0.08}s` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '1.1rem' }}>🏥</span>
            <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>{hosp.name}</span>
            {isBest && <span className="badge badge-best">✓ Selected</span>}
          </div>
          {hosp.address && <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 2 }}>📍 {hosp.address}</div>}
        </div>
        <span style={{ fontWeight: 800, fontSize: '1rem', color: isBest ? '#4ade80' : '#94a3b8' }}>#{rank + 1}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
        <HMetric icon="📍" label="Distance" value={`${hosp.distance} km`} color="#38bdf8" />
        <HMetric icon="⏱️" label="ETA" value={`${hosp.duration} min`} color="#a78bfa" />
        <HMetric icon="🚦" label="Traffic" value={`${hosp.trafficFactor}×`} color="#f59e0b" />
        <HMetric icon="⚡" label="Score" value={hosp.score?.toFixed(2)} color={isBest ? '#22c55e' : '#94a3b8'} bold />
      </div>

      <div className="score-bar-bg">
        <div className="score-bar-fill" style={{ width: `${pct}%`, background: barColor }} />
      </div>

      <div style={{ marginTop: 8, padding: '5px 10px', borderRadius: 8, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
        score = (0.5 × {hosp.distance}) + (0.4 × {hosp.trafficTime?.toFixed(1)}) = <strong style={{ color: isBest ? '#4ade80' : 'var(--text-primary)' }}>{hosp.score?.toFixed(2)}</strong>
      </div>
    </div>
  );
}

function HMetric({ icon, label, value, color, bold }) {
  return (
    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 8, padding: '7px 10px' }}>
      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 2 }}>{icon} {label}</div>
      <div style={{ fontSize: bold ? '1rem' : '0.88rem', fontWeight: bold ? 800 : 600, color }}>{value}</div>
    </div>
  );
}
