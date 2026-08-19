import React, { useState } from 'react';

export default function EmergencySummary() {
  const [expanded, setExpanded] = useState(false);

  const sections = [
    {
      title: '🚨 When to Call Ambulance',
      items: [
        'Chest pain or pressure',
        'Difficulty breathing',
        'Loss of consciousness',
        'Severe bleeding',
        'Signs of stroke (slurred speech, facial drooping)',
        'Severe allergic reaction',
        'Choking',
        'Severe injuries from accidents',
        'Poisoning or overdose',
        'Sudden severe headache',
      ]
    },
    {
      title: '🩺 While Waiting for Ambulance',
      items: [
        'Stay calm and keep patient comfortable',
        'Keep patient warm with blankets',
        'Do not move patient unless in immediate danger',
        'Loosen tight clothing',
        'Monitor breathing and consciousness',
        'Note any medications patient is taking',
        'Keep emergency contact numbers handy',
        'Clear the path for ambulance entry',
        'Be ready to provide location to dispatcher',
        'Follow dispatcher\'s instructions',
      ]
    },
    {
      title: '💊 First Aid Basics',
      items: [
        'CPR: Push hard and fast on chest',
        'Recovery position: Place on side for breathing',
        'Bleeding: Apply pressure with clean cloth',
        'Choking: Perform Heimlich maneuver',
        'Burns: Cool with cold water (not ice)',
        'Fractures: Immobilize affected area',
        'Shock: Lay patient down, elevate legs',
        'Never give food/water to unconscious patient',
        'Do not remove impaled objects',
        'Keep patient\'s medical records available',
      ]
    },
    {
      title: '📞 Important Information to Provide',
      items: [
        'Exact location/address',
        'Patient\'s age and medical conditions',
        'Current medications',
        'Allergies (especially drug allergies)',
        'Last meal/fluid intake',
        'Mechanism of injury',
        'Time symptoms started',
        'Any recent medical procedures',
        'Insurance/ID information',
        'Emergency contact person',
      ]
    },
    {
      title: '🏥 At the Hospital',
      items: [
        'Inform hospital of medical history',
        'Keep insurance card ready',
        'Ask about visiting hours',
        'Request contact information for updates',
        'Ask about next steps in treatment',
        'Keep personal belongings safe',
        'Ask questions about care',
        'Designate someone for updates',
        'Obtain discharge instructions clearly',
        'Schedule follow-up appointments',
      ]
    },
  ];

  return (
    <div style={{
      background: 'rgba(15, 23, 42, 0.7)',
      borderRadius: 12,
      border: '1px solid rgba(239, 68, 68, 0.2)',
      overflow: 'hidden',
      backdropFilter: 'blur(10px)',
    }}>
      {/* Header - Clickable */}
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          width: '100%',
          padding: '16px',
          background: 'none',
          border: 'none',
          borderBottom: expanded ? '1px solid rgba(239, 68, 68, 0.1)' : 'none',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          color: '#f1f5f9',
          transition: 'all 0.2s',
        }}
        onMouseOver={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)'}
        onMouseOut={e => e.currentTarget.style.background = 'none'}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: '1.2rem' }}>📋</span>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#fca5a5' }}>
              Emergency Information Hub
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
              Essential guidance and procedures
            </div>
          </div>
        </div>
        <div style={{
          fontSize: '1.2rem',
          transition: 'transform 0.3s',
          transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
        }}>
          ▼
        </div>
      </button>

      {/* Expandable Content */}
      {expanded && (
        <div style={{
          maxHeight: '600px',
          overflowY: 'auto',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}>
          {sections.map((section, idx) => (
            <div key={idx} style={{
              borderLeft: '3px solid rgba(239, 68, 68, 0.3)',
              paddingLeft: '12px',
            }}>
              <div style={{
                fontWeight: 700,
                color: '#fca5a5',
                marginBottom: 8,
                fontSize: '0.9rem',
              }}>
                {section.title}
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 8,
              }}>
                {section.items.map((item, itemIdx) => (
                  <div
                    key={itemIdx}
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      gap: 6,
                      padding: '6px 8px',
                      borderRadius: 6,
                      background: 'rgba(239, 68, 68, 0.05)',
                      border: '1px solid rgba(239, 68, 68, 0.1)',
                    }}
                  >
                    <span style={{ minWidth: 'fit-content', color: '#fca5a5' }}>✓</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Quick Reference */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(239, 68, 68, 0.05))',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: 8,
            padding: '12px',
            marginTop: 8,
          }}>
            <div style={{
              fontWeight: 700,
              color: '#fca5a5',
              marginBottom: 8,
              fontSize: '0.9rem',
            }}>
              🚑 Emergency Numbers
            </div>
            <div style={{
              display: 'flex',
              gap: 12,
              flexWrap: 'wrap',
            }}>
              <div style={{ flex: '1 1 150px' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Ambulance</div>
                <div style={{ fontWeight: 700, color: '#fca5a5', fontSize: '0.95rem' }}>108 / 112</div>
              </div>
              <div style={{ flex: '1 1 150px' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Police</div>
                <div style={{ fontWeight: 700, color: '#fca5a5', fontSize: '0.95rem' }}>100</div>
              </div>
              <div style={{ flex: '1 1 150px' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Fire</div>
                <div style={{ fontWeight: 700, color: '#fca5a5', fontSize: '0.95rem' }}>101</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
