import React from 'react';

export default function CalcTable({ scores, bestId }) {
  if (!scores || scores.length === 0) return null;
  const maxScore = Math.max(...scores.map(s => s.score));

  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="calc-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: 'rgba(255,255,255,0.03)' }}>
            <th style={{ textAlign: 'left' }}>Rank</th>
            <th style={{ textAlign: 'left' }}>Ambulance</th>
            <th>Distance (km)</th>
            <th>ETA (min)</th>
            <th>Traffic ×</th>
            <th>Traffic Time</th>
            <th>Score</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {scores.map((s, i) => (
            <tr key={s.id} className={s.id === bestId ? 'best-row' : ''}>
              <td>
                <span style={{
                  fontWeight: 700, fontSize: '1rem',
                  color: i === 0 ? '#4ade80' : i === 1 ? '#fbbf24' : '#94a3b8'
                }}>#{i + 1}</span>
              </td>
              <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  🚑 <span style={{ fontWeight: 600 }}>{s.name}</span>
                  {s.id === bestId && (
                    <span className="badge badge-best" style={{ fontSize: '0.65rem' }}>BEST</span>
                  )}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{s.driver}</div>
              </td>
              <td style={{ textAlign: 'center', color: '#38bdf8', fontWeight: 600 }}>{s.distance}</td>
              <td style={{ textAlign: 'center', color: '#a78bfa', fontWeight: 600 }}>{s.duration}</td>
              <td style={{ textAlign: 'center', color: '#f59e0b', fontWeight: 600 }}>{s.trafficFactor}×</td>
              <td style={{ textAlign: 'center', color: '#fb923c' }}>{s.trafficTime?.toFixed(1)} min</td>
              <td style={{ textAlign: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <span style={{
                    fontWeight: 800, fontSize: '1rem',
                    color: s.id === bestId ? '#4ade80' : 'var(--text-primary)'
                  }}>{s.score?.toFixed(2)}</span>
                  {/* Mini bar */}
                  <div style={{ width: 60, height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 2 }}>
                    <div style={{
                      width: `${(s.score / maxScore) * 100}%`,
                      height: '100%', borderRadius: 2,
                      background: s.id === bestId ? '#22c55e' : '#94a3b8',
                      transition: 'width 1s ease'
                    }} />
                  </div>
                </div>
              </td>
              <td style={{ textAlign: 'center' }}>
                <span className={`badge ${s.status === 'available' ? 'badge-available' : s.status === 'dispatched' ? 'badge-dispatched' : 'badge-busy'}`}>
                  {s.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
