import React, { useState } from 'react';

const DRIVER_STATS = {
  '1': { name: 'Ravi Kumar', vehicle: 'MH-01-AM-1001', trips: 47, avgTime: 8.2, distance: 312.5, rating: 4.8, badge: 'Gold', points: 2340 },
  '2': { name: 'Priya Singh', vehicle: 'MH-01-AM-1002', trips: 52, avgTime: 7.5, distance: 340.2, rating: 4.9, badge: 'Platinum', points: 2890 },
  '3': { name: 'Arjun Mehta', vehicle: 'MH-01-AM-1003', trips: 38, avgTime: 9.1, distance: 245.8, rating: 4.6, badge: 'Silver', points: 1780 },
  '4': { name: 'Sneha Rao', vehicle: 'MH-01-AM-1004', trips: 61, avgTime: 6.8, distance: 420.3, rating: 4.9, badge: 'Platinum', points: 3120 },
  '5': { name: 'Karan Patel', vehicle: 'MH-01-AM-1005', trips: 29, avgTime: 10.2, distance: 189.4, rating: 4.4, badge: 'Bronze', points: 1240 },
};

const BADGE_COLORS = {
  Bronze: { bg: 'rgba(205, 127, 50, 0.15)', border: 'rgba(205, 127, 50, 0.4)', color: '#cd7f32', glow: 'rgba(205, 127, 50, 0.4)' },
  Silver: { bg: 'rgba(192, 192, 192, 0.15)', border: 'rgba(192, 192, 192, 0.4)', color: '#c0c0c0', glow: 'rgba(192, 192, 192, 0.4)' },
  Gold: { bg: 'rgba(255, 215, 0, 0.15)', border: 'rgba(255, 215, 0, 0.4)', color: '#ffd700', glow: 'rgba(255, 215, 0, 0.5)' },
  Platinum: { bg: 'rgba(229, 228, 226, 0.15)', border: 'rgba(229, 228, 226, 0.4)', color: '#e5e4e2', glow: 'rgba(229, 228, 226, 0.5)' },
};

export default function RewardsView() {
  const [selectedDriver, setSelectedDriver] = useState(null);

  const drivers = Object.entries(DRIVER_STATS)
    .map(([id, stats]) => ({ id, ...stats }))
    .sort((a, b) => b.points - a.points);

  const selected = selectedDriver ? drivers.find(d => d.id === selectedDriver) : drivers[0];

  const getRankEmoji = (rank) => {
    if (rank === 0) return '🥇';
    if (rank === 1) return '🥈';
    if (rank === 2) return '🥉';
    return `#${rank + 1}`;
  };

  const getPerformanceLevel = (points) => {
    if (points >= 3000) return { label: 'Elite', color: '#e5e4e2', percent: 100 };
    if (points >= 2500) return { label: 'Master', color: '#ffd700', percent: 85 };
    if (points >= 2000) return { label: 'Expert', color: '#c0c0c0', percent: 70 };
    if (points >= 1500) return { label: 'Advanced', color: '#cd7f32', percent: 55 };
    if (points >= 1000) return { label: 'Intermediate', color: '#38bdf8', percent: 40 };
    return { label: 'Rookie', color: '#94a3b8', percent: 25 };
  };

  return (
    <div style={{ display: 'flex', gap: 20, height: '100%', overflow: 'hidden' }}>
      {/* Left: Leaderboard */}
      <div className="sidebar glass-card" style={{ width: 360, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12, padding: 20 }}>
        <div style={{ marginBottom: 8 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 4, background: 'linear-gradient(135deg, #ffd700, #ff8c00)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            🏆 Driver Leaderboard
          </h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Ranked by total performance points</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {drivers.map((driver, idx) => {
            const perf = getPerformanceLevel(driver.points);
            const isSelected = selectedDriver === driver.id || (!selectedDriver && idx === 0);
            return (
              <div
                key={driver.id}
                onClick={() => setSelectedDriver(driver.id)}
                style={{
                  padding: '14px 16px',
                  borderRadius: 12,
                  border: '1px solid ' + (isSelected ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.06)'),
                  background: isSelected ? 'rgba(239,68,68,0.08)' : 'rgba(255,255,255,0.03)',
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  transform: isSelected ? 'translateZ(4px) translateX(4px)' : 'translateZ(0)',
                  boxShadow: isSelected ? '0 4px 20px rgba(239,68,68,0.2)' : 'none',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {isSelected && (
                  <div style={{
                    position: 'absolute', left: 0, top: 0, bottom: 0, width: 3,
                    background: 'linear-gradient(180deg, #ef4444, #b91c1c)',
                    borderRadius: '3px 0 0 3px',
                  }} />
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1rem',
                    background: idx < 3 ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)',
                    transform: 'translateZ(2px)',
                  }}>
                    {getRankEmoji(idx)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                      {driver.name}
                      <span style={{
                        padding: '2px 8px', borderRadius: 6, fontSize: '0.65rem', fontWeight: 700,
                        background: BADGE_COLORS[driver.badge]?.bg, color: BADGE_COLORS[driver.badge]?.color,
                        border: '1px solid ' + BADGE_COLORS[driver.badge]?.border,
                        boxShadow: '0 0 8px ' + BADGE_COLORS[driver.badge]?.glow,
                        textTransform: 'uppercase', letterSpacing: '0.5px',
                      }}>
                        {driver.badge}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {driver.vehicle} · ⭐ {driver.rating}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', transform: 'translateZ(2px)' }}>
                    <div style={{ fontWeight: 800, fontSize: '1.1rem', color: perf.color }}>{driver.points}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>pts</div>
                  </div>
                </div>
                <div style={{ marginTop: 10, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 2, background: `linear-gradient(90deg, ${perf.color}88, ${perf.color})`,
                    width: perf.percent + '%',
                    transition: 'width 1s ease',
                    boxShadow: `0 0 8px ${perf.color}44`,
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Driver Detail Card */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden' }}>
        {selected && (
          <>
            {/* Hero Card */}
            <div className="glass-card animate-fadeinup" style={{
              padding: 28, flexShrink: 0,
              background: 'linear-gradient(135deg, rgba(239,68,68,0.08), rgba(139,92,246,0.06))',
              border: '1px solid rgba(239,68,68,0.2)',
              transformStyle: 'preserve-3d',
              transform: 'translateZ(0)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 20 }}>
                <div style={{
                  width: 72, height: 72, borderRadius: 20,
                  background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '2rem', fontWeight: 800, color: '#fff',
                  boxShadow: '0 0 32px rgba(239,68,68,0.5), 0 8px 16px rgba(0,0,0,0.3)',
                  transform: 'translateZ(8px)',
                }}>
                  🚑
                </div>
                <div style={{ flex: 1, transform: 'translateZ(4px)' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 4 }}>{selected.name}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{selected.vehicle} · Driver ID: {selected.id}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <span style={{
                      padding: '4px 12px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 700,
                      background: BADGE_COLORS[selected.badge]?.bg, color: BADGE_COLORS[selected.badge]?.color,
                      border: '1px solid ' + BADGE_COLORS[selected.badge]?.border,
                      boxShadow: '0 0 12px ' + BADGE_COLORS[selected.badge]?.glow,
                      textTransform: 'uppercase', letterSpacing: '0.5px',
                    }}>
                      {selected.badge} Driver
                    </span>
                    <span style={{
                      padding: '4px 12px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 600,
                      background: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}>
                      ⭐ {selected.rating} / 5.0
                    </span>
                  </div>
                </div>
                <div style={{ textAlign: 'center', transform: 'translateZ(6px)' }}>
                  <div style={{
                    fontSize: '2.5rem', fontWeight: 900,
                    background: 'linear-gradient(135deg, #ffd700, #ff8c00)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    textShadow: '0 0 30px rgba(255,215,0,0.3)',
                  }}>{selected.points}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>POINTS</div>
                </div>
              </div>

              {/* Performance Bar */}
              <div style={{ height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 4,
                  background: 'linear-gradient(90deg, #ef4444, #f59e0b, #22c55e)',
                  width: getPerformanceLevel(selected.points).percent + '%',
                  transition: 'width 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  boxShadow: '0 0 12px rgba(239,68,68,0.3)',
                }} />
              </div>
            </div>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, flexShrink: 0 }}>
              <StatCard3D icon="📋" label="Total Trips" value={selected.trips} color="#38bdf8" delay={0} />
              <StatCard3D icon="⏱️" label="Avg ETA" value={selected.avgTime + ' min'} color="#a78bfa" delay={0.1} />
              <StatCard3D icon="📏" label="Distance" value={selected.distance + ' km'} color="#22c55e" delay={0.2} />
              <StatCard3D icon="⭐" label="Rating" value={selected.rating + '/5'} color="#fbbf24" delay={0.3} />
            </div>

            {/* Rewards Breakdown */}
            <div className="glass-card" style={{ flex: 1, padding: 24, overflow: 'auto', transformStyle: 'preserve-3d' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16, color: '#fbbf24', transform: 'translateZ(2px)' }}>
                🎁 Rewards Breakdown
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
                <RewardCard title="Base Points" desc="+10 pts per completed trip" points={selected.trips * 10} icon="🎯" color="#38bdf8" />
                <RewardCard title="Speed Bonus" desc="Under 8 min avg response" points={selected.avgTime < 8 ? 500 : 200} icon="⚡" color="#22c55e" />
                <RewardCard title="Distance Bonus" desc="+1 pt per km driven" points={Math.floor(selected.distance)} icon="📏" color="#a78bfa" />
                <RewardCard title="Rating Bonus" desc="4.5+ star average" points={Math.floor(selected.rating * 100)} icon="⭐" color="#fbbf24" />
                <RewardCard title="Badge Multiplier" desc={selected.badge + ' tier x' + (selected.badge === 'Platinum' ? 2 : selected.badge === 'Gold' ? 1.5 : selected.badge === 'Silver' ? 1.2 : 1)} points={Math.floor(selected.points * (selected.badge === 'Platinum' ? 0.2 : selected.badge === 'Gold' ? 0.15 : selected.badge === 'Silver' ? 0.1 : 0.05))} icon="🏅" color="#ef4444" />
                <RewardCard title="Consistency" desc="Active 30+ days streak" points={selected.trips > 40 ? 300 : 100} icon="🔥" color="#f59e0b" />
              </div>

              {/* Total */}
              <div style={{
                marginTop: 20, padding: 16, borderRadius: 12,
                background: 'linear-gradient(135deg, rgba(255,215,0,0.08), rgba(255,140,0,0.06))',
                border: '1px solid rgba(255,215,0,0.2)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                transform: 'translateZ(2px)',
              }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)' }}>Total Rewards Points</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 900, background: 'linear-gradient(135deg, #ffd700, #ff8c00)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  {selected.points.toLocaleString()} pts
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function StatCard3D({ icon, label, value, color, delay }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        padding: 18, borderRadius: 14,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.07)',
        display: 'flex', flexDirection: 'column', gap: 8,
        transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        transform: hovered ? 'translateY(-4px) translateZ(8px)' : 'translateZ(0)',
        boxShadow: hovered ? '0 8px 24px rgba(0,0,0,0.3)' : 'none',
        transformStyle: 'preserve-3d',
        cursor: 'default',
        animation: `fadeInUp 0.5s ease ${delay}s forwards`,
        opacity: 0,
      }}
    >
      <div style={{ fontSize: '1.5rem', transform: 'translateZ(4px)', display: 'inline-block' }}>{icon}</div>
      <div style={{ fontSize: '1.4rem', fontWeight: 800, color, lineHeight: 1, transform: 'translateZ(2px)' }}>{value}</div>
      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500, transform: 'translateZ(1px)' }}>{label}</div>
    </div>
  );
}

function RewardCard({ title, desc, points, icon, color }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        padding: 16, borderRadius: 12,
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.06)',
        transition: 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        transform: hovered ? 'translateY(-3px) translateZ(6px)' : 'translateZ(0)',
        boxShadow: hovered ? '0 6px 20px rgba(0,0,0,0.3), 0 0 12px ' + color + '22' : 'none',
        transformStyle: 'preserve-3d',
        cursor: 'default',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <span style={{ fontSize: '1.3rem', transform: 'translateZ(3px)', display: 'inline-block' }}>{icon}</span>
        <div style={{ fontWeight: 700, fontSize: '0.88rem', transform: 'translateZ(2px)' }}>{title}</div>
      </div>
      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 10 }}>{desc}</div>
      <div style={{ fontSize: '1.1rem', fontWeight: 800, color, transform: 'translateZ(2px)' }}>+{points} pts</div>
    </div>
  );
}
