import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] }
});

app.use(cors());
app.use(express.json());

// ─── In-Memory Mock Data ───────────────────────────────────────────────────────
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

// ─── OSRM Route Fetch ─────────────────────────────────────────────────────────
async function getOSRMRoute(fromLng, fromLat, toLng, toLat) {
  const url = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    const data = await res.json();
    if (data.code === 'Ok' && data.routes.length > 0) {
      const route = data.routes[0];
      return {
        distance: (route.distance / 1000).toFixed(2),
        duration: (route.duration / 60).toFixed(1),
        geometry: route.geometry
      };
    }
  } catch (e) {
    console.error('OSRM Error:', e.message);
  }
  // Haversine fallback
  const R = 6371;
  const dLat = ((toLat - fromLat) * Math.PI) / 180;
  const dLon = ((toLng - fromLng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((fromLat * Math.PI) / 180) *
      Math.cos((toLat * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return {
    distance: dist.toFixed(2),
    duration: ((dist / 40) * 60).toFixed(1),
    geometry: null
  };
}

// ─── Score Calculation ────────────────────────────────────────────────────────
function calcScore(distance, duration, isAvailable = true) {
  const trafficFactor = parseFloat((1.0 + Math.random() * 1.0).toFixed(2));
  const trafficTime = parseFloat((duration * trafficFactor).toFixed(1));
  const availabilityPenalty = isAvailable ? 0 : 100;
  const score = parseFloat(
    (0.5 * parseFloat(distance) + 0.4 * trafficTime + 0.1 * availabilityPenalty).toFixed(2)
  );
  return { trafficFactor, trafficTime, score };
}

function routeSegmentDistance([fromLng, fromLat], [toLng, toLat]) {
  const R = 6371;
  const dLat = ((toLat - fromLat) * Math.PI) / 180;
  const dLng = ((toLng - fromLng) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((fromLat * Math.PI) / 180) * Math.cos((toLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function routeDistance(coordinates) {
  return coordinates.slice(1).reduce((total, point, index) => total + routeSegmentDistance(coordinates[index], point), 0);
}

function pointAtRouteDistance(coordinates, distance) {
  let remaining = distance;
  for (let index = 1; index < coordinates.length; index += 1) {
    const start = coordinates[index - 1];
    const end = coordinates[index];
    const segment = routeSegmentDistance(start, end);
    if (remaining <= segment || index === coordinates.length - 1) {
      const ratio = segment ? Math.min(1, remaining / segment) : 1;
      return { lat: start[1] + (end[1] - start[1]) * ratio, lng: start[0] + (end[0] - start[0]) * ratio };
    }
    remaining -= segment;
  }
  const [lng, lat] = coordinates[coordinates.length - 1];
  return { lat, lng };
}

// ─── REST Endpoints ───────────────────────────────────────────────────────────

app.get('/get-ambulances', async (req, res) => {
  try {
    res.json({ success: true, ambulances: ambulances.sort((a, b) => a.id.localeCompare(b.id)) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/hospitals', async (req, res) => {
  try {
    res.json({ success: true, hospitals });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/requests', async (req, res) => {
  try {
    res.json({ success: true, requests: requests.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/request-ambulance', async (req, res) => {
  const { patient_name, patient_lat, patient_lng, patient_phone } = req.body;
  if (!patient_lat || !patient_lng)
    return res.status(400).json({ success: false, error: 'Location required' });
  try {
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
    io.emit('new_request', request);
    res.json({ success: true, request });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/assign-best', async (req, res) => {
  const { request_id, patient_lat, patient_lng } = req.body;
  try {
    const availableAmbs = ambulances.filter(a => a.status === 'available');
    if (availableAmbs.length === 0)
      return res.status(404).json({ success: false, error: 'No ambulances available' });

    const scored = [];
    for (const amb of availableAmbs) {
      const route = await getOSRMRoute(amb.lng, amb.lat, patient_lng, patient_lat);
      const { trafficFactor, trafficTime, score } = calcScore(route.distance, parseFloat(route.duration), true);
      scored.push({
        ...amb,
        distance: parseFloat(route.distance),
        duration: parseFloat(route.duration),
        trafficFactor,
        trafficTime,
        score,
        geometry: route.geometry
      });
    }

    scored.sort((a, b) => a.score - b.score);
    const best = scored[0];

    const amb = ambulances.find(a => a.id === best.id);
    if (amb) amb.status = 'dispatched';

    const req = requests.find(r => r.id === request_id);
    if (req) {
      req.ambulance_id = best.id;
      req.status = 'dispatched';
      req.assigned_at = new Date().toISOString();
    }

    io.emit('ambulance_dispatched', {
      request_id,
      ambulance: best,
      all_scores: scored,
      patient: { lat: patient_lat, lng: patient_lng }
    });

    simulatePhase1(best, patient_lat, patient_lng, request_id);

    res.json({ success: true, best, all_scores: scored });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/chat', async (req, res) => {
  const { message, history = [], trackingContext = {} } = req.body;
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ success: false, error: 'Message is required' });
  }

  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  if (!GROQ_API_KEY) {
    return res.status(500).json({ success: false, error: 'Groq API key not configured on server' });
  }

  const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
  const GROQ_MODELS = [
    'openai/gpt-oss-20b',
    'qwen/qwen3.6-27b',
  ];

  const safeHistory = Array.isArray(history)
    ? history.slice(-12).filter(item => ['user', 'assistant'].includes(item?.role) && typeof item.content === 'string').map(item => ({ role: item.role, content: item.content.slice(0, 2000) }))
    : [];
  const liveContext = typeof trackingContext === 'object' && trackingContext !== null ? trackingContext : {};
  const messages = [
    {
      role: 'system',
      content: `You are a helpful emergency medical dispatch assistant. Answer with calm, concise, practical language.

The JSON below is the only authoritative source for live tracking facts. Never invent, estimate, round into existence, or infer a location, road distance, ETA, progress, selected hospital, route, pickup state, or arrival state that is absent or null. If a requested live value is null or unavailable, explicitly say it is currently unavailable. Do not claim the ambulance has arrived based only on a high percentage; use hospital_reached or patient_picked_up. You may provide general emergency and first-aid guidance, but state that urgent or life-threatening situations require local emergency services.

LIVE TRACKING DATA:
${JSON.stringify(liveContext)}`
    },
    ...safeHistory,
    { role: 'user', content: message }
  ];

  let lastError = null;

  for (const model of GROQ_MODELS) {
    let timeout;
    try {
      const controller = new AbortController();
      timeout = setTimeout(() => controller.abort(), 15000);
      const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 256,
          temperature: 0.7,
        }),
        signal: controller.signal,
      });
      if (!response.ok) {
        const rawText = await response.text();
        let errorData = {};
        try {
          errorData = rawText ? JSON.parse(rawText) : {};
        } catch {
          // ignore
        }
        const errorMessage = errorData.error?.message || `API error: ${response.status}`;
        const isModelIssue = response.status === 400 && /model|not available|unsupported/i.test(errorMessage);
        if (isModelIssue) {
          lastError = new Error(errorMessage);
          continue;
        }
        return res.status(502).json({ success: false, error: errorMessage });
      }

      const data = await response.json();
      if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        lastError = new Error('Invalid API response format');
        continue;
      }
      return res.json({ success: true, reply: data.choices[0].message.content });
    } catch (error) {
      lastError = error;
      continue;
    } finally {
      clearTimeout(timeout);
    }
  }

  console.error('Groq API error:', lastError);
  res.status(502).json({ success: false, error: lastError?.message || 'Groq request failed' });
});

app.post('/seed-ambulances', async (req, res) => {
  const seedData = [
    { id: '1', name: 'Ambulance Alpha', driver: 'Ravi Kumar', lat: 13.0827, lng: 80.2707, status: 'available', vehicle: 'MH-01-AM-1001', hospital: 'Apollo Hospital' },
    { id: '2', name: 'Ambulance Beta', driver: 'Priya Singh', lat: 13.0900, lng: 80.2500, status: 'available', vehicle: 'MH-01-AM-1002', hospital: 'Fortis Hospital' },
    { id: '3', name: 'Ambulance Gamma', driver: 'Arjun Mehta', lat: 13.0650, lng: 80.2900, status: 'available', vehicle: 'MH-01-AM-1003', hospital: 'MIOT Hospital' },
    { id: '4', name: 'Ambulance Delta', driver: 'Sneha Rao', lat: 13.1000, lng: 80.2600, status: 'available', vehicle: 'MH-01-AM-1004', hospital: 'Kauvery Hospital' },
    { id: '5', name: 'Ambulance Echo', driver: 'Karan Patel', lat: 13.0700, lng: 80.2400, status: 'available', vehicle: 'MH-01-AM-1005', hospital: 'Global Hospital' },
  ];
  try {
    ambulances = seedData.map(a => ({ ...a, created_at: new Date().toISOString() }));
    io.emit('ambulances_updated', ambulances);
    res.json({ success: true, count: ambulances.length, ambulances });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── PHASE 1: Ambulance → Patient ─────────────────────────────────────────────
function simulatePhase1(ambulance, patLat, patLng, requestId) {
  let curLat = ambulance.lat;
  let curLng = ambulance.lng;
  const STEPS = 30;
  const dLat = (patLat - curLat) / STEPS;
  const dLng = (patLng - curLng) / STEPS;
  let step = 0;

  const interval = setInterval(async () => {
    if (step >= STEPS) {
      clearInterval(interval);
      curLat = patLat; curLng = patLng;
      const amb = ambulances.find(a => a.id === ambulance.id);
      if (amb) { amb.lat = curLat; amb.lng = curLng; }
      io.emit('location_update', { ambulance_id: ambulance.id, lat: curLat, lng: curLng, phase: 'to_patient', timestamp: new Date().toISOString() });
      io.emit('ambulance_arrived_patient', { ambulance_id: ambulance.id, request_id: requestId });
      await selectNearestHospitalAndDispatch({ ...ambulance, lat: patLat, lng: patLng }, patLat, patLng, requestId);
      return;
    }
    curLat += dLat;
    curLng += dLng;
    step++;
    const amb = ambulances.find(a => a.id === ambulance.id);
    if (amb) { amb.lat = curLat; amb.lng = curLng; }
    io.emit('location_update', {
      ambulance_id: ambulance.id, lat: curLat, lng: curLng,
      phase: 'to_patient', step, total: STEPS,
      timestamp: new Date().toISOString()
    });
  }, 2000);
}

// ─── Hospital Selection (same formula) ───────────────────────────────────────
async function selectNearestHospitalAndDispatch(ambulance, fromLat, fromLng, requestId) {
  try {
    if (!hospitals || hospitals.length === 0) {
      console.error('No hospitals found');
      const amb = ambulances.find(a => a.id === ambulance.id);
      if (amb) amb.status = 'available';
      return;
    }

    const scored = [];
    for (const hosp of hospitals) {
      const route = await getOSRMRoute(fromLng, fromLat, hosp.lng, hosp.lat);
      const { trafficFactor, trafficTime, score } = calcScore(route.distance, parseFloat(route.duration), true);
      scored.push({
        ...hosp,
        distance: parseFloat(route.distance),
        duration: parseFloat(route.duration),
        trafficFactor,
        trafficTime,
        score,
        geometry: route.geometry
      });
    }

    scored.sort((a, b) => a.score - b.score);
    const bestHosp = scored[0];

    io.emit('hospital_selected', {
      request_id: requestId,
      ambulance_id: ambulance.id,
      best_hospital: bestHosp,
      all_hospital_scores: scored
    });

    simulatePhase2(ambulance, bestHosp, requestId);
  } catch (err) {
    console.error('Hospital selection error:', err.message);
  }
}

// ─── PHASE 2: Ambulance → Hospital ────────────────────────────────────────────
function simulatePhase2(ambulance, hospital, requestId) {
  const routeCoordinates = hospital.geometry?.type === 'LineString' ? hospital.geometry.coordinates : null;
  const totalRouteDistance = routeCoordinates?.length > 1 ? routeDistance(routeCoordinates) : 0;
  let curLat = ambulance.lat;
  let curLng = ambulance.lng;
  const STEPS = 30;
  const dLat = (hospital.lat - curLat) / STEPS;
  const dLng = (hospital.lng - curLng) / STEPS;
  let step = 0;

  const interval = setInterval(async () => {
    if (step >= STEPS) {
      clearInterval(interval);
      const amb = ambulances.find(a => a.id === ambulance.id);
      if (amb) { amb.status = 'available'; amb.lat = hospital.lat; amb.lng = hospital.lng; }
      const req = requests.find(r => r.id === requestId);
      if (req) { req.status = 'completed'; req.completed_at = new Date().toISOString(); }
      io.emit('location_update', { ambulance_id: ambulance.id, lat: hospital.lat, lng: hospital.lng, phase: 'to_hospital', step: STEPS, total: STEPS, timestamp: new Date().toISOString() });
      io.emit('ambulance_arrived_hospital', {
        ambulance_id: ambulance.id,
        request_id: requestId,
        hospital_name: hospital.name
      });
      return;
    }
    step++;
    if (totalRouteDistance) {
      ({ lat: curLat, lng: curLng } = pointAtRouteDistance(routeCoordinates, totalRouteDistance * (step / STEPS)));
    } else {
      curLat += dLat;
      curLng += dLng;
    }
    const amb = ambulances.find(a => a.id === ambulance.id);
    if (amb) { amb.lat = curLat; amb.lng = curLng; }
    io.emit('location_update', {
      ambulance_id: ambulance.id, lat: curLat, lng: curLng,
      phase: 'to_hospital', step, total: STEPS,
      timestamp: new Date().toISOString()
    });
  }, 2000);
}

// ─── Socket.io ────────────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('driver_register', ({ ambulance_id }) => {
    socket.join(`ambulance:${ambulance_id}`);
    console.log(`Driver registered for ambulance ${ambulance_id}`);
  });

  socket.on('driver_location', ({ ambulance_id, lat, lng }) => {
    socket.to(`ambulance:${ambulance_id}`).emit('location_update', { ambulance_id, lat, lng });
  });

  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => console.log(`🚑 Backend running on http://localhost:${PORT}`));
