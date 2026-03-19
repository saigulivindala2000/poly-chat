import { useState, useEffect, useRef } from 'react';

// ChatBucket — India's #1 AI Multilingual Platform
// Fixed Layout: AI Lab & Gestures moved outside the animation zone to prevent blocking.

const FEATURES = [
  { label: "Lip Sync", sub: "Voice clone", icon: "👄", color: "#ff6fb0", bg: "rgba(255,111,176,0.12)", desc: "Translate with real-time lip sync and AI voice cloning — preserving tone, accent, and intent.", orbit: 1, angle: 0 },
  { label: "Sign Language", sub: "Gesture → Speech", icon: "✋", color: "#a78bfa", bg: "rgba(167,139,250,0.12)", desc: "Convert hand gestures (happy, peace, sad, victory) into spoken or typed speech in real time.", orbit: 1, angle: 72 },
  { label: "Spatial AI", sub: "Awareness", icon: "📡", color: "#1dc9a4", bg: "rgba(29,201,164,0.12)", desc: "Spatial awareness adapts your experience to your physical context — AR-ready, location-smart.", orbit: 1, angle: 144 },
  { label: "Live Calls", sub: "Multilingual", icon: "📞", color: "#60a5fa", bg: "rgba(96,165,250,0.12)", desc: "Real-time translated voice calls — speak your language, they hear theirs. Zero lag.", orbit: 1, angle: 216 },
  { label: "Real-time DM", sub: "Any language", icon: "💬", color: "#fbbf24", bg: "rgba(251,191,36,0.12)", desc: "Direct messages translated instantly. Share texts, photos, videos, voice notes across languages.", orbit: 1, angle: 288 },
  { label: "Reels", sub: "Short videos", icon: "🎬", color: "#f87171", bg: "rgba(248,113,113,0.12)", desc: "Explore and share short-form videos. Auto-subtitled in any language for your audience.", orbit: 2, angle: 0 },
  { label: "Groups", sub: "Communities", icon: "👥", color: "#4ade80", bg: "rgba(74,222,128,0.12)", desc: "Create or join multilingual topic groups. Every message translated for every member.", orbit: 2, angle: 51 },
  { label: "Channels", sub: "Broadcast", icon: "📢", color: "#38bdf8", bg: "rgba(56,189,248,0.12)", desc: "Broadcast updates to large audiences across language barriers with a single tap.", orbit: 2, angle: 102 },
  { label: "Go Live", sub: "Real-time stream", icon: "🔴", color: "#fb7185", bg: "rgba(251,113,133,0.12)", desc: "Stream live to followers globally. Real-time translated captions and chat — no language wall.", orbit: 2, angle: 153 },
  { label: "AI Translation", sub: "Messages & calls", icon: "🌐", color: "#c084fc", bg: "rgba(192,132,252,0.12)", desc: "Instant AI translation for every message, call, and video — context and tone preserved.", orbit: 2, angle: 204 },
  { label: "Voice Notes", sub: "Any language", icon: "🎙️", color: "#2dd4bf", bg: "rgba(45,212,191,0.12)", desc: "Send voice notes that auto-translate — the recipient hears it in their native language.", orbit: 2, angle: 255 },
  { label: "No Friction", sub: "Zero switching", icon: "⚡", color: "#facc15", bg: "rgba(250,204,21,0.12)", desc: "All features in one app. No switching, no copy-paste. Real conversations that actually flow.", orbit: 2, angle: 306 }
];

const ORBIT_RADII = [0, 110, 210, 310];
const BUBBLE_SIZES = [0, 80, 74, 68];

export default function WelcomePanel({ onAIClick, onGestureClick }) {
  const [hoveredFeature, setHoveredFeature] = useState(null);
  const canvasRef = useRef(null);
  const requestRef = useRef();
  const bubblesRef = useRef([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const rotationRef = useRef(FEATURES.map(f => f.angle));

  useEffect(() => {
    bubblesRef.current = FEATURES.map((f, i) => ({
      f, sz: BUBBLE_SIZES[f.orbit], t: f.angle, el: null
    }));
    setIsInitialized(true);
  }, []);

  const animate = () => {
    if (!canvasRef.current || bubblesRef.current.length === 0) {
      requestRef.current = requestAnimationFrame(animate);
      return;
    }
    const W = canvasRef.current.offsetWidth;
    const H = canvasRef.current.offsetHeight;
    const cx = W / 2;
    const cy = H / 2;

    bubblesRef.current.forEach((b, i) => {
      rotationRef.current[i] += 0.22;
      const angle = rotationRef.current[i];
      const r = ORBIT_RADII[b.f.orbit];
      const x = cx + r * Math.cos(angle * Math.PI / 180) - b.sz / 2;
      const y = cy + r * Math.sin(angle * Math.PI / 180) - b.sz / 2;
      if (b.el) { b.el.style.transform = `translate(${x}px, ${y}px)`; }
    });
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [isInitialized]);

  return (
    <div style={{
      position: 'relative', width: '100%', height: '100%',
      background: '#04040a', overflow: 'hidden', display: 'flex', flexDirection: 'column',
      fontFamily: "'DM Sans', sans-serif", color: '#fff'
    }}>
      {/* Background Ambience */}
      <div style={{ position: 'absolute', width: '100%', height: '100%', background: 'radial-gradient(circle at 10% 10%, rgba(124,111,255,0.06) 0%, transparent 50%), radial-gradient(circle at 90% 90%, rgba(255,111,176,0.04) 0%, transparent 50%)', pointerEvents: 'none' }} />

      {/* Main Animation Context (Canvas) */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div ref={canvasRef} style={{ position: 'absolute', inset: 0 }}>
          {/* Orbital Rings */}
          {[1, 2, 3].map(i => (
            <div key={i} style={{
              position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
              width: [220, 420, 620][i - 1], height: [220, 420, 620][i - 1], borderRadius: '50%',
              border: '1px solid rgba(255,255,255,0.03)', pointerEvents: 'none'
            }} />
          ))}

          {/* Orbiting Pillars */}
          {bubblesRef.current.map((b, i) => (
            <div key={i} ref={el => b.el = el}
                 onMouseEnter={() => setHoveredFeature(b.f)}
                 onMouseLeave={() => setHoveredFeature(null)}
                 style={{
                   position: 'absolute', width: b.sz, height: b.sz, borderRadius: '50%',
                   display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
                   background: 'rgba(25,25,35,0.8)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(10px)',
                   cursor: 'pointer', textAlign: 'center', boxShadow: `0 0 20px ${b.f.color}15`,
                   zIndex: 20
                 }}
                 className="feature-bubble"
            >
              <div style={{ fontSize: b.sz * 0.3, marginBottom: 2 }}>{b.f.icon}</div>
              <div style={{ fontFamily: 'Syne', fontSize: 9, fontWeight: 700, color: b.f.color, lineHeight: 1 }}>{b.f.label}</div>
            </div>
          ))}
        </div>

        {/* Static Central Hub (Inside Canvas but Z-indexed above bubbles if needed) */}
        <div style={{ position: 'relative', textAlign: 'center', zIndex: 10, pointerEvents: 'none' }}>
          <div style={{
            width: 100, height: 100, borderRadius: '50%',
            background: 'linear-gradient(135deg, #0cebeb 0%, #20e3b2 50%, #29ffc6 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px',
            fontFamily: 'Syne', fontSize: 40, fontWeight: 800, color: '#fff',
            boxShadow: '0 0 40px rgba(0,184,148,0.3)',
            animation: 'logoPulse 3s ease-in-out infinite'
          }}>🪣</div>
          <div style={{ fontFamily: 'Syne', fontSize: 32, fontWeight: 800, color: '#fff', letterSpacing: -1 }}>ChatBucket</div>
        </div>
      </div>

      {/* Action Zone - BELOW the animation area to prevent blocking */}
      <div style={{
        padding: '20px 40px', background: 'rgba(4,4,10,0.6)', backdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, zIndex: 100
      }}>
        <div style={{ fontSize: 13, color: '#00b894', fontWeight: 700, letterSpacing: 0.5 }}>India's #1 AI Multilingual Platform</div>

        <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
          <button onClick={onAIClick} style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '14px 32px', borderRadius: 30,
            background: 'linear-gradient(135deg, #7c6fff, #5a4ff5)', border: 'none',
            color: '#fff', fontFamily: 'Syne', fontWeight: 700, fontSize: 15, cursor: 'pointer',
            boxShadow: '0 10px 25px rgba(124,111,255,0.3)', transition: 'all 0.2s'
          }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
            ⚡ Open AI Lab
          </button>
          <button onClick={onGestureClick} style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '14px 32px', borderRadius: 30,
            background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)',
            color: '#fff', fontFamily: 'Syne', fontWeight: 700, fontSize: 15, cursor: 'pointer',
            transition: 'all 0.2s'
          }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}>
            🤟 Gestures
          </button>
        </div>
      </div>

      {/* Info Context Footer */}
      <div style={{ padding: '16px 40px', background: 'rgba(2,2,6,1)', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ fontSize: 14, color: hoveredFeature ? '#fff' : 'rgba(255,255,255,0.4)', transition: 'all 0.3s', flex: 1, textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
          {hoveredFeature ? (
            <span><strong>{hoveredFeature.icon} {hoveredFeature.label}:</strong> {hoveredFeature.desc}</span>
          ) : '👋 Select a chat or use the AI Lab to explore India\'s #1 Multilingual Hub.'}
        </div>
        <div style={{ fontSize: 10, fontWeight: 900, color: '#00b894', letterSpacing: 2 }}>CORE v1.0 [PRO]</div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes logoPulse {
          0%, 100% { box-shadow: 0 0 50px rgba(0,184,148,0.4); transform: scale(1); }
          50% { box-shadow: 0 0 80px rgba(0,184,148,0.6); transform: scale(1.05); }
        }
        .feature-bubble:hover {
          background: rgba(45,45,60,0.9) !important;
          border-color: rgba(255,255,255,0.4) !important;
          box-shadow: 0 0 40px rgba(124,111,255,0.5) !important;
          z-index: 100;
        }
      `}} />
    </div>
  );
}
