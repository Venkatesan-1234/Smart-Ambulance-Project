// Groq API helper for AI assistance
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export async function askGroq(message, conversationHistory = [], trackingContext = {}) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history: conversationHistory, trackingContext }),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success || !data.reply) {
      throw new Error(data.error || `Chat service is unavailable (${response.status})`);
    }
    return data.reply;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('The chat service took too long to respond. Please try again.');
    }
    if (error instanceof TypeError) {
      throw new Error(`Cannot reach the chat service at ${API_URL}. Make sure the backend is running.`);
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

export function synthesizeVoice(text, { onStart, onEnd, onError } = {}) {
  if (!('speechSynthesis' in window)) {
    onError?.('Text-to-speech is not supported in this browser.');
    return false;
  }

  // Cancel any existing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.pitch = 1;
  utterance.volume = 1;
  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onError?.('The response could not be spoken aloud.');

  window.speechSynthesis.speak(utterance);
  return true;
}

export function startListening(onTranscript, onEnd) {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    return null;
  }

  const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.language = 'en-US';

  let transcript = '';

  recognition.onstart = () => {
    transcript = '';
  };

  recognition.onresult = (event) => {
    transcript = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcriptSegment = event.results[i][0].transcript;
      transcript += transcriptSegment;
    }
    onTranscript(transcript, event.results[event.results.length - 1].isFinal);
  };

  recognition.onerror = (event) => {
    onEnd(transcript, event.error);
  };

  recognition.onend = () => {
    onEnd(transcript, null);
  };

  recognition.start();
  return recognition;
}
