import { useState, useEffect, useCallback } from 'react';
import LeftPanel from './components/LeftPanel';
import ChatPanel from './components/ChatPanel';
import ReelsPanel from './components/ReelsPanel';
import LivePanel from './components/LivePanel';
import AIFeaturesPanel from './components/AIFeaturesPanel';
import GestureDetector from './components/GestureDetector';
import VideoCallModal from './components/VideoCallModal';
import StatusPanel from './components/StatusPanel';
import ContactInfoPanel from './components/ContactInfoPanel';
import SettingsPanel from './components/SettingsPanel';
import { MY_PROFILE, LANGUAGES, getLang } from './data/chatbucketData';
import './ChatBucket.css';

// ──────────────────────────────────────────────────────────────
// App.jsx — Master Orchestrator for all 25 Features
// ──────────────────────────────────────────────────────────────

function LanguagePickerModal({ currentLang, onSelect, onClose }) {
  const [search, setSearch] = useState('');
  const filtered = LANGUAGES.filter(l =>
    l.name.toLowerCase().includes(search.toLowerCase()) ||
    l.native.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 400, maxHeight: '70vh', background: 'var(--cb-surface)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 60px rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 2 }}>🌐 Choose Your Language</h3>
            <p style={{ fontSize: 12, color: 'var(--cb-text-muted)' }}>All messages will be shown in your language</p>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', color: '#fff', fontSize: 16 }}>✕</button>
        </div>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search languages..." autoFocus style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: 14, outline: 'none' }} />
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 12px' }} className="cb-scrollbar">
          {filtered.map(lang => (
            <button key={lang.code} onClick={() => { onSelect(lang.code); onClose(); }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '11px 12px', borderRadius: 12, border: 'none', background: currentLang === lang.code ? 'rgba(0,184,148,0.15)' : 'transparent', cursor: 'pointer', color: '#fff', textAlign: 'left', marginBottom: 2 }}
              onMouseEnter={e => { if (currentLang !== lang.code) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }} onMouseLeave={e => { if (currentLang !== lang.code) e.currentTarget.style.background = 'transparent'; }}>
              <span style={{ fontSize: 22 }}>{lang.flag}</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{lang.name}</div>
                <div style={{ fontSize: 12, color: 'var(--cb-text-muted)' }}>{lang.native}</div>
              </div>
              {currentLang === lang.code && <span style={{ marginLeft: 'auto', color: '#00b894', fontSize: 16 }}>✓</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Feature #17: Push notification simulation
function NotificationToast({ notification, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 5000); return () => clearTimeout(t); }, [onClose]);
  return (
    <div style={{ position: 'fixed', top: 16, right: 72, zIndex: 3500, background: 'var(--cb-surface)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 30px rgba(0,0,0,0.5)', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, minWidth: 300, maxWidth: 400, animation: 'fadeSlideIn 0.3s cubic-bezier(0.34,1.56,0.64,1)' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,#00b894,#0984e3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>🪣</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{notification.title}</div>
        <div style={{ fontSize: 12, color: 'var(--cb-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{notification.body}</div>
      </div>
      <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--cb-text-dim)', cursor: 'pointer', fontSize: 14 }}>✕</button>
    </div>
  );
}

// Feature #20: Login/Auth Screen
function LoginScreen({ onLogin }) {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('phone');
  const [loading, setLoading] = useState(false);

  const sendOtp = () => {
    if (!phone || phone.length < 10) return;
    setLoading(true);
    setTimeout(() => { setStep('otp'); setLoading(false); }, 1500);
  };

  const verifyOtp = () => {
    setLoading(true);
    setTimeout(() => { onLogin(); setLoading(false); }, 1200);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 5000, background: 'var(--cb-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 380, padding: 36, textAlign: 'center' }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🪣</div>
        <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 4 }}>
          <span style={{ background: 'linear-gradient(135deg,#00b894,#0984e3)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>ChatBucket</span>
        </h1>
        <p style={{ fontSize: 14, color: 'var(--cb-text-muted)', marginBottom: 30 }}>India's first AI multilingual platform</p>

        {step === 'phone' ? (
          <>
            <div style={{ position: 'relative', marginBottom: 16 }}>
              <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>🇮🇳 +91</div>
              <input value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="Enter phone number" style={{ width: '100%', padding: '14px 14px 14px 72px', borderRadius: 14, border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: 16, outline: 'none' }} />
            </div>
            <button onClick={sendOtp} disabled={loading || phone.length < 10} style={{ width: '100%', padding: 14, borderRadius: 14, border: 'none', background: phone.length >= 10 ? 'linear-gradient(135deg,#00b894,#0984e3)' : 'rgba(255,255,255,0.06)', color: phone.length >= 10 ? '#fff' : 'var(--cb-text-dim)', cursor: phone.length >= 10 ? 'pointer' : 'default', fontSize: 16, fontWeight: 700 }}>
              {loading ? '⏳ Sending OTP...' : 'Send OTP'}
            </button>
            <p style={{ fontSize: 12, color: 'var(--cb-text-dim)', marginTop: 16 }}>📱 Or scan QR code for instant login</p>
            <div style={{ width: 80, height: 80, margin: '12px auto', borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px dashed rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, color: 'var(--cb-text-dim)' }}>📷</div>
          </>
        ) : (
          <>
            <p style={{ fontSize: 13, color: 'var(--cb-text-muted)', marginBottom: 16 }}>OTP sent to +91 {phone}</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 20 }}>
              {[0, 1, 2, 3, 4, 5].map(i => (
                <input key={i} maxLength={1} value={otp[i] || ''} onChange={e => {
                  const v = e.target.value; const next = otp.split(''); next[i] = v; setOtp(next.join(''));
                  if (v && i < 5) { const inputs = e.target.parentElement.querySelectorAll('input'); inputs[i + 1]?.focus(); }
                }} style={{ width: 44, height: 52, borderRadius: 10, border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: 24, textAlign: 'center', outline: 'none', fontWeight: 700 }} />
              ))}
            </div>
            <button onClick={verifyOtp} disabled={loading || otp.length < 6} style={{ width: '100%', padding: 14, borderRadius: 14, border: 'none', background: otp.length >= 6 ? 'linear-gradient(135deg,#00b894,#0984e3)' : 'rgba(255,255,255,0.06)', color: otp.length >= 6 ? '#fff' : 'var(--cb-text-dim)', cursor: otp.length >= 6 ? 'pointer' : 'default', fontSize: 16, fontWeight: 700 }}>
              {loading ? '⏳ Verifying...' : 'Verify & Login'}
            </button>
            <button onClick={() => setStep('phone')} style={{ width: '100%', padding: 10, border: 'none', background: 'none', color: '#00b894', cursor: 'pointer', fontSize: 13, marginTop: 10 }}>← Change Number</button>
          </>
        )}

        <p style={{ fontSize: 11, color: 'var(--cb-text-dim)', marginTop: 24 }}>
          🔒 Your data is encrypted. By continuing, you agree to ChatBucket's Terms of Service.
        </p>
      </div>
    </div>
  );
}

function RightNavBar({ myLang, onLangClick, onGestureClick, onAIClick, onSettingsClick, showAI }) {
  return (
    <div style={{ position: 'fixed', right: 0, top: 0, bottom: 0, width: 56, background: 'var(--cb-surface)', borderLeft: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '14px 0', gap: 4, zIndex: 90 }}>
      <div style={{ width: 36, height: 36, borderRadius: '50%', background: MY_PROFILE.avatarBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, marginBottom: 12, cursor: 'pointer', boxShadow: '0 0 0 2px rgba(0,184,148,0.4)' }} onClick={onSettingsClick}>{MY_PROFILE.avatar}</div>

      {[
        { id: 'lang', icon: getLang(myLang).flag, label: 'Language', action: onLangClick },
        { id: 'settings', icon: '⚙️', label: 'Settings', action: onSettingsClick },
      ].map(btn => (
        <button key={btn.id} onClick={btn.action} title={btn.label} style={{ width: 44, height: 44, borderRadius: 14, border: 'none', background: btn.active ? 'rgba(0,184,148,0.15)' : 'rgba(255,255,255,0.05)', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, color: btn.active ? '#00b894' : 'var(--cb-text-muted)', fontSize: 20, transition: 'all 0.18s', marginBottom: 2 }}
          onMouseEnter={e => { if (!btn.active) { e.currentTarget.style.background = 'rgba(0,184,148,0.15)'; e.currentTarget.style.color = '#00b894'; } }}
          onMouseLeave={e => { if (!btn.active) { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'var(--cb-text-muted)'; } }}>
          {btn.icon}
          <span style={{ fontSize: 8 }}>{btn.label}</span>
        </button>
      ))}

      <div style={{ flex: 1 }} />
      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(0,184,148,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: '#00b894' }}>🌙</div>
    </div>
  );
}

function OnboardingBanner() {
  const [dismissed, setDismissed] = useState(() => !!localStorage.getItem('cb_onboarded'));
  if (dismissed) return null;
  return (
    <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 1000, background: 'linear-gradient(135deg,#00b894,#0984e3)', borderRadius: 20, padding: '14px 24px', boxShadow: '0 8px 30px rgba(0,184,148,0.4)', display: 'flex', alignItems: 'center', gap: 16, minWidth: 420, maxWidth: 560, animation: 'slideUp 0.5s cubic-bezier(0.34,1.56,0.64,1)' }}>
      <div style={{ fontSize: 32 }}>🪣</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, color: '#fff', marginBottom: 3 }}>Welcome to ChatBucket!</div>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>India's first AI multilingual platform. 25 features loaded! 🌐</div>
      </div>
      <button onClick={() => { setDismissed(true); localStorage.setItem('cb_onboarded', '1'); }} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10, padding: '6px 14px', color: '#fff', cursor: 'pointer', fontWeight: 700 }}>Got it!</button>
    </div>
  );
}

export default function App() {
  // Feature #20: Auth state - set to true to bypass login screen
  const [loggedIn, setLoggedIn] = useState(true);
  const [activeTab, setActiveTab] = useState('chats');
  const [activeChat, setActiveChat] = useState(null);
  const [myLang, setMyLang] = useState(() => localStorage.getItem('cb_lang') || 'en');
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [showGesture, setShowGesture] = useState(false);
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [videoCallContact, setVideoCallContact] = useState(null);
  const [showContactInfo, setShowContactInfo] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [chatWallpaper, setChatWallpaper] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [myProfile, setMyProfile] = useState(MY_PROFILE);

  // Feature #22: Theme switching
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'amoled') {
      document.documentElement.style.setProperty('--cb-bg', '#000000');
      document.documentElement.style.setProperty('--cb-left-bg', '#050505');
      document.documentElement.style.setProperty('--cb-surface', '#0a0a0a');
      document.documentElement.style.setProperty('--cb-chat-bg', '#000000');
    } else if (theme === 'light') {
      document.documentElement.style.setProperty('--cb-bg', '#f0f2f5');
      document.documentElement.style.setProperty('--cb-left-bg', '#ffffff');
      document.documentElement.style.setProperty('--cb-surface', '#ffffff');
      document.documentElement.style.setProperty('--cb-chat-bg', '#efeae2');
      document.documentElement.style.setProperty('--cb-text-primary', '#111b21');
      document.documentElement.style.setProperty('--cb-text-muted', '#667781');
    } else if (theme === 'midnight') {
      document.documentElement.style.setProperty('--cb-bg', '#0a0a1e');
      document.documentElement.style.setProperty('--cb-left-bg', '#0c0c22');
      document.documentElement.style.setProperty('--cb-surface', '#12122a');
      document.documentElement.style.setProperty('--cb-chat-bg', '#0a0a1e');
    } else {
      document.documentElement.style.setProperty('--cb-bg', '#0d1117');
      document.documentElement.style.setProperty('--cb-left-bg', '#111318');
      document.documentElement.style.setProperty('--cb-surface', '#161b22');
      document.documentElement.style.setProperty('--cb-chat-bg', '#0d1117');
      document.documentElement.style.setProperty('--cb-text-primary', '#f0f6fc');
      document.documentElement.style.setProperty('--cb-text-muted', '#7d8590');
    }
  }, [theme]);

  useEffect(() => { localStorage.setItem('cb_lang', myLang); }, [myLang]);

  // Feature #17: Simulated push notifications
  useEffect(() => {
    if (!loggedIn) return;
    const names = ['Priya Sharma', 'Arjun Reddy', 'Aiko Tanaka'];
    const msgs = ['sent you a message 💬', 'shared a photo 📷', 'started a live stream 🔴', 'posted a status update ⭕'];
    const t = setInterval(() => {
      if (Math.random() > 0.7) {
        const notif = {
          id: Date.now(),
          title: names[Math.floor(Math.random() * names.length)],
          body: msgs[Math.floor(Math.random() * msgs.length)],
        };
        setNotifications(prev => [...prev, notif]);
      }
    }, 15000);
    return () => clearInterval(t);
  }, [loggedIn]);

  const handleLogin = useCallback(() => {
    localStorage.setItem('cb_auth', '1');
    setLoggedIn(true);
  }, []);

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
    setShowAIPanel(false);
    if (['reels', 'live', 'status'].includes(tab)) setActiveChat(null);
  }, []);

  const handleGestureDetected = useCallback((text) => {
    setShowGesture(false);
    alert(`Gesture detected!\nSending: "${text}"`);
  }, []);

  // Feature #20: Auth gate
  if (!loggedIn) return <LoginScreen onLogin={handleLogin} />;

  return (
    <div className="cb-app">
      {/* Left Panel */}
      <LeftPanel
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        activeChat={activeChat}
        setActiveChat={setActiveChat}
        myProfile={myProfile}
        onNewChat={() => {}}
      />

      {/* Center / Main Content */}
      <div className="cb-center">
        {activeTab === 'reels' ? (
          <ReelsPanel />
        ) : activeTab === 'live' ? (
          <LivePanel />
        ) : activeTab === 'status' ? (
          <StatusPanel />
        ) : showAIPanel ? (
          <AIFeaturesPanel />
        ) : (
          <ChatPanel
            activeChat={activeChat}
            myLang={myLang}
            onLanguageChange={setMyLang}
            onVideoCall={setVideoCallContact}
            onShowContactInfo={setShowContactInfo}
            wallpaper={chatWallpaper}
            onAIClick={() => setShowAIPanel(v => !v)}
            onGestureClick={() => setShowGesture(true)}
          />
        )}
      </div>

      {/* Right Icon Bar */}
      <RightNavBar
        myLang={myLang}
        onLangClick={() => setShowLangPicker(true)}
        onGestureClick={() => setShowGesture(true)}
        onAIClick={() => setShowAIPanel(v => !v)}
        onSettingsClick={() => setShowSettings(true)}
        showAI={showAIPanel}
      />

      {/* Feature #25: Contact Info Panel */}
      {showContactInfo && (
        <ContactInfoPanel
          contact={showContactInfo}
          onClose={() => setShowContactInfo(null)}
          wallpaper={chatWallpaper}
          onWallpaperChange={setChatWallpaper}
        />
      )}

      {/* Modals */}
      {showLangPicker && <LanguagePickerModal currentLang={myLang} onSelect={setMyLang} onClose={() => setShowLangPicker(false)} />}
      {showGesture && <GestureDetector onGestureDetected={handleGestureDetected} onClose={() => setShowGesture(false)} />}

      {/* Feature #2: Video Call */}
      {videoCallContact && <VideoCallModal contact={videoCallContact} myLang={myLang} onClose={() => setVideoCallContact(null)} />}

      {/* Feature #22: Settings with theme/notifications/PWA */}
      {showSettings && <SettingsPanel theme={theme} setTheme={setTheme} onClose={() => setShowSettings(false)} myProfile={myProfile} onProfileUpdate={setMyProfile} myLang={myLang} onLangChange={setMyLang} />}

      {/* Feature #17: Push Notifications */}
      {notifications.slice(-1).map(n => <NotificationToast key={n.id} notification={n} onClose={() => setNotifications(prev => prev.filter(x => x.id !== n.id))} />)}

      {/* Onboarding */}
      <OnboardingBanner />
    </div>
  );
}
