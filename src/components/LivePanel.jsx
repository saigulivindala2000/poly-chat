import { useState } from 'react';
import { LIVE_STREAMS, getLang } from '../data/chatbucketData';

function LiveCard({ stream, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        borderRadius: 20, overflow: 'hidden', cursor: 'pointer',
        background: stream.bg, position: 'relative',
        aspectRatio: '16/9', border: '1px solid rgba(255,255,255,0.06)',
        transition: 'all 0.25s', boxShadow: '0 6px 24px rgba(0,0,0,0.4)',
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 36px rgba(0,0,0,0.5)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(0,0,0,0.4)'; }}
    >
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8) 30%, rgba(0,0,0,0.1) 100%)' }} />

      {/* LIVE badge */}
      <div style={{
        position: 'absolute', top: 12, left: 12,
        background: 'rgba(231,76,60,0.9)', backdropFilter: 'blur(4px)',
        borderRadius: 8, padding: '4px 10px', fontSize: 11, color: '#fff',
        fontWeight: 800, display: 'flex', alignItems: 'center', gap: 5, letterSpacing: 0.5,
      }}>
        <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#fff', animation: 'pulse 1s infinite' }} />
        LIVE
      </div>

      {/* Viewers */}
      <div style={{
        position: 'absolute', top: 12, right: 12,
        background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
        borderRadius: 8, padding: '4px 10px', fontSize: 11, color: '#fff', fontWeight: 600,
      }}>
        👁 {stream.viewers.toLocaleString()}
      </div>

      {/* Bottom */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '14px 16px' }}>
        {/* Languages */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
          {stream.languages.map(l => (
            <span key={l} style={{
              background: 'rgba(0,184,148,0.3)', borderRadius: 6, padding: '2px 8px',
              fontSize: 10, color: '#00b894', fontWeight: 600,
            }}>
              {getLang(l).flag} {getLang(l).name.split(' ')[0]}
            </span>
          ))}
          <span style={{
            background: 'rgba(0,184,148,0.15)', borderRadius: 6, padding: '2px 8px',
            fontSize: 10, color: '#00b894', fontWeight: 600, marginLeft: 4,
          }}>
            🌐 Auto-Captions
          </span>
        </div>

        <h3 style={{ fontWeight: 700, fontSize: 15, color: '#fff', marginBottom: 6 }}>
          {stream.title}
        </h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 28, height: 28, borderRadius: '50%',
            background: stream.host.avatarBg, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: 16,
          }}>
            {stream.host.avatar}
          </div>
          <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>
            {stream.host.name}
          </span>
        </div>
      </div>
    </div>
  );
}

function LivePlayer({ stream, onClose }) {
  const [chatMessages, setChatMessages] = useState([
    { id: 1, user: 'Ravi_HYD', text: 'Amazing session! 🔥', lang: 'en', flag: '🇮🇳' },
    { id: 2, user: 'Aiko_JP', text: 'とても面白い！', lang: 'ja', flag: '🇯🇵' },
    { id: 3, user: 'Carlos_MX', text: '¡Increíble! Muy útil', lang: 'es', flag: '🇲🇽' },
    { id: 4, user: 'Priya_MUM', text: 'बहुत शानदार है यह! 🙌', lang: 'hi', flag: '🇮🇳' },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [captionLang, setCaptionLang] = useState('en');

  const CAPTIONS = {
    en: '"The AI revolution in India is not just about technology — it\'s about connecting 1.4 billion people..."',
    hi: '"भारत में AI क्रांति केवल तकनीक के बारे में नहीं है — यह 1.4 अरब लोगों को जोड़ने के बारे में है..."',
    te: '"భారతదేశంలో AI విప్లవం కేవలం సాంకేతికత గురించి కాదు — 1.4 బిలియన్ ప్రజలను కలపడం గురించి..."',
  };

  const sendChat = () => {
    if (!chatInput.trim()) return;
    setMessages(prev => [...prev, {
      id: Date.now(), user: 'You', text: chatInput, lang: 'en', flag: '🏴',
    }]);
    setChatInput('');
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.95)',
      display: 'flex', alignItems: 'stretch',
    }}>
      {/* Video */}
      <div style={{ flex: 1, position: 'relative', background: stream.bg }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(0,0,0,0.3), rgba(0,0,0,0.1))' }} />

        {/* Top bar */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0,
          padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12,
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)',
        }}>
          <div style={{
            background: 'rgba(231,76,60,0.9)', borderRadius: 8, padding: '5px 12px',
            fontSize: 12, color: '#fff', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 5,
          }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff', animation: 'pulse 1s infinite' }} />
            LIVE
          </div>
          <div style={{ background: 'rgba(0,0,0,0.5)', borderRadius: 8, padding: '5px 12px', fontSize: 12, color: '#fff' }}>
            📊 {stream.viewers.toLocaleString()} watching
          </div>
          <button onClick={onClose} style={{
            marginLeft: 'auto', background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%',
            width: 36, height: 36, color: '#fff', cursor: 'pointer', fontSize: 18,
          }}>✕</button>
        </div>

        {/* Simulated video content */}
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 80, marginBottom: 12 }}>{stream.host.avatar}</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>{stream.host.name}</div>
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', marginTop: 6 }}>Live streaming now</div>
        </div>

        {/* Subtitles */}
        <div style={{
          position: 'absolute', bottom: 80, left: '50%', transform: 'translateX(-50%)',
          width: '80%', maxWidth: 600,
        }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 10 }}>
            {['en', 'hi', 'te'].map(l => (
              <button
                key={l}
                onClick={() => setCaptionLang(l)}
                style={{
                  background: captionLang === l ? 'rgba(0,184,148,0.8)' : 'rgba(0,0,0,0.5)',
                  border: 'none', borderRadius: 6, padding: '3px 10px',
                  color: '#fff', fontSize: 11, cursor: 'pointer', fontWeight: captionLang === l ? 700 : 400,
                }}
              >
                {getLang(l).flag} {getLang(l).name}
              </button>
            ))}
          </div>
          <div style={{
            background: 'rgba(0,0,0,0.7)', borderRadius: 12, padding: '10px 18px',
            border: '1px solid rgba(0,184,148,0.3)',
          }}>
            <div style={{ fontSize: 10, color: '#00b894', fontWeight: 700, marginBottom: 4 }}>🌐 LIVE AI TRANSLATION</div>
            <div style={{ color: '#fff', fontSize: 15, lineHeight: 1.5, fontStyle: 'italic' }}>
              {CAPTIONS[captionLang] || CAPTIONS.en}
            </div>
          </div>
        </div>

        {/* Language badges */}
        <div style={{
          position: 'absolute', bottom: 24, left: 24, display: 'flex', gap: 6,
        }}>
          {stream.languages.map(l => (
            <div key={l} style={{
              background: 'rgba(0,0,0,0.6)', borderRadius: 8, padding: '4px 10px',
              fontSize: 11, color: '#00b894', fontWeight: 600,
              border: '1px solid rgba(0,184,148,0.3)',
            }}>
              {getLang(l).flag} {getLang(l).name}
            </div>
          ))}
        </div>
      </div>

      {/* Live Chat sidebar */}
      <div style={{
        width: 320, background: 'rgba(10,10,15,0.97)',
        borderLeft: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <h4 style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 2 }}>💬 Live Chat</h4>
          <p style={{ fontSize: 11, color: 'var(--cb-text-muted)' }}>Messages auto-translated to your language</p>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }} className="cb-scrollbar">
          {chatMessages.map(m => (
            <div key={m.id} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                <span style={{ fontSize: 14 }}>{m.flag}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#00b894' }}>{m.user}</span>
                <span style={{ fontSize: 10, color: 'var(--cb-text-muted)', marginLeft: 'auto' }}>{getLang(m.lang).name}</span>
              </div>
              <div style={{
                background: 'rgba(255,255,255,0.05)', borderRadius: 8, padding: '6px 10px',
                fontSize: 13, color: 'rgba(255,255,255,0.85)', lineHeight: 1.4,
              }}>
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendChat()}
              placeholder="Chat in any language..."
              style={{
                flex: 1, padding: '10px 14px', borderRadius: 20,
                border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)',
                color: '#fff', fontSize: 13, outline: 'none',
              }}
            />
            <button onClick={sendChat} style={{
              width: 40, height: 40, borderRadius: '50%', border: 'none',
              background: 'linear-gradient(135deg,#00b894,#0984e3)',
              color: '#fff', cursor: 'pointer', fontSize: 16, flexShrink: 0,
            }}>➤</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LivePanel() {
  const [watchingStream, setWatchingStream] = useState(null);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{
        padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)',
        background: 'var(--cb-surface)', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
          <div style={{
            width: 10, height: 10, borderRadius: '50%', background: '#e74c3c',
            animation: 'pulse 1s ease-in-out infinite',
          }} />
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>🔴 Live Streams</h2>
          <div style={{
            background: 'rgba(231,76,60,0.15)', border: '1px solid rgba(231,76,60,0.3)',
            borderRadius: 20, padding: '3px 12px', fontSize: 12, color: '#e74c3c', fontWeight: 700,
          }}>
            {LIVE_STREAMS.length} LIVE NOW
          </div>
        </div>
        <p style={{ fontSize: 13, color: 'var(--cb-text-muted)' }}>
          Real-time translated captions in 50+ languages. Chat with anyone, in any language.
        </p>
      </div>

      {/* Feature strip */}
      <div style={{
        padding: '10px 24px', background: 'rgba(231,76,60,0.04)',
        borderBottom: '1px solid rgba(255,255,255,0.04)',
        display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0, overflowX: 'auto',
      }} className="cb-no-scrollbar">
        {['🌐 Live Translation', '💬 Multilingual Chat', '🎙️ Voice Clone', '📢 50+ Languages', '⚡ Sub-300ms Latency'].map(f => (
          <span key={f} style={{
            background: 'rgba(231,76,60,0.1)', border: '1px solid rgba(231,76,60,0.2)',
            borderRadius: 20, padding: '3px 10px', fontSize: 11, color: '#e74c3c',
            fontWeight: 600, whiteSpace: 'nowrap',
          }}>{f}</span>
        ))}
      </div>

      {/* Streams */}
      <div style={{
        flex: 1, overflowY: 'auto', padding: 24,
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20,
        alignContent: 'start',
      }} className="cb-scrollbar">
        {LIVE_STREAMS.map(stream => (
          <LiveCard key={stream.id} stream={stream} onClick={() => setWatchingStream(stream)} />
        ))}

        {/* Go Live card */}
        <div style={{
          borderRadius: 20, aspectRatio: '16/9',
          border: '2px dashed rgba(231,76,60,0.3)', cursor: 'pointer',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          gap: 8, color: '#e74c3c', background: 'rgba(231,76,60,0.04)',
          transition: 'all 0.2s',
        }}>
          <div style={{ fontSize: 36 }}>📡</div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Go Live</div>
          <div style={{ fontSize: 12, color: 'var(--cb-text-muted)', textAlign: 'center', padding: '0 20px' }}>
            Stream to a global audience with real-time AI translation
          </div>
        </div>
      </div>

      {watchingStream && (
        <LivePlayer stream={watchingStream} onClose={() => setWatchingStream(null)} />
      )}
    </div>
  );
}
