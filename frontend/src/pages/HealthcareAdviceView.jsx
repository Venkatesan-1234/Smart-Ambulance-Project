import React from 'react';

const healthcareContent = [
  {
    title: '🆘 Life-Threatening Emergencies',
    items: [
      'Unconsciousness or unresponsiveness',
      'Severe difficulty breathing or no breathing',
      'Chest pain or pressure',
      'Severe bleeding that won\'t stop',
      'Choking that prevents speech',
      'Poisoning or overdose',
      'Electric shock',
      'Severe allergic reaction'
    ]
  },
  {
    title: '🩺 Serious But Not Life-Threatening',
    items: [
      'Moderate to severe injury',
      'Signs of stroke (slurred speech, facial drooping, arm weakness)',
      'Persistent severe pain',
      'Significant burns',
      'Broken bones with misalignment',
      'Loss of consciousness for any duration',
      'Severe head/neck/spine injury',
      'Uncontrolled bleeding'
    ]
  },
  {
    title: '💊 Basic First Aid Tips',
    items: [
      'CPR: Push hard and fast on chest center (100-120/min) until help arrives',
      'Recovery Position: Place person on side to keep airways open',
      'Severe Bleeding: Apply firm pressure with clean cloth, elevate if possible',
      'Choking: Perform Heimlich - quick upward thrusts above navel',
      'Burns: Cool with water (not ice) for at least 10-20 minutes',
      'Fractures: Immobilize the area, don\'t move injured limb',
      'Shock: Lay person down, elevate legs 12 inches, keep warm',
      'Poisoning: Call immediately, don\'t wait for symptoms'
    ]
  },
  {
    title: '📞 Critical Info to Provide Dispatcher',
    items: [
      'Exact location/address and any landmarks',
      'Patient\'s age and general health conditions',
      'All current medications patient is taking',
      'Known allergies (especially drug allergies)',
      'Last meal or fluid intake',
      'How long ago symptoms started',
      'Any recent accidents or injuries',
      'Insurance/ID information if available'
    ]
  },
  {
    title: '🚑 While Waiting for Ambulance',
    items: [
      'Stay calm and reassure the patient',
      'Keep patient warm with blankets',
      'Do not move patient unless in immediate danger',
      'Loosen any tight clothing',
      'Monitor breathing and responsiveness constantly',
      'Prepare a list of current medications',
      'Clear the path for ambulance entry',
      'Have someone ready to meet ambulance at entrance'
    ]
  },
  {
    title: '🏥 At the Hospital',
    items: [
      'Inform hospital staff of all symptoms and onset time',
      'Provide insurance card and ID',
      'Ask about visiting hours and restrictions',
      'Request contact info for regular updates',
      'Ask questions about diagnosis and treatment plan',
      'Keep personal belongings secure',
      'Note all medications given during treatment',
      'Get clear discharge instructions before leaving'
    ]
  }
];

export default function HealthcareAdviceView() {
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
          <span style={{ fontSize: '1.2rem' }}>🏥</span>
          <div>
            <div style={{ fontWeight: 700, color: '#64c8ff', fontSize: '0.95rem' }}>Healthcare Advice</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Emergency guidance and first aid</div>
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
        {healthcareContent.map((section, idx) => (
          <div
            key={idx}
            style={{
              borderLeft: '3px solid rgba(100, 200, 255, 0.3)',
              paddingLeft: '12px',
            }}
          >
            <div style={{
              fontWeight: 700,
              color: '#64c8ff',
              marginBottom: 8,
              fontSize: '0.9rem',
            }}>
              {section.title}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {section.items.map((item, itemIdx) => (
                <div
                  key={itemIdx}
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                    display: 'flex',
                    gap: 6,
                    padding: '6px 8px',
                    borderRadius: 6,
                    background: 'rgba(100, 200, 255, 0.05)',
                    border: '1px solid rgba(100, 200, 255, 0.1)',
                  }}
                >
                  <span style={{ minWidth: 'fit-content', color: '#64c8ff', fontWeight: 600 }}>✓</span>
                  <span style={{ lineHeight: 1.3 }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Emergency Numbers */}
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
            🚑 Emergency Numbers (India)
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 8,
          }}>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Ambulance</div>
              <div style={{ fontWeight: 700, color: '#fca5a5', fontSize: '1rem' }}>108 / 112</div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Police</div>
              <div style={{ fontWeight: 700, color: '#fca5a5', fontSize: '1rem' }}>100</div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Fire</div>
              <div style={{ fontWeight: 700, color: '#fca5a5', fontSize: '1rem' }}>101</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
