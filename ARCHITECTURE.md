# 🏗️ System Architecture: Smart Ambulance with AI Assistant

## Overall System Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    SMART AMBULANCE SYSTEM                       │
│                   with AI Emergency Assistant                   │
└─────────────────────────────────────────────────────────────────┘

                        ┌──────────────────┐
                        │   User Browser   │
                        │   (localhost:    │
                        │     5173)        │
                        └────────┬─────────┘
                                 │
                ┌────────────────┼────────────────┐
                │                │                │
        ┌───────▼────────┐ ┌─────▼──────┐ ┌──────▼───────┐
        │  React Frontend │ │ Socket.io  │ │  Groq API    │
        │  - PatientView  │ │  (events)  │ │  (AI/Chat)   │
        │  - AI Assistant │ │            │ │              │
        │  - MapView      │ │ Real-time  │ │  Mixtral 8x7b│
        └────────┬────────┘ │ updates    │ │              │
                 │           └────┬───────┘ └──────────────┘
                 │                │
        ┌────────▼────────────────▼──────────────┐
        │  HTTP/WebSocket (localhost:4000)       │
        │         Express + Socket.io            │
        │            Backend Server              │
        └────────┬────────────────────────────────┘
                 │
        ┌────────▼──────────────────────────────────┐
        │    In-Memory Mock Data (Development)      │
        │  - Ambulances (5 seeded)                  │
        │  - Hospitals (5 seeded)                   │
        │  - Requests (dynamic)                     │
        │                                           │
        │  Note: Can replace with real DB (SQL)     │
        └────────────────────────────────────────────┘
```

## Component Architecture

```
Frontend Structure:

src/
├── App.jsx (Main Router)
│   ├── PatientView.jsx ⭐ (MAIN)
│   │   ├── AIAssistant.jsx (NEW) 🤖
│   │   ├── EmergencySummary.jsx (NEW) 📋
│   │   ├── MapView.jsx
│   │   ├── AmbulanceCard.jsx
│   │   └── CalcTable.jsx
│   ├── DriverView.jsx
│   └── AdminView.jsx
├── components/
│   ├── AIAssistant.jsx (NEW) 🤖
│   ├── EmergencySummary.jsx (NEW) 📋
│   ├── MapView.jsx
│   ├── AmbulanceCard.jsx
│   └── CalcTable.jsx
├── pages/
│   └── PatientView.jsx (Updated)
├── utils/
│   └── groqApi.js (NEW) 🆕
├── api.js (mock data + events)
└── socket.js (re-export)
```

## PatientView Layout

```
BEFORE:                          AFTER (New Layout):
┌─────────────────────┐         ┌──────────────────────┐
│  Left Panel (400px) │         │Left│ Map (2/3) │ AI  │
│  - Emergency Button │         │    │           │Asst │
│  - Phase Stepper    │         ├─────────────────┼─────┤
│  - Progress Cards   │         │    │  Info Box │Info │
│  - Score Cards      │         │    │  (1/3)   │Hub  │
│                     │         │                │     │
│  Right Panel (Flex) │         └─────────────────┴─────┘
│  - Map              │
│  - Scores Table     │
└─────────────────────┘         Smart Layout:
                                - Map: 2/3 height
                                - AI: Fixed width sidebar
                                - Info: 1/3 bottom
```

## AI Assistant Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│ PatientView (State Management)                              │
│ - bestAmb (ambulance data)                                  │
│ - phase (current stage)                                     │
│ - patient (location)                                        │
└────────────────────┬────────────────────────────────────────┘
                     │ passes as props
                     │
┌────────────────────▼────────────────────────────────────────┐
│ AIAssistant Component                                       │
│ - Displays chat messages                                    │
│ - Handles voice input/output                                │
│ - Manages conversation history                              │
└────────────────┬────────────────────────────┬───────────────┘
                 │                            │
        ┌────────▼──────────┐       ┌─────────▼─────────┐
        │  User Types Text  │       │  User Speaks 🎤   │
        └────────┬──────────┘       └─────────┬─────────┘
                 │                            │
                 └─────────────┬──────────────┘
                               │
                    ┌──────────▼───────────┐
                    │ handleSendMessage()  │
                    │ - Format context     │
                    │ - Include ambulance  │
                    │   data               │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼──────────────────────┐
                    │ groqApi.askGroq()               │
                    │ - Call Groq API                 │
                    │ - Include conversation history  │
                    │ - Add system prompt             │
                    └──────────┬──────────────────────┘
                               │
                    ┌──────────▼──────────────────────┐
                    │ Groq API (Cloud)                │
                    │ - model: mixtral-8x7b-32768     │
                    │ - Process: AI reasoning         │
                    │ - Return: Response text         │
                    └──────────┬──────────────────────┘
                               │
                    ┌──────────▼──────────────────────┐
                    │ Response Received               │
                    │ - Add to messages array         │
                    │ - Synthesize voice 🔊           │
                    │ - Update UI                     │
                    └────────────────────────────────┘
```

## Voice Processing Pipeline

### Voice Input (Speech Recognition)

```
User clicks 🎤 → Browser asks permission → Opens mic
        │
        ▼
Web Speech API (webkitSpeechRecognition)
        │
        ├─ onstart: Clear transcript
        │
        ├─ onresult: Build transcript word-by-word
        │       └─ isFinal: False = interim, True = final
        │
        └─ onend: Call callback with final text
                  │
                  ▼
            Auto-fill input box
                  │
                  ▼
            "Send" button enabled
```

### Voice Output (Text-to-Speech)

```
AI Response → synthesizeVoice(text)
        │
        ▼
Create SpeechSynthesisUtterance
- rate: 1 (1x speed)
- pitch: 1 (normal)
- volume: 1 (max)
        │
        ▼
window.speechSynthesis.speak()
        │
        ▼
Browser's TTS Engine
        │
        ▼
Audio plays through speakers 🔊
(cancels previous speech automatically)
```

## Emergency Information Hub Structure

```
EmergencySummary Component
│
├─ Header (Clickable to Expand)
│   └─ Shows count of sections
│
├─ Section 1: 🚨 When to Call
│   └─ Grid of 10 scenarios (2 cols)
│
├─ Section 2: 🩺 While Waiting
│   └─ Grid of 10 steps (2 cols)
│
├─ Section 3: 💊 First Aid
│   └─ Grid of 10 techniques (2 cols)
│
├─ Section 4: 📞 Information to Provide
│   └─ Grid of 10 items (2 cols)
│
├─ Section 5: 🏥 At Hospital
│   └─ Grid of 10 procedures (2 cols)
│
└─ Emergency Numbers Box
    └─ Quick reference: 108, 100, 101
```

## Real-Time Socket.io Events

```
Client (Browser)                    Server (Backend)
─────────────────                   ────────────────

User clicks Emergency
        │
        ▼
emit('new_request')  ─────────────────────────►  Create request
                                                  Emit to all clients
                                        ◄─────────  emit('new_request')
                     
emit('assign_best')  ─────────────────────────►  Score all ambulances
                                                  Select best
                                        ◄─────────  emit('ambulance_dispatched')
                     
Listen to Events:
        │
        ├─ 'ambulance_dispatched' (ambulance moved)
        │
        ├─ 'location_update' (every 2 seconds)
        │
        ├─ 'ambulance_arrived_patient' (at pickup)
        │
        ├─ 'hospital_selected' (hospital chosen)
        │
        └─ 'ambulance_arrived_hospital' (delivery)
```

## API Endpoints (Backend)

```
GET  /get-ambulances          → List all ambulances
GET  /hospitals               → List all hospitals
GET  /requests                → List all requests

POST /request-ambulance       → Create new request
     { patient_name, patient_lat, patient_lng, patient_phone }
     ↓
     Returns: { success: true, request: {...} }

POST /assign-best             → Find best ambulance
     { request_id, patient_lat, patient_lng }
     ↓
     Returns: { success: true, best: {...}, all_scores: [...] }

POST /seed-ambulances         → Reset to initial data
     ↓
     Returns: { success: true, ambulances: [...] }
```

## Groq API Integration

```
Request Format:
{
  "model": "mixtral-8x7b-32768",
  "messages": [
    {
      "role": "system",
      "content": "You are a helpful emergency medical dispatch assistant..."
    },
    {
      "role": "user",
      "content": "[DISPATCH CONTEXT: ambulance info] User question"
    }
  ],
  "max_tokens": 256,
  "temperature": 0.7
}

Response Format:
{
  "choices": [{
    "message": {
      "role": "assistant",
      "content": "Your response from AI..."
    }
  }]
}

Context Injection:
[DISPATCH CONTEXT: Currently tracking: Ambulance Alpha 
(Driver: Ravi Kumar), ETA: ~5 minutes, Distance: 2.3km]
↓
Helps AI understand current situation
↓
More relevant responses
```

## State Flow in PatientView

```
IDLE → REQUESTING → CALCULATING → TO_PATIENT → ARRIVED_PATIENT 
                                      ▲              │
                                      │              ▼
                                      │       FINDING_HOSPITAL
                                      │              │
                                      │              ▼
                                      └──────── TO_HOSPITAL → ARRIVED_HOSPITAL

Each phase triggers:
- Phase change (visual updates)
- Socket events (backend simulation)
- UI re-renders
- Progress bar updates
- AI context updates
```

## Data Persistence (Development vs Production)

```
CURRENT (Development):
┌─────────────────────┐
│  In-Memory Mock     │
│  - Ambulances[]     │
│  - Hospitals[]      │
│  - Requests[]       │
│                     │
│  Lost on refresh!   │
└─────────────────────┘

FUTURE (Production):
┌──────────────────────┐
│  Real Database       │
│  - PostgreSQL        │
│  - Supabase          │
│  - or any SQL        │
│                      │
│  Schema in:          │
│  schema.sql          │
└──────────────────────┘
```

## Voice Feature Compatibility

```
Browser Support Matrix:

           Chrome  Firefox  Safari  Edge   Mobile
Chat         ✅      ✅      ✅      ✅     ✅
Speech Recog ✅      ✅      ❌      ✅     ✅*
Speech Synth ✅      ✅      ✅      ✅     ✅
*iOS Safari has limitations

Fallbacks:
- No microphone → Use text input
- No speech API → Chat still works
- All features work degraded
```

## Error Handling Flow

```
User Action
    │
    ▼
Try Block
    │
    ├─ API Call
    │     │
    │     ├─ Success → Process response
    │     │
    │     └─ Error ──────┐
    │                     │
    └─ Frontend Error ───┘
                  │
                  ▼
            Catch Block
                  │
                  ├─ Log error
                  ├─ Show toast notification
                  ├─ Reset UI state
                  └─ Allow retry
```

## Performance Optimizations

```
Frontend:
├─ React.memo on cards (prevent re-renders)
├─ useRef for non-state values
├─ useCallback for memoized functions
├─ Lazy load map component
└─ Debounced socket updates

Backend:
├─ In-memory data (fastest)
├─ Socket.io for efficient updates
├─ Haversine fallback for distance
└─ Scoring calculation optimized

API:
├─ Groq models are very fast
├─ Typically 1-3 second responses
├─ Streaming not enabled (simpler)
└─ Max tokens set to 256 (shorter responses)
```

## Security Architecture

```
Public Internet
    │
    ▼
Localhost:3000 (Frontend)
    │
    ├─ CORS headers configured
    ├─ No auth (dev mode)
    └─ API key in .env (not exposed)

Groq Cloud API
    │
    ├─ Authorization header with API key
    ├─ Requests from frontend only
    └─ Rate limiting via Groq account

Backend Server
    │
    ├─ Express on localhost:4000
    ├─ Socket.io for real-time
    ├─ No database (mock data)
    └─ CORS: all origins allowed (dev)
```

---

This architecture ensures:
- ✅ Fast responses (Groq is optimized)
- ✅ Real-time updates (Socket.io)
- ✅ Accessible (voice + text)
- ✅ Responsive (reactive UI)
- ✅ Scalable (can add real DB)
- ✅ Maintainable (modular components)

Happy building! 🚀
