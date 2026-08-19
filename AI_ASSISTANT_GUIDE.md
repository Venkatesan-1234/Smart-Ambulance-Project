# 🤖 Smart Ambulance System with AI Assistant

## What's New ✨

This update adds AI-powered emergency assistance to the patient section with:

### 1. **AI Chat Assistant** 💬
- Real-time Q&A about ambulance tracking and emergency procedures
- Voice input (speech recognition) 🎤
- Voice output (text-to-speech) 🔊
- Auto-includes ambulance tracking context in responses
- Full conversation history

### 2. **Emergency Information Hub** 📋
- When to call an ambulance
- First aid basics
- What to do while waiting
- Important medical information to provide
- Hospital procedures
- Emergency phone numbers

## Setup Instructions 🚀

### 1. Install Frontend Dependencies
```bash
cd frontend
npm install
```

### 2. Configure Groq API
The `.env` file is already set up with your Groq API key:
```
VITE_GROQ_API_KEY=your_groq_api_key_here
VITE_API_URL=http://localhost:4000
```

⚠️ **Security Note**: Keep your API key private. Never commit `.env` to version control.

### 3. Start the Backend (in new terminal)
```bash
cd backend
node server.js
```
Should output:
```
🚑 Backend running on http://localhost:4000
```

### 4. Start the Frontend (in new terminal)
```bash
cd frontend
npm run dev
```
Should output:
```
VITE v8.0.1  ready in 234 ms

➜  Local:   http://localhost:5173/
```

### 5. Test the System
1. Open `http://localhost:5173/` in your browser
2. Go to **Patient** tab
3. Click **EMERGENCY** button to dispatch ambulance
4. Use the **AI Assistant** panel to:
   - Ask "Where is my ambulance?"
   - Click 🎤 for voice input
   - Ask emergency questions
5. Expand the **Emergency Information Hub** for guidance

## 🤖 AI Assistant Features

### Chat Interface
- **Text Input**: Type your question in the input box
- **Voice Input**: Click the microphone button 🎤 to speak
- **Auto-Response**: AI answers are read aloud automatically
- **Context-Aware**: AI knows your ambulance ETA, distance, status

### Voice Support
- Works in modern browsers (Chrome, Edge, Firefox)
- Speech Recognition: Converts your voice to text
- Speech Synthesis: Reads AI responses aloud
- Adjustable speed, pitch, and volume

### Example Questions
- "Where is my ambulance?"
- "What's the estimated time?"
- "How do I do CPR?"
- "What should I do while waiting?"
- "When should I call an ambulance?"

## 📊 How It Works

### AI Context
The AI is trained to:
1. Track ambulance ETA and location
2. Provide emergency medical guidance
3. Offer calm, reassuring support
4. Give clear instructions for life-threatening situations
5. Keep responses concise and actionable

### Voice Recognition
- Listens for 30 seconds by default
- Auto-fills input with recognized text
- Shows live transcript while listening
- Works with different accents and speech patterns

### Voice Synthesis
- Natural-sounding responses
- Adjustable speech rate
- Works even if browser tab is in background
- Cancels previous speech when new response comes

## 🎯 Emergency Information Sections

### 🚨 When to Call Ambulance
- Chest pain or pressure
- Difficulty breathing
- Loss of consciousness
- Severe bleeding
- Signs of stroke
- Allergic reactions
- And more...

### 🩺 While Waiting for Ambulance
- Keep patient comfortable
- Monitor vital signs
- Prepare medical information
- Clear entry path for ambulance
- Follow dispatcher instructions

### 💊 First Aid Basics
- CPR technique
- Recovery position
- Bleeding control
- Choking response
- Burn treatment
- Fracture immobilization
- And more...

### 📞 Information to Provide
- Exact location
- Patient age and conditions
- Current medications
- Drug allergies
- Emergency contact
- And more...

### 🏥 At the Hospital
- Insurance information
- Visiting hours
- Follow-up procedures
- Discharge instructions
- And more...

## 🔧 API Integration

### Groq API Endpoint
```
POST https://api.groq.com/openai/v1/chat/completions
```

### Model
- **mixtral-8x7b-32768** - Fast, efficient inference

### Rate Limits
- Check your Groq account for rate limits
- Responses are cached in chat history

## 📱 Responsive Design

The layout adapts to your screen:
- **Large Screen** (1920px+): AI and Map side-by-side
- **Medium Screen** (1366px+): Stacked but spacious
- **Mobile**: Single column layout

## 🛠️ Troubleshooting

### AI Not Responding
- Check Groq API key is set correctly in `.env`
- Verify backend is running (`http://localhost:4000`)
- Check browser console for errors

### Voice Not Working
- Enable microphone permissions in browser
- Check browser supports Web Speech API
- Ensure audio output is not muted
- Works best in Chrome/Edge/Firefox

### Ambulance Data Not Showing
- Ensure backend is running and accessible
- Check network tab in browser DevTools
- Verify Socket.io is connected

## 📚 Technologies Used

- **Frontend**: React, Vite, Leaflet (maps)
- **Backend**: Express, Socket.io
- **AI**: Groq API (Mixtral model)
- **Voice**: Web Speech API (native browser API)
- **Styling**: Vanilla CSS (no framework)

## 🔐 Security

- API key stored in `.env` (not committed to git)
- All API calls from frontend only
- No sensitive data stored locally
- CORS enabled for localhost development

## 📝 Notes

- AI responses are context-aware of current ambulance status
- Voice recognition works best in quiet environments
- System optimized for emergency situations
- Always verify AI guidance with official emergency numbers

## 🚑 Emergency Numbers
- **Ambulance**: 108 / 112 (India)
- **Police**: 100 (India)
- **Fire**: 101 (India)

## 📞 Support

For issues or questions:
1. Check the Emergency Information Hub
2. Review browser console for error messages
3. Verify all services are running
4. Check your Groq API key and rate limits

---

**Stay safe! 🚑**
