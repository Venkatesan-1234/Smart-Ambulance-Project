
let ambulances = [
  { id: '1', name: 'Ambulance Alpha', driver: 'Ravi Kumar', vehicle: 'MH-01-AM-1001', hospital: 'Apollo Hospital', lat: 13.0827, lng: 80.2707, status: 'available', created_at: new Date().toISOString() },
  { id: '2', name: 'Ambulance Beta', driver: 'Priya Singh', vehicle: 'MH-01-AM-1002', hospital: 'Fortis Hospital', lat: 13.0900, lng: 80.2500, status: 'available', created_at: new Date().toISOString() },
  { id: '3', name: 'Ambulance Gamma', driver: 'Arjun Mehta', vehicle: 'MH-01-AM-1003', hospital: 'MIOT Hospital', lat: 13.0650, lng: 80.2900, status: 'available', created_at: new Date().toISOString() },
  { id: '4', name: 'Ambulance Delta', driver: 'Sneha Rao', vehicle: 'MH-01-AM-1004', hospital: 'Kauvery Hospital', lat: 13.1000, lng: 80.2600, status: 'available', created_at: new Date().toISOString() },
  { id: '5', name: 'Ambulance Echo', driver: 'Karan Patel', vehicle: 'MH-01-AM-1005', hospital: 'Global Hospital', lat: 13.0700, lng: 80.2400, status: 'available', created_at: new Date().toISOString() },
];

const hospitals = [
  { id: '1', name: 'Apollo Hospital', address: 'Greams Road, Chennai', lat: 13.0637, lng: 80.2456, phone: '+91-44-28294429', created_at: new Date().toISOString() },
  { id: '2', name: 'Fortis Malar Hospital', address: 'Gandhi Nagar, Adyar', lat: 13.0012, lng: 80.2565, phone: '+91-44-42892222', created_at: new Date().toISOString() },
  { id: '3', name: 'MIOT International', address: 'Manapakkam, Chennai', lat: 13.0142, lng: 80.1831, phone: '+91-44-22490044', created_at: new Date().toISOString() },
  { id: '4', name: 'Kauvery Hospital', address: 'Radha Krishnan Salai', lat: 13.0515, lng: 80.2565, phone: '+91-44-40006000', created_at: new Date().toISOString() },
  { id: '5', name: 'Global Hospital', address: 'Perumbakkam, Chennai', lat: 12.9283, lng: 80.2143, phone: '+91-44-44777777', created_at: new Date().toISOString() },
];

let requests = [];
let requestIdCounter = 1;

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function getRoadRoute(fromLat, fromLng, toLat, toLng) {
  const url = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`;
  try {
    const response = await fetch(url);
    const data = await response.json();
    const route = data?.code === 'Ok' ? data.routes?.[0] : null;
    if (route?.geometry?.coordinates?.length > 1) {
      return {
        distance: route.distance / 1000,
        duration: route.duration / 60,
        geometry: route.geometry,
      };
    }
  } catch {
    // No route is drawn when road routing is unavailable; a straight line would
    // misrepresent the actual journey.
  }
  return null;
}

function pointAtRouteDistance(coordinates, distance) {
  let remaining = distance;
  for (let index = 1; index < coordinates.length; index += 1) {
    const [startLng, startLat] = coordinates[index - 1];
    const [endLng, endLat] = coordinates[index];
    const segment = haversine(startLat, startLng, endLat, endLng);
    if (remaining <= segment || index === coordinates.length - 1) {
      const ratio = segment ? Math.min(1, remaining / segment) : 1;
      return { lat: startLat + (endLat - startLat) * ratio, lng: startLng + (endLng - startLng) * ratio };
    }
    remaining -= segment;
  }
  const [lng, lat] = coordinates[coordinates.length - 1];
  return { lat, lng };
}

function routeDistance(coordinates) {
  return coordinates.slice(1).reduce((total, [lng, lat], index) => {
    const [previousLng, previousLat] = coordinates[index];
    return total + haversine(previousLat, previousLng, lat, lng);
  }, 0);
}

function calcScore(distance, duration) {
  const trafficFactor = parseFloat((1.0 + Math.random() * 1.0).toFixed(2));
  const trafficTime = parseFloat((duration * trafficFactor).toFixed(1));
  const score = parseFloat((0.5 * distance + 0.4 * trafficTime).toFixed(2));
  return { trafficFactor, trafficTime, score };
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const listeners = {};

function on(event, fn) {
  if (!listeners[event]) listeners[event] = [];
  listeners[event].push(fn);
  return () => {
    listeners[event] = listeners[event].filter(l => l !== fn);
  };
}

function emit(event, data) {
  (listeners[event] || []).forEach(fn => fn(data));
}

function off(event, fn) {
  listeners[event] = (listeners[event] || []).filter(l => l !== fn);
}

export async function getAmbulances() {
  await delay(50);
  return { success: true, ambulances: [...ambulances].sort((a, b) => a.id.localeCompare(b.id)) };
}

export async function getHospitals() {
  await delay(50);
  return { success: true, hospitals };
}

export async function getRequests() {
  await delay(50);
  return { success: true, requests: [...requests].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)) };
}

export async function requestAmbulance(body) {
  await delay(150);
  const { patient_name, patient_lat, patient_lng, patient_phone } = body;
  const request = {
    id: String(requestIdCounter++),
    patient_name: patient_name || 'Emergency Patient',
    patient_phone: patient_phone || '',
    patient_lat,
    patient_lng,
    ambulance_id: null,
    status: 'pending',
    assigned_at: null,
    completed_at: null,
    created_at: new Date().toISOString()
  };
  requests.push(request);
  emit('new_request', request);
  return { success: true, request };
}

export async function assignBest(body) {
  await delay(200);
  const { request_id, patient_lat, patient_lng } = body;
  const available = ambulances.filter(a => a.status === 'available');
  if (available.length === 0) {
    return { success: false, error: 'No ambulances available' };
  }

  const scored = [];
  for (const amb of available) {
    const dist = haversine(amb.lat, amb.lng, patient_lat, patient_lng);
    const baseDuration = (dist / 40) * 60;
    const { trafficFactor, trafficTime, score } = calcScore(dist, baseDuration, true);
    scored.push({ ...amb, distance: parseFloat(dist.toFixed(2)), duration: parseFloat(baseDuration.toFixed(1)), trafficFactor, trafficTime, score, geometry: null });
  }

  scored.sort((a, b) => a.score - b.score);
  const best = scored[0];

  ambulances = ambulances.map(a => a.id === best.id ? { ...a, status: 'dispatched' } : a);
  requests = requests.map(r => r.id === request_id ? { ...r, ambulance_id: best.id, status: 'dispatched', assigned_at: new Date().toISOString() } : r);

  emit('ambulance_dispatched', { request_id, ambulance: best, all_scores: scored, patient: { lat: patient_lat, lng: patient_lng } });

  setTimeout(() => simulatePhase1(best, patient_lat, patient_lng, request_id), 100);

  return { success: true, best, all_scores: scored };
}

export async function seedAmbulances() {
  await delay(150);
  ambulances = [
    { id: '1', name: 'Ambulance Alpha', driver: 'Ravi Kumar', lat: 13.0827, lng: 80.2707, status: 'available', vehicle: 'MH-01-AM-1001', hospital: 'Apollo Hospital', created_at: new Date().toISOString() },
    { id: '2', name: 'Ambulance Beta', driver: 'Priya Singh', lat: 13.0900, lng: 80.2500, status: 'available', vehicle: 'MH-01-AM-1002', hospital: 'Fortis Hospital', created_at: new Date().toISOString() },
    { id: '3', name: 'Ambulance Gamma', driver: 'Arjun Mehta', lat: 13.0650, lng: 80.2900, status: 'available', vehicle: 'MH-01-AM-1003', hospital: 'MIOT Hospital', created_at: new Date().toISOString() },
    { id: '4', name: 'Ambulance Delta', driver: 'Sneha Rao', lat: 13.1000, lng: 80.2600, status: 'available', vehicle: 'MH-01-AM-1004', hospital: 'Kauvery Hospital', created_at: new Date().toISOString() },
    { id: '5', name: 'Ambulance Echo', driver: 'Karan Patel', lat: 13.0700, lng: 80.2400, status: 'available', vehicle: 'MH-01-AM-1005', hospital: 'Global Hospital', created_at: new Date().toISOString() },
  ];
  emit('ambulances_updated', ambulances);
  return { success: true, count: ambulances.length, ambulances };
}

function simulatePhase1(ambulance, patLat, patLng, requestId) {
  let curLat = ambulance.lat;
  let curLng = ambulance.lng;
  const STEPS = 30;
  const dLat = (patLat - curLat) / STEPS;
  const dLng = (patLng - curLng) / STEPS;
  let step = 0;

  const interval = setInterval(() => {
    if (step >= STEPS) {
      clearInterval(interval);
      curLat = patLat;
      curLng = patLng;
      ambulances = ambulances.map(a => a.id === ambulance.id ? { ...a, lat: curLat, lng: curLng } : a);
      emit('location_update', { ambulance_id: ambulance.id, lat: curLat, lng: curLng, phase: 'to_patient', step: STEPS, total: STEPS, timestamp: new Date().toISOString() });
      emit('ambulance_arrived_patient', { ambulance_id: ambulance.id, request_id: requestId });
      setTimeout(() => selectNearestHospital(ambulance, patLat, patLng, requestId), 1500);
      return;
    }
    curLat += dLat;
    curLng += dLng;
    step++;
    ambulances = ambulances.map(a => a.id === ambulance.id ? { ...a, lat: curLat, lng: curLng } : a);
    emit('location_update', { ambulance_id: ambulance.id, lat: curLat, lng: curLng, phase: 'to_patient', step, total: STEPS, timestamp: new Date().toISOString() });
  }, 2000);
}

async function selectNearestHospital(ambulance, fromLat, fromLng, requestId) {
  const scored = [];
  for (const hosp of hospitals) {
    const roadRoute = await getRoadRoute(fromLat, fromLng, hosp.lat, hosp.lng);
    const dist = roadRoute?.distance ?? haversine(fromLat, fromLng, hosp.lat, hosp.lng);
    const baseDuration = roadRoute?.duration ?? (dist / 40) * 60;
    const { trafficFactor, trafficTime, score } = calcScore(dist, baseDuration, true);
    scored.push({ ...hosp, distance: parseFloat(dist.toFixed(2)), duration: parseFloat(baseDuration.toFixed(1)), trafficFactor, trafficTime, score, geometry: roadRoute?.geometry ?? null });
  }

  scored.sort((a, b) => a.score - b.score);
  const bestHosp = scored[0];

  emit('hospital_selected', { best_hospital: bestHosp, all_hospital_scores: scored });
  // Start the hospital leg at the pickup point, which is also the first point
  // of the road route, rather than the ambulance's original dispatch location.
  simulatePhase2({ ...ambulance, lat: fromLat, lng: fromLng }, bestHosp, requestId);
}

function simulatePhase2(ambulance, hospital, requestId) {
  const routeCoordinates = hospital.geometry?.type === 'LineString' ? hospital.geometry.coordinates : null;
  // The fallback retains the existing simulation only if the routing service is
  // unavailable; normal phase-two movement follows the road geometry.
  let curLat = ambulance.lat;
  let curLng = ambulance.lng;
  const STEPS = 30;
  const totalDistance = routeCoordinates?.length > 1 ? routeDistance(routeCoordinates) : 0;
  const dLat = (hospital.lat - curLat) / STEPS;
  const dLng = (hospital.lng - curLng) / STEPS;
  let step = 0;

  const interval = setInterval(() => {
    if (step >= STEPS) {
      clearInterval(interval);
      ambulances = ambulances.map(a => a.id === ambulance.id ? { ...a, status: 'available', lat: hospital.lat, lng: hospital.lng } : a);
      requests = requests.map(r => r.id === requestId ? { ...r, status: 'completed', completed_at: new Date().toISOString() } : r);
      emit('location_update', { ambulance_id: ambulance.id, lat: hospital.lat, lng: hospital.lng, phase: 'to_hospital', step: STEPS, total: STEPS, timestamp: new Date().toISOString() });
      emit('ambulance_arrived_hospital', { ambulance_id: ambulance.id, request_id: requestId, hospital_name: hospital.name });
      return;
    }
    step++;
    if (totalDistance) {
      ({ lat: curLat, lng: curLng } = pointAtRouteDistance(routeCoordinates, totalDistance * (step / STEPS)));
    } else {
      curLat += dLat;
      curLng += dLng;
    }
    ambulances = ambulances.map(a => a.id === ambulance.id ? { ...a, lat: curLat, lng: curLng } : a);
    emit('location_update', { ambulance_id: ambulance.id, lat: curLat, lng: curLng, phase: 'to_hospital', step, total: STEPS, timestamp: new Date().toISOString() });
  }, 2000);
}

export const socket = { on, off, emit };
