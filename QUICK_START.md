# ⚡ Quick Start: Test AI Assistant in 2 Minutes

## Step 1: Start Backend (Terminal 1)
```bash
cd backend
node server.js
```

Wait for: `🚑 Backend running on http://localhost:4000`

## Step 2: Start Frontend (Terminal 2)
```bash
cd frontend
npm run dev
```

Wait for: `VITE ... ready in XXX ms`

## Step 3: Open Browser
```
http://localhost:5173/
```

## Step 4: Test Patient Emergency Flow

### 4a. Click "Patient" Tab
Already selected by default

### 4b. Enter Your Info (Optional)
- Name: "John Doe"
- Phone: "9876543210"

### 4c. Click "🆘 EMERGENCY" Button
Wait for: "📡 Locating..." → "🧠 Scoring..." → "🚑 En Route"

Should see ambulance moving on map in real-time

## Step 5: Test AI Assistant

### 5a. Ask a Question
In the **AI Assistant** panel (right side):
```
Type: "Where is my ambulance?"
Click: Send
```

Expected response: AI tells you the ambulance name, ETA, and distance

### 5b. Test Voice Input
```
Click: 🎤 microphone button
Speak: "How long will it take?"
Wait: AI listens, shows transcript
Say: "Send" button appears (or auto-sends)
```

Expected: Voice response from AI speaking the answer

### 5c. Try More Questions
```
"What should I do while waiting?"
"Is there a pharmacy nearby?"
"How do I do CPR?"
"What's the hospital address?"
```

## Step 6: Check Emergency Info

### 6a. Expand Emergency Hub
Scroll down in bottom-right panel
Click: **Emergency Information Hub** header

### 6b. Browse Sections
- 🚨 When to call ambulance
- 🩺 While waiting
- 💊 First aid
- 📞 Info to provide
- 🏥 At hospital
- Emergency numbers

## ✅ Verification Checklist

- [ ] Backend starts without errors
- [ ] Frontend loads at localhost:5173
- [ ] Map displays
- [ ] Emergency button works
- [ ] Ambulance animates on map
- [ ] AI Assistant panel visible
- [ ] Chat messages appear
- [ ] Voice button (🎤) available
- [ ] Emergency Info expands
- [ ] Response time <5 seconds

## 🎤 Testing Voice (Chrome/Edge Best)

### Setup (First Time Only)
1. Browser asks: "Smart Ambulance wants access to microphone"
2. Click: ✅ "Allow"

### Voice Input Test
1. Click: 🎤 button (turns red when listening)
2. Speak: "Where is my ambulance?"
3. Transcript appears live
4. When done speaking, button returns to normal
5. Text auto-fills, Send available

### Voice Output Test
- All AI responses are read aloud
- Can unmute browser if muted
- Volume is system volume setting

## 📊 Real-Time Tracking

While ambulance is "en route":
- Map shows real-time location updates
- Position updates every 2 seconds
- Progress bar shows percentage
- ETA displayed in card

## 🏥 Full Journey Simulation

Complete flow takes ~2 minutes:
1. Emergency → Ambulance arrives at patient (~1 min)
2. Ambulance → Hospital departure (~30 sec)
3. Ambulance → Hospital arrival (~30 sec)
4. Delivery complete → Ready for new emergency

## 🔄 Test Multiple Emergencies

After delivery:
1. Click "🔄 New Emergency"
2. Phone/name fields clear
3. Start fresh emergency
4. Different ambulance might be selected

## 💡 Pro Tips

- Ask AI same question multiple times (context maintained)
- Mix text and voice queries
- Ask follow-up questions ("More details?")
- Test voice during ambulance movement
- Try voice in quiet environment for best results
- Check browser console (F12) for any errors

## 🆘 If Something Doesn't Work

### AI Not Responding
```bash
# Check backend is running
curl http://localhost:4000/get-ambulances
# Should return JSON with ambulances
```

### Voice Not Working
- Check browser allows microphone
- Try Chrome instead of Firefox/Safari
- Check system microphone is enabled
- Try in different browser

### Map Not Loading
- Check backend is running
- Verify Socket.io connection in DevTools
- Check browser console for errors

### Performance Slow
- Close other browser tabs
- Clear browser cache (Ctrl+Shift+Del)
- Restart both frontend and backend

## 📱 Test on Mobile

Works on phones/tablets:
1. Get your laptop IP: `ipconfig` (Windows)
2. Open: `http://<laptop-ip>:5173/`
3. Chat works on phone
4. Voice may require special permission

## 🎯 Common Test Scenarios

### Scenario 1: Emergency Query
```
User: "Is my ambulance coming?"
AI: "Yes, Ambulance Alpha is en route, ETA ~X minutes"
```

### Scenario 2: Emergency Procedure
```
User: "I'm having chest pain"
AI: "Chest pain requires immediate emergency attention. 
Sit down, keep calm, and follow dispatcher instructions."
```

### Scenario 3: Voice Query
```
User: 🎤 "How far away is the ambulance?"
AI: 🔊 "Your ambulance is approximately X kilometers away, 
ETA is X minutes."
```

### Scenario 4: Complex Question
```
User: "What should I do to help the patient until ambulance comes?"
AI: "Keep patient calm, comfortable, and warm. Monitor breathing. 
Do not move them unless in danger. Have medical records ready."
```

## 📊 Expected Results

- First response: 2-3 seconds
- Voice recognition: 2-5 seconds  
- Voice synthesis: 1-2 seconds
- Chat scrolls smoothly
- Voice quality: Clear and natural

## ✨ Next Test: Multi-Turn Conversation

```
Q1: "Where's my ambulance?"
A1: "Ambulance Alpha is X km away"

Q2: "How long until it arrives?"
A2: "About Y minutes based on traffic"

Q3: "What should I do now?"
A3: "Stay calm, keep airways clear, have ID ready"

Q4: "Can I give them medicine?"
A4: "Only if dispatcher advises - have medication list ready"
```

All context is maintained in one conversation!

---

## 🎉 Success!

If all checks pass, your Smart Ambulance system with AI Assistant is **fully operational**!

📞 **Need help?** 
- Check `AI_ASSISTANT_GUIDE.md` for detailed docs
- Check browser console (F12) for errors
- Verify both services running on correct ports

**Happy testing!** 🚑✨
