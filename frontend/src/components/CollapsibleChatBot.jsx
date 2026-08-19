import React, { useState, useRef, useEffect } from 'react';
import toast from 'react-hot-toast';
import { askGroq, synthesizeVoice, startListening } from '../utils/groqApi';

export default function CollapsibleChatBot({ trackingContext }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);
  const chatBoxRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (messageToSend = input) => {
    if (!messageToSend.trim() || loading) return;

    const userMsg = messageToSend.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg, timestamp: new Date() }]);
    setLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const response = await askGroq(userMsg, history, trackingContext);

      const assistantMsg = {
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMsg]);

      // Auto-play voice response
      synthesizeVoice(response, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: (message) => { setIsSpeaking(false); toast.error(message); },
      });
    } catch (error) {
      toast.error('AI Error: ' + error.message, { duration: 3000 });
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `I couldn't respond right now: ${error.message}`,
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.abort();
      setIsListening(false);
      return;
    }

    setIsListening(true);
    setTranscript('');

    const recognition = startListening(
      (text, isFinal) => {
        setTranscript(text);
        if (isFinal) {
          setInput(text);
        }
      },
      (finalTranscript, error) => {
        setIsListening(false);
        if (error && error !== 'aborted') {
          const message = error === 'not-allowed' || error === 'service-not-allowed'
            ? 'Microphone access was denied. Allow microphone access and try again.'
            : `Voice input failed: ${error}. Please try again or type your question.`;
          toast.error(message, { duration: 4000 });
          return;
        }
        if (finalTranscript) {
          setInput(finalTranscript);
          handleSendMessage(finalTranscript);
        }
      }
    );

    recognitionRef.current = recognition;
    if (!recognition) {
      setIsListening(false);
      toast.error('Voice input is not supported in this browser. Please type your question.');
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setInput('');
    setTranscript('');
  };

  // Close chatbot when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (chatBoxRef.current && !chatBoxRef.current.contains(e.target) && isOpen) {
        // Check if click is on the floating button
        if (!e.target.closest('[data-chatbot-button]')) {
          setIsOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <>
      {/* Floating Chat Button */}
      <button
        data-chatbot-button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          width: 60,
          height: 60,
          borderRadius: '50%',
          background: isOpen
            ? 'linear-gradient(135deg, #64c8ff, #0ea5e9)'
            : 'linear-gradient(135deg, #0ea5e9, #06b6d4)',
          border: 'none',
          color: '#fff',
          fontSize: '1.8rem',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(100, 200, 255, 0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.3s ease',
          zIndex: 999,
          transform: isOpen ? 'scale(1.1)' : 'scale(1)',
        }}
        title="AI Assistant"
      >
        🤖
      </button>

      {/* Chat Box (Collapsible) */}
      {isOpen && (
        <div
          ref={chatBoxRef}
          style={{
            position: 'fixed',
            bottom: 100,
            right: 24,
            width: 380,
            height: 520,
            borderRadius: 12,
            background: 'rgba(15, 23, 42, 0.95)',
            border: '1px solid rgba(100, 200, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 20px rgba(100, 200, 255, 0.2)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 1000,
            animation: 'slideUp 0.3s ease',
          }}
        >
          {/* Header */}
          <div style={{
            padding: '12px 16px',
            borderBottom: '1px solid rgba(100, 200, 255, 0.1)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'rgba(0, 0, 0, 0.2)',
          }}>
            <div style={{ fontWeight: 700, color: '#64c8ff', fontSize: '0.9rem' }}>
              🤖 Emergency AI
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                onClick={handleClearChat}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#64c8ff',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  opacity: 0.7,
                  transition: 'opacity 0.2s',
                }}
                title="Clear chat"
              >
                🔄
              </button>
              <button
                onClick={() => setIsOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#64c8ff',
                  cursor: 'pointer',
                  fontSize: '1.2rem',
                  opacity: 0.7,
                  transition: 'opacity 0.2s',
                }}
                title="Close"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}>
            {messages.length === 0 && (
              <div style={{
                textAlign: 'center',
                color: 'var(--text-muted)',
                marginTop: 'auto',
                marginBottom: 'auto',
                fontSize: '0.8rem',
              }}>
                <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>💬</div>
                <p>Ask me anything about your ambulance or emergency care!</p>
              </div>
            )}

            {messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                }}
              >
                <div
                  style={{
                    maxWidth: '85%',
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: msg.role === 'user'
                      ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.3), rgba(239, 68, 68, 0.1))'
                      : 'rgba(100, 200, 255, 0.15)',
                    border: msg.role === 'user'
                      ? '1px solid rgba(239, 68, 68, 0.3)'
                      : '1px solid rgba(100, 200, 255, 0.3)',
                    color: '#f1f5f9',
                    fontSize: '0.8rem',
                    lineHeight: 1.4,
                  }}
                >
                  <div style={{ fontWeight: msg.role === 'user' ? 600 : 500, fontSize: '0.75rem', marginBottom: 2 }}>
                    {msg.role === 'user' ? '👤' : '🤖'}
                  </div>
                  <div>{msg.content}</div>
                  <div style={{
                    fontSize: '0.65rem',
                    color: 'var(--text-muted)',
                    marginTop: 4,
                  }}>
                    {msg.timestamp?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', gap: 4, padding: '6px 12px' }}>
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: '#64c8ff',
                      animation: `pulse 1s infinite ${i * 0.2}s`,
                    }}
                  />
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={{
            padding: '10px',
            borderTop: '1px solid rgba(100, 200, 255, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            background: 'rgba(0, 0, 0, 0.1)',
          }}>
            {transcript && (
              <div style={{
                padding: '6px 8px',
                background: 'rgba(100, 200, 255, 0.1)',
                borderRadius: 4,
                fontSize: '0.75rem',
                color: '#64c8ff',
                borderLeft: '2px solid #64c8ff',
              }}>
                🎤 {transcript}
              </div>
            )}

            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && !loading && handleSendMessage()}
                placeholder="Ask..."
                style={{
                  flex: 1,
                  padding: '8px 10px',
                  borderRadius: 4,
                  border: '1px solid rgba(100, 200, 255, 0.2)',
                  background: 'rgba(15, 23, 42, 0.8)',
                  color: '#f1f5f9',
                  fontSize: '0.8rem',
                  outline: 'none',
                  transition: 'border 0.2s',
                }}
                onFocus={e => e.target.style.borderColor = 'rgba(100, 200, 255, 0.5)'}
                onBlur={e => e.target.style.borderColor = 'rgba(100, 200, 255, 0.2)'}
                disabled={loading}
              />

              <button
                onClick={handleVoiceInput}
                style={{
                  padding: '8px 10px',
                  borderRadius: 4,
                  border: 'none',
                  background: isListening
                    ? 'linear-gradient(135deg, #ef4444, #b91c1c)'
                    : 'rgba(100, 200, 255, 0.2)',
                  color: '#f1f5f9',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  transition: 'all 0.2s',
                  fontWeight: 600,
                }}
                title="Voice input"
                disabled={loading}
              >
                {isListening ? 'Listening…' : '🎤'}
              </button>

              <button
                onClick={handleSendMessage}
                disabled={loading || !input.trim()}
                style={{
                  padding: '8px 10px',
                  borderRadius: 4,
                  border: 'none',
                  background: loading || !input.trim()
                    ? 'rgba(100, 200, 255, 0.1)'
                    : 'linear-gradient(135deg, #64c8ff, #0ea5e9)',
                  color: '#f1f5f9',
                  cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  transition: 'all 0.2s',
                }}
              >
                ▶
              </button>
            </div>
            {(isListening || isSpeaking) && (
              <div style={{ fontSize: '0.72rem', color: '#64c8ff' }}>
                {isListening ? '🎤 Listening…' : '🔊 Speaking…'}
              </div>
            )}
          </div>

          <style>{`
            @keyframes slideUp {
              from {
                opacity: 0;
                transform: translateY(20px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            @keyframes pulse {
              0%, 100% { opacity: 0.6; }
              50% { opacity: 1; }
            }
          `}</style>
        </div>
      )}
    </>
  );
}
