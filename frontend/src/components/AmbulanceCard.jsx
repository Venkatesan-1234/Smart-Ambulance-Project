import React from 'react';

function ScoreBar({ score, maxScore }) {
  const pct = Math.min(100, (score / (maxScore || 1)) * 100);
  const color = pct < 40 ? '#22c55e' : pct < 70 ? '#f59e0b' : '#ef4444';
  return (
    <div className="score-bar-bg" style={{ marginTop: 6 }}>
      <div className="score-bar-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

export default function AmbulanceCard({ amb, isBest, rank, maxScore }) {
  return (
    <div className={`amb-card ${isBest ? 'best' : ''} animate-fadeinup`} style={{ animationDelay: `${rank * 0.08}s` }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '1.1rem' }}>🚑</span>
            <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>{amb.name}</span>
            {isBest && <span className="badge badge-best">✓ Best</span>}
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: 2 }}>
            👤 {amb.driver} &nbsp;|&nbsp; 🚘 {amb.vehicle}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span className={`badge ${amb.status === 'available' ? 'badge-available' : amb.status === 'dispatched' ? 'badge-dispatched' : 'badge-busy'}`}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }}></span>
            {amb.status}
          </span>
        </div>
      </div>

      {/* Metrics */}
      {amb.distance !== undefined && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
          <Metric icon="📍" label="Distance" value={`${amb.distance} km`} color="#38bdf8" />
          <Metric icon="⏱️" label="ETA" value={`${amb.duration} min`} color="#a78bfa" />
          <Metric icon="🚦" label="Traffic" value={`${amb.trafficFactor}x`} color="#f59e0b" />
          <Metric icon="⚡" label="Score" value={amb.score?.toFixed(2)} color={isBest ? '#22c55e' : '#94a3b8'} bold />
        </div>
      )}

      {/* Score bar */}
      {amb.score !== undefined && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 3 }}>
            <span>Dispatch Score (lower = better)</span>
            <span style={{ color: isBest ? '#4ade80' : 'var(--text-muted)', fontWeight: 600 }}>#{rank + 1}</span>
          </div>
          <ScoreBar score={amb.score} maxScore={maxScore} />
        </div>
      )}

      {/* Formula hint */}
      {amb.trafficFactor !== undefined && (
        <div style={{
          marginTop: 10, padding: '6px 10px', borderRadius: 8,
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
          fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace'
        }}>
          score = (0.5 × {amb.distance}) + (0.4 × {amb.trafficTime?.toFixed(1)}) + 0
          = <strong style={{ color: isBest ? '#4ade80' : 'var(--text-primary)' }}>{amb.score?.toFixed(2)}</strong>
        </div>
      )}
    </div>
  );
}

function Metric({ icon, label, value, color, bold }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: 8,
      padding: '7px 10px'
    }}>
      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 2 }}>{icon} {label}</div>
      <div style={{ fontSize: bold ? '1rem' : '0.88rem', fontWeight: bold ? 800 : 600, color }}>
        {value}
      </div>
    </div>
  );
}
