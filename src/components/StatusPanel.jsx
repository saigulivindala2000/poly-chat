import { useState } from 'react';
import { CONTACTS, STATUS_UPDATES, getLang } from '../data/chatbucketData';

// Feature #5: Full Status/Stories viewer like WhatsApp/Instagram
const GRADIENT_BG = [
  'linear-gradient(135deg, #e91e63, #9c27b0)',
  'linear-gradient(135deg, #00b894, #0984e3)',
  'linear-gradient(135deg, #fdcb6e, #e17055)',
  'linear-gradient(135deg, #6c5ce7, #a29bfe)',
  'linear-gradient(135deg, #00cec9, #74b9ff)',
  'linear-gradient(135deg, #fd7043, #ff5722)',
  'linear-gradient(135deg, #2d3436, #636e72)',
  'linear-gradient(135deg, #ff6b6b, #ee5a24)',
];

function StatusComposer({ onClose, onPost }) {
  const [text, setText] = useState('');
  const [bgIdx, setBgIdx] = useState(0);
  const [type, setType] = useState('text');

  const post = () => {
    if (!text.trim()) return;
    onPost({ type: 'text', content: text, bg: GRADIENT_BG[bgIdx], time: 'Just now', language: 'en' });
    onClose();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(0,0,0,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 380, borderRadius: 24, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}>
        {/* Preview */}
        <div style={{ height: 360, background: GRADIENT_BG[bgIdx], display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 30, position: 'relative' }}>
          <button onClick={onClose} style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(0,0,0,0.4)', border: 'none', borderRadius: '50%', width: 34, height: 34, color: '#fff', cursor: 'pointer', fontSize: 16 }}>✕</button>
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="What's on your mind?"
            autoFocus
            style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: text.length > 50 ? 18 : 26, fontWeight: 700, textAlign: 'center', width: '100%', resize: 'none', outline: 'none', lineHeight: 1.4, minHeight: 100 }}
          />
        </div>

        {/* Controls */}
        <div style={{ background: 'var(--cb-surface)', padding: '14px 16px' }}>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 11, color: 'var(--cb-text-muted)', fontWeight: 600, marginBottom: 6 }}>BACKGROUND</div>
            <div style={{ display: 'flex', gap: 6 }}>
              {GRADIENT_BG.map((bg, i) => (
                <div key={i} onClick={() => setBgIdx(i)} style={{ width: 28, height: 28, borderRadius: '50%', background: bg, cursor: 'pointer', border: bgIdx === i ? '2.5px solid #fff' : '2px solid transparent', transition: 'all 0.15s' }} />
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            {[{ id: 'text', icon: '✍️', label: 'Text' }, { id: 'photo', icon: '📷', label: 'Photo' }, { id: 'video', icon: '🎥', label: 'Video' }].map(t => (
              <button key={t.id} onClick={() => setType(t.id)} style={{ flex: 1, padding: '8px 0', borderRadius: 10, border: type === t.id ? '1px solid rgba(0,184,148,0.4)' : '1px solid rgba(255,255,255,0.08)', background: type === t.id ? 'rgba(0,184,148,0.1)' : 'transparent', color: type === t.id ? '#00b894' : 'var(--cb-text-muted)', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          <button onClick={post} disabled={!text.trim()} style={{ width: '100%', padding: 12, borderRadius: 14, border: 'none', background: text.trim() ? 'linear-gradient(135deg,#00b894,#0984e3)' : 'rgba(255,255,255,0.05)', color: text.trim() ? '#fff' : 'var(--cb-text-dim)', cursor: text.trim() ? 'pointer' : 'not-allowed', fontSize: 15, fontWeight: 700 }}>
            Share Status
          </button>
        </div>
      </div>
    </div>
  );
}

function StatusViewer({ status, onClose, onNext }) {
  const [progress, setProgress] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const update = status.updates[0];

  useState(() => {
    const t = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(t); onNext?.(); return 100; }
        return p + 2;
      });
    }, 100);
    return () => clearInterval(t);
  });

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 3000, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 380, height: '85vh', borderRadius: 24, overflow: 'hidden', position: 'relative', background: update?.bg || '#1a1a2e' }}>
        {/* Progress bar */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'rgba(255,255,255,0.2)', zIndex: 10 }}>
          <div style={{ height: '100%', background: '#00b894', width: `${progress}%`, transition: 'width 0.1s linear', borderRadius: 2 }} />
        </div>

        {/* Header */}
        <div style={{ position: 'absolute', top: 10, left: 0, right: 0, padding: '0 16px', zIndex: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: status.avatarBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, border: '2px solid #00b894' }}>{status.avatar}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>{status.name}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>{update?.time}</div>
          </div>
          <button onClick={() => setShowTranslation(!showTranslation)} style={{ background: showTranslation ? 'rgba(0,184,148,0.7)' : 'rgba(0,0,0,0.4)', border: 'none', borderRadius: 8, padding: '4px 10px', color: '#fff', fontSize: 11, cursor: 'pointer' }}>🌐 Translate</button>
          <button onClick={onClose} style={{ background: 'rgba(0,0,0,0.4)', border: 'none', borderRadius: '50%', width: 32, height: 32, color: '#fff', cursor: 'pointer' }}>✕</button>
        </div>

        {/* Content */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', padding: 30 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#fff', lineHeight: 1.4, textShadow: '0 2px 20px rgba(0,0,0,0.5)' }}>
              {update?.content}
            </div>
            {showTranslation && (
              <div style={{ marginTop: 16, background: 'rgba(0,0,0,0.5)', borderRadius: 12, padding: '10px 16px', border: '1px solid rgba(0,184,148,0.3)' }}>
                <div style={{ fontSize: 10, color: '#00b894', fontWeight: 700, marginBottom: 4 }}>🌐 TRANSLATED</div>
                <div style={{ fontSize: 16, color: '#fff', fontStyle: 'italic' }}>
                  {update?.language === 'hi' ? 'Excited about our new AI product launch! 🚀' :
                   update?.language === 'te' ? 'Hyderabad Biryani 🍛❤️' :
                   update?.language === 'ta' ? 'Life is beautiful! 🌺' :
                   update?.content}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom reply */}
        <div style={{ position: 'absolute', bottom: 20, left: 16, right: 16, display: 'flex', gap: 10 }}>
          <input placeholder="Reply..." style={{ flex: 1, padding: '10px 16px', borderRadius: 24, border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: '#fff', fontSize: 14, outline: 'none' }} />
          <button style={{ width: 40, height: 40, borderRadius: '50%', border: 'none', background: 'linear-gradient(135deg,#00b894,#0984e3)', color: '#fff', cursor: 'pointer', fontSize: 16 }}>❤️</button>
        </div>
      </div>
    </div>
  );
}

export default function StatusPanel() {
  const [showComposer, setShowComposer] = useState(false);
  const [viewingStatus, setViewingStatus] = useState(null);
  const [myStatuses, setMyStatuses] = useState([]);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'var(--cb-surface)', flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>⭕ Status Updates</h2>
          <p style={{ fontSize: 13, color: 'var(--cb-text-muted)' }}>24-hour disappearing stories with AI translation</p>
        </div>
        <button onClick={() => setShowComposer(true)} style={{ background: 'linear-gradient(135deg,#00b894,#0984e3)', border: 'none', borderRadius: 14, padding: '10px 20px', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>+ New Status</button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 24 }} className="cb-scrollbar">
        {/* My Status */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--cb-text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>My Status</div>
          <div onClick={() => setShowComposer(true)} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: 16, cursor: 'pointer', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ position: 'relative' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg,#00b894,#0984e3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>🧑🏽</div>
              <div style={{ position: 'absolute', bottom: -2, right: -2, width: 22, height: 22, borderRadius: '50%', background: 'linear-gradient(135deg,#00b894,#0984e3)', border: '3px solid var(--cb-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#fff' }}>+</div>
            </div>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--cb-text-primary)', fontSize: 15 }}>
                {myStatuses.length > 0 ? 'My Status' : 'Add Status'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--cb-text-muted)' }}>
                {myStatuses.length > 0 ? `${myStatuses.length} update${myStatuses.length > 1 ? 's' : ''} · Tap to view` : 'Tap to add status update'}
              </div>
            </div>
          </div>
        </div>

        {/* Recent updates */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--cb-text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Recent Updates</div>
          {STATUS_UPDATES.filter(s => !s.viewed).map(status => (
            <div key={status.id} onClick={() => setViewingStatus(status)} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', cursor: 'pointer', borderRadius: 14, marginBottom: 4, transition: 'background 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', border: '3px solid #00b894', background: status.avatarBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, boxShadow: '0 0 12px rgba(0,184,148,0.3)' }}>{status.avatar}</div>
              <div>
                <div style={{ fontWeight: 600, color: '#fff', fontSize: 15 }}>{status.name}</div>
                <div style={{ fontSize: 12, color: 'var(--cb-text-muted)' }}>{status.updates[0]?.time}</div>
              </div>
              <div style={{ marginLeft: 'auto', fontSize: 12 }}>{getLang(status.updates[0]?.language || 'en').flag}</div>
            </div>
          ))}
        </div>

        {/* Viewed updates */}
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--cb-text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Viewed</div>
          {STATUS_UPDATES.filter(s => s.viewed).map(status => (
            <div key={status.id} onClick={() => setViewingStatus(status)} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', cursor: 'pointer', borderRadius: 14, opacity: 0.6, marginBottom: 4 }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', border: '3px solid rgba(255,255,255,0.15)', background: status.avatarBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>{status.avatar}</div>
              <div>
                <div style={{ fontWeight: 600, color: '#fff', fontSize: 15 }}>{status.name}</div>
                <div style={{ fontSize: 12, color: 'var(--cb-text-muted)' }}>{status.updates[0]?.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showComposer && <StatusComposer onClose={() => setShowComposer(false)} onPost={(s) => setMyStatuses(prev => [...prev, s])} />}
      {viewingStatus && <StatusViewer status={viewingStatus} onClose={() => setViewingStatus(null)} onNext={() => setViewingStatus(null)} />}
    </div>
  );
}
