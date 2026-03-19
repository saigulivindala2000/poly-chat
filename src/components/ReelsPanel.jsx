import { useState, useEffect } from 'react';
import { REELS } from '../data/chatbucketData';
import { getLang } from '../data/chatbucketData';

function ReelCard({ reel, isActive, onClick }) {
  const lang = getLang(reel.language);
  return (
    <div
      onClick={onClick}
      style={{
        position: 'relative', borderRadius: 20, overflow: 'hidden',
        cursor: 'pointer', aspectRatio: '9/16',
        background: reel.bg,
        border: isActive ? '2.5px solid #00b894' : '2.5px solid transparent',
        transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)',
        transform: isActive ? 'scale(1.04)' : 'scale(1)',
        boxShadow: isActive ? '0 8px 30px rgba(0,184,148,0.35)' : '0 4px 14px rgba(0,0,0,0.4)',
        minHeight: 0,
      }}
    >
      {/* Gradient overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 40%)',
        pointerEvents: 'none',
      }} />

      {/* Play button */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 52, height: 52, borderRadius: '50%',
        background: isActive ? 'rgba(0,184,148,0.9)' : 'rgba(255,255,255,0.2)',
        backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 22, transition: 'all 0.2s',
        boxShadow: isActive ? '0 0 20px rgba(0,184,148,0.6)' : 'none',
      }}>
        {isActive ? '⏸' : '▶'}
      </div>

      {/* Language badge */}
      <div style={{
        position: 'absolute', top: 12, left: 12,
        background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
        borderRadius: 8, padding: '3px 10px', fontSize: 11, color: '#fff',
        display: 'flex', alignItems: 'center', gap: 4,
      }}>
        {lang.flag} {lang.name}
      </div>

      {/* Duration */}
      <div style={{
        position: 'absolute', top: 12, right: 12,
        background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
        borderRadius: 8, padding: '3px 8px', fontSize: 11, color: '#fff',
      }}>
        {reel.duration}
      </div>

      {/* Info */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '12px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <div style={{
            width: 28, height: 28, borderRadius: '50%',
            background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16,
          }}>
            {reel.creator.avatar}
          </div>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{reel.creator.handle}</span>
        </div>
        <p style={{
          fontSize: 12, color: 'rgba(255,255,255,0.85)', lineHeight: 1.4,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {reel.caption}
        </p>
        {/* Tags */}
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
          {(reel.tags || []).slice(0, 3).map(t => (
            <span key={t} style={{ fontSize: 10, color: '#00b894', fontWeight: 600 }}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ReelDetail({ reel, onClose }) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(reel.likes);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [captionLang, setCaptionLang] = useState('en');
  const lang = getLang(reel.language);

  const CAPTION_TRANSLATIONS = {
    en: reel.caption,
    hi: reel.caption.includes('AI') ? 'AI से बनाया गया शानदार वीडियो! देखें कैसे होता है रियल-टाइम ट्रांसलेशन 🌐' : reel.caption,
    te: 'AI తో నిర్మించిన అద్భుతమైన వీడియో! రియల్-టైమ్ అనువాదం ఎలా జరుగుతుందో చూడండి 🌐',
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.95)', backdropFilter: 'blur(10px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{ position: 'relative', height: '85vh', width: 360, borderRadius: 24, overflow: 'hidden', background: reel.bg }}>
        {/* Gradient */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9) 30%, rgba(0,0,0,0.2) 60%, transparent 100%)' }} />

        {/* Close btn */}
        <button onClick={onClose} style={{
          position: 'absolute', top: 16, right: 16, zIndex: 10,
          background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%',
          width: 36, height: 36, color: '#fff', cursor: 'pointer', fontSize: 18,
        }}>✕</button>

        {/* Play icon */}
        <div style={{
          position: 'absolute', top: '40%', left: '50%', transform: 'translate(-50%,-50%)',
          width: 72, height: 72, borderRadius: '50%',
          background: 'rgba(0,184,148,0.9)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 32, boxShadow: '0 0 30px rgba(0,184,148,0.5)',
          cursor: 'pointer',
        }}>▶</div>

        {/* Subtitles toggle */}
        <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', gap: 8, zIndex: 10 }}>
          <button
            onClick={() => setShowSubtitles(v => !v)}
            style={{
              background: showSubtitles ? 'rgba(0,184,148,0.7)' : 'rgba(0,0,0,0.5)',
              border: 'none', borderRadius: 8, padding: '4px 10px',
              color: '#fff', fontSize: 11, cursor: 'pointer', fontWeight: 600,
            }}
          >
            CC {showSubtitles ? 'ON' : 'OFF'}
          </button>
          <div style={{ background: 'rgba(0,0,0,0.5)', borderRadius: 8, padding: '4px 10px', fontSize: 11, color: '#fff' }}>
            {lang.flag} {lang.name}
          </div>
        </div>

        {/* Bottom content */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '20px 16px' }}>
          {/* Subtitles */}
          {showSubtitles && (
            <div style={{
              background: 'rgba(0,0,0,0.7)', borderRadius: 10,
              padding: '8px 14px', marginBottom: 12,
              border: '1px solid rgba(0,184,148,0.3)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: 10, color: '#00b894', fontWeight: 700 }}>🌐 AUTO-SUBTITLES</span>
                <select
                  value={captionLang}
                  onChange={e => setCaptionLang(e.target.value)}
                  style={{ background: 'transparent', border: 'none', color: '#00b894', fontSize: 11, cursor: 'pointer', outline: 'none' }}
                >
                  <option value="en">🇬🇧 EN</option>
                  <option value="hi">🇮🇳 HI</option>
                  <option value="te">🇮🇳 TE</option>
                </select>
              </div>
              <p style={{ fontSize: 13, color: '#fff', lineHeight: 1.5 }}>
                {CAPTION_TRANSLATIONS[captionLang] || reel.caption}
              </p>
            </div>
          )}

          {/* Creator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
              {reel.creator.avatar}
            </div>
            <div>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: 14 }}>{reel.creator.name}</div>
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>{reel.creator.handle}</div>
            </div>
            <button style={{
              marginLeft: 'auto', background: 'linear-gradient(135deg,#00b894,#0984e3)',
              border: 'none', borderRadius: 20, padding: '6px 16px',
              color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer',
            }}>Follow</button>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', justifyContent: 'space-around' }}>
            {[
              { icon: liked ? '❤️' : '🤍', label: likes.toLocaleString(), action: () => { setLiked(v => !v); setLikes(l => liked ? l - 1 : l + 1); } },
              { icon: '💬', label: reel.comments.toLocaleString(), action: () => {} },
              { icon: '↗️', label: reel.shares.toLocaleString(), action: () => {} },
              { icon: '🔖', label: 'Save', action: () => {} },
            ].map(a => (
              <button key={a.label} onClick={a.action} style={{
                background: 'none', border: 'none', color: '#fff', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                fontSize: 22,
              }}>
                {a.icon}
                <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ReelsPanel() {
  const [activeReel, setActiveReel] = useState(null);
  const [selectedReel, setSelectedReel] = useState(null);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--cb-bg)' }}>
      {/* Header */}
      <div style={{
        padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', gap: 12,
        background: 'var(--cb-surface)', flexShrink: 0,
      }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#fff', marginBottom: 2 }}>🎬 Reels</h2>
          <p style={{ fontSize: 13, color: 'var(--cb-text-muted)' }}>
            AI-powered multilingual short videos with auto-subtitles
          </p>
        </div>
        <button style={{
          marginLeft: 'auto', background: 'linear-gradient(135deg,#00b894,#0984e3)',
          border: 'none', borderRadius: 20, padding: '8px 18px',
          color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
        }}>
          + Create Reel
        </button>
      </div>

      {/* Feature badge */}
      <div style={{
        padding: '10px 24px', background: 'rgba(0,184,148,0.06)',
        borderBottom: '1px solid rgba(255,255,255,0.04)',
        display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0,
      }}>
        {['🌐 Auto-Translated Captions', '🎵 Voice Cloned Audio', '✍️ Multi-Language Subtitles', '⚡ <300ms Latency'].map(f => (
          <span key={f} style={{
            background: 'rgba(0,184,148,0.1)', border: '1px solid rgba(0,184,148,0.2)',
            borderRadius: 20, padding: '3px 10px', fontSize: 11, color: '#00b894', fontWeight: 600,
          }}>{f}</span>
        ))}
      </div>

      {/* Reels grid */}
      <div style={{
        flex: 1, overflowY: 'auto', padding: '20px 24px',
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
        gap: 16, alignContent: 'start',
      }} className="cb-scrollbar">
        {REELS.map(reel => (
          <ReelCard
            key={reel.id}
            reel={reel}
            isActive={activeReel === reel.id}
            onClick={() => {
              setActiveReel(reel.id);
              setSelectedReel(reel);
            }}
          />
        ))}
        {/* Placeholder cards */}
        {[...Array(4)].map((_, i) => (
          <div key={`empty_${i}`} style={{
            borderRadius: 20, aspectRatio: '9/16', minHeight: 0,
            background: 'rgba(255,255,255,0.04)', border: '1px dashed rgba(255,255,255,0.1)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            color: 'var(--cb-text-muted)', fontSize: 28, gap: 8,
          }}>
            🎬
            <span style={{ fontSize: 11 }}>More coming...</span>
          </div>
        ))}
      </div>

      {selectedReel && (
        <ReelDetail reel={selectedReel} onClose={() => { setSelectedReel(null); setActiveReel(null); }} />
      )}
    </div>
  );
}
