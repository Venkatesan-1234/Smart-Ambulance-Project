import React, { useState, useRef, useEffect } from 'react';
import toast from 'react-hot-toast';
import { askGroq, synthesizeVoice, startListening } from '../utils/groqApi';

export default function AIAssistant({ bestAmb }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, isRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const contextMessage = bestAmb 
    ? `Currently tracking: ${bestAmb.name} (Driver: ${bestAmb.driver}), ETA: ~${Math.ceil(bestAmb.trafficTime || bestAmb.duration)} minutes, Distance: ${bestAmb.distance}km`
    : 'No ambulance dispatched yet';

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg, timestamp: new Date() }]);
    setLoading(true);

    try {
      const context = `[DISPATCH CONTEXT: ${contextMessage}] `;
      const fullMessage = context + userMsg;
      
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const response = await askGroq(fullMessage, history);
      
      const assistantMsg = {
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMsg]);
      
      // Auto-play voice response
      synthesizeVoice(response);
    } catch (error) {
      toast.error('AI Error: ' + error.message);
      setMessages(prev => prev.slice(0, -1)); // Remove user message on error
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.abort();
      isRecording(false);
      return;
    }

    isRecording(true);
    setTranscript('');

    const recognition = startListening(
      (text, isFinal) => {
        setTranscript(text);
        if (isFinal) {
          setInput(text);
        }
      },
      (finalTranscript) => {
        isRecording(false);
        if (finalTranscript) {
          setInput(finalTranscript);
          // Auto-send if voice input is clear
          if (finalTranscript.length > 10) {
            setTimeout(() => {
              setInput(finalTranscript);
            }, 100);
          }
        }
      }
    );

    recognitionRef.current = recognition;
  };

  const handleClearChat = () => {
    setMessages([]);
    setInput('');
    setTranscript('');
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: 'rgba(15, 23, 42, 0.7)',
      borderRadius: 12,
      border: '1px solid rgba(100, 200, 255, 0.2)',
      overflow: 'hidden',
      backdropFilter: 'blur(10px)',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px',
        borderBottom: '1px solid rgba(100, 200, 255, 0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '1.2rem' }}>🤖</span>
          <div>
            <div style={{ fontWeight: 700, color: '#64c8ff', fontSize: '0.95rem' }}>AI Assistant</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Emergency Support</div>
          </div>
        </div>
        <button
          onClick={handleClearChat}
          style={{
            background: 'rgba(100, 200, 255, 0.1)',
            border: 'none',
            color: '#64c8ff',
            borderRadius: 6,
            padding: '6px 12px',
            fontSize: '0.75rem',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseOver={e => e.target.style.background = 'rgba(100, 200, 255, 0.2)'}
          onMouseOut={e => e.target.style.background = 'rgba(100, 200, 255, 0.1)'}
        >
          Clear
        </button>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}>
        {messages.length === 0 && (
          <div style={{
            textAlign: 'center',
            color: 'var(--text-muted)',
            marginTop: 'auto',
            marginBottom: 'auto',
          }}>
            <div style={{ fontSize: '2rem', marginBottom: 8 }}>💬</div>
            <p style={{ fontSize: '0.85rem' }}>Ask me anything about your ambulance, emergency procedures, or medical guidance.</p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              marginBottom: 8,
            }}
          >
            <div
              style={{
                maxWidth: '85%',
                padding: '12px 14px',
                borderRadius: 10,
                background: msg.role === 'user'
                  ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.3), rgba(239, 68, 68, 0.1))'
                  : 'rgba(100, 200, 255, 0.15)',
                border: msg.role === 'user'
                  ? '1px solid rgba(239, 68, 68, 0.3)'
                  : '1px solid rgba(100, 200, 255, 0.3)',
                color: '#f1f5f9',
                fontSize: '0.85rem',
                lineHeight: 1.4,
              }}
            >
              <div style={{ fontWeight: msg.role === 'user' ? 600 : 500 }}>
                {msg.role === 'user' ? '👤 You' : '🤖 Assistant'}
              </div>
              <div style={{ marginTop: 4 }}>{msg.content}</div>
              <div style={{
                fontSize: '0.65rem',
                color: 'var(--text-muted)',
                marginTop: 6,
              }}>
                {msg.timestamp?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', gap: 6, padding: '8px 12px' }}>
            <div style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: '#64c8ff',
              animation: 'pulse 1s infinite',
            }}></div>
            <div style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: '#64c8ff',
              animation: 'pulse 1s infinite 0.2s',
            }}></div>
            <div style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: '#64c8ff',
              animation: 'pulse 1s infinite 0.4s',
            }}></div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div style={{
        padding: '12px',
        borderTop: '1px solid rgba(100, 200, 255, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}>
        {transcript && (
          <div style={{
            padding: '8px 12px',
            background: 'rgba(100, 200, 255, 0.1)',
            borderRadius: 6,
            fontSize: '0.8rem',
            color: '#64c8ff',
            borderLeft: '3px solid #64c8ff',
          }}>
            🎤 {transcript}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && !loading && handleSendMessage()}
            placeholder="Ask about ambulance, emergency help..."
            style={{
              flex: 1,
              padding: '10px 12px',
              borderRadius: 6,
              border: '1px solid rgba(100, 200, 255, 0.2)',
              background: 'rgba(15, 23, 42, 0.5)',
              color: '#f1f5f9',
              fontSize: '0.85rem',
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
              padding: '10px 12px',
              borderRadius: 6,
              border: 'none',
              background: isListening
                ? 'linear-gradient(135deg, #ef4444, #b91c1c)'
                : 'rgba(100, 200, 255, 0.2)',
              color: '#f1f5f9',
              cursor: 'pointer',
              fontSize: '0.9rem',
              transition: 'all 0.2s',
              fontWeight: 600,
            }}
            title="Voice input"
            disabled={loading}
          >
            {isListening ? '🎙️ Stop' : '🎤'}
          </button>

          <button
            onClick={handleSendMessage}
            disabled={loading || !input.trim()}
            style={{
              padding: '10px 12px',
              borderRadius: 6,
              border: 'none',
              background: loading || !input.trim()
                ? 'rgba(100, 200, 255, 0.1)'
                : 'linear-gradient(135deg, #64c8ff, #0ea5e9)',
              color: '#f1f5f9',
              cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
              fontSize: '0.9rem',
              fontWeight: 600,
              transition: 'all 0.2s',
            }}
            title="Send message"
          >
            Send
          </button>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
