import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// ─── Custom markers ────────────────────────────────────────────────────────────
function makeIcon(html, size = 36) {
  return L.divIcon({
    className: '',
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

const patientIcon = makeIcon(
  `<div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#ef4444,#b91c1c);border:3px solid #fff;display:flex;align-items:center;justify-content:center;box-shadow:0 0 24px rgba(239,68,68,0.8);font-size:16px;animation:none;">🆘</div>`,
  36
);

function ambIcon(color = '#22c55e', isSelected = false) {
  const sz = isSelected ? 44 : 36;
  return makeIcon(
    `<div style="width:${sz}px;height:${sz}px;border-radius:50%;background:linear-gradient(135deg,${color},${color}aa);border:${isSelected ? '3px' : '2px'} solid ${isSelected ? '#fff' : 'rgba(255,255,255,0.4)'};display:flex;align-items:center;justify-content:center;box-shadow:0 0 ${isSelected ? 28 : 12}px ${color}88;font-size:${isSelected ? 22 : 16}px;">${isSelected ? '🚑' : '🚑'}</div>`,
    sz
  );
}

function hospIcon(isBest = false) {
  const sz = isBest ? 44 : 36;
  return makeIcon(
    `<div style="width:${sz}px;height:${sz}px;border-radius:10px;background:linear-gradient(135deg,${isBest ? '#22c55e' : '#38bdf8'},${isBest ? '#16a34a' : '#0284c7'});border:${isBest ? '3px' : '2px'} solid #fff;display:flex;align-items:center;justify-content:center;box-shadow:0 0 ${isBest ? 28 : 12}px ${isBest ? 'rgba(34,197,94,0.7)' : 'rgba(56,189,248,0.5)'};font-size:${isBest ? 22 : 16}px;">🏥</div>`,
    sz
  );
}

// ─── Map auto-center ───────────────────────────────────────────────────────────
function MapController({ bounds, center }) {
  const map = useMap();
  const boundsKey = JSON.stringify(bounds);
  const centerKey = JSON.stringify(center);
  useEffect(() => {
    if (bounds && bounds.length >= 2) {
      try { map.fitBounds(bounds, { padding: [60, 60], duration: 1.5 }); } catch { /* ignore */ }
    } else if (center) {
      map.flyTo(center, 14, { duration: 1.5 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, boundsKey, centerKey]);
  return null;
}

function decodeGeometry(geometry) {
  if (!geometry) return [];
  if (geometry.type === 'LineString') {
    return geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  }
  return [];
}

// ─── Main map ─────────────────────────────────────────────────────────────────
export default function MapView({ ambulances, patient, selectedAmb, destHospital, ambRoute, hospRoute, hospitals, phase, route }) {
  const defaultCenter = patient ? [patient.lat, patient.lng] : [13.0827, 80.2707];
  const routeCoords = decodeGeometry(route);
  const ambRouteCoords = decodeGeometry(ambRoute);
  const hospRouteCoords = decodeGeometry(hospRoute);

  const getAmbColor = (amb) => {
    if (selectedAmb && amb.id === selectedAmb.id) return '#ef4444';
    if (amb.status === 'available') return '#38bdf8';
    if (amb.status === 'dispatched') return '#f59e0b';
    return '#64748b';
  };

  // Build bounds to auto-fit map
  let bounds = null;
  if (patient && selectedAmb) {
    bounds = [
      [patient.lat, patient.lng],
      [selectedAmb.lat, selectedAmb.lng],
    ];
    if (destHospital) bounds.push([destHospital.lat, destHospital.lng]);
  }

  return (
    <MapContainer
      center={defaultCenter}
      zoom={13}
      style={{ width: '100%', height: '100%', borderRadius: '16px' }}
      zoomControl={true}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; OpenStreetMap contributors'
      />

      <MapController bounds={bounds} center={patient ? [patient.lat, patient.lng] : null} />

      {/* Patient marker */}
      {patient && (
        <Marker position={[patient.lat, patient.lng]} icon={patientIcon}>
          <Popup>
            <div style={{ color: '#111', fontWeight: 700 }}>🆘 Patient Location<br />
              <small style={{ fontWeight: 400 }}>{patient.lat.toFixed(4)}, {patient.lng.toFixed(4)}</small>
            </div>
          </Popup>
        </Marker>
      )}

      {/* All ambulance markers */}
      {ambulances.map(amb => (
        <Marker
          key={amb.id}
          position={[amb.lat, amb.lng]}
          icon={ambIcon(getAmbColor(amb), selectedAmb?.id === amb.id)}
        >
          <Popup>
            <div style={{ color: '#111', minWidth: 160 }}>
              <strong>🚑 {amb.name}</strong><br />
              <small>Driver: {amb.driver}</small><br />
              <small>Status: <b style={{ color: amb.status === 'available' ? '#16a34a' : '#dc2626' }}>{amb.status}</b></small>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* All hospital markers */}
      {hospitals && hospitals.map(h => (
        <Marker
          key={h.id}
          position={[h.lat, h.lng]}
          icon={hospIcon(destHospital?.id === h.id)}
        >
          <Popup>
            <div style={{ color: '#111' }}>
              <strong>🏥 {h.name}</strong>
              {h.address && <><br /><small>{h.address}</small></>}
              {destHospital?.id === h.id && <><br /><strong style={{ color: '#16a34a' }}>✅ SELECTED</strong></>}
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Route line (from routing service) - fallback when ambRoute/hospRoute not provided */}
      {routeCoords.length > 1 && !ambRouteCoords.length && !hospRouteCoords.length && (
        <Polyline
          positions={routeCoords}
          pathOptions={{
            color: phase === 'to_hospital' || phase === 'arrived_hospital' ? '#22c55e' : '#38bdf8',
            weight: 5,
            opacity: 0.9,
            dashArray: '12 6'
          }}
        />
      )}

      {/* Ambulance → Patient route */}
      {ambRouteCoords.length > 1 && (
        <Polyline
          positions={ambRouteCoords}
          pathOptions={{
            color: '#ef4444',
            weight: 5,
            opacity: 0.9,
            dashArray: '12 6'
          }}
        />
      )}

      {/* Patient → Hospital route */}
      {hospRouteCoords.length > 1 && (
        <Polyline
          positions={hospRouteCoords}
          pathOptions={{
            color: '#8b5cf6',
            weight: 6,
            opacity: 0.9,
            dashArray: '10 5'
          }}
        />
      )}

      {/* Direct line: Ambulance to Patient (fallback when no route geometry) */}
      {patient && selectedAmb && ambRouteCoords.length <= 1 && (
        <Polyline
          positions={[[selectedAmb.lat, selectedAmb.lng], [patient.lat, patient.lng]]}
          pathOptions={{
            color: '#ef4444',
            weight: 3,
            opacity: 0.6,
            dashArray: '8 4',
          }}
        />
      )}

    </MapContainer>
  );
}
