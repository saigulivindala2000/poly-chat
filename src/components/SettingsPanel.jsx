import { useState } from 'react';
import { getLang, LANGUAGES } from '../data/chatbucketData';

// Feature #22: Dark/Light/AMOLED Theme Toggle
// Feature #17: Push Notification settings
// Feature #19: PWA settings
// Feature #20: Auth / Profile settings
export default function SettingsPanel({ theme, setTheme, onClose, myProfile, onProfileUpdate, myLang, onLangChange }) {
  const [activeSection, setActiveSection] = useState(null);
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [previewEnabled, setPreviewEnabled] = useState(true);
  const [pwaInstalled, setPwaInstalled] = useState(false);
  const [accentColor, setAccentColor] = useState('#00b894');
  const [editName, setEditName] = useState(false);
  const [nameInput, setNameInput] = useState(myProfile?.name || 'You');
  const [fontSize, setFontSize] = useState('medium');

  const THEMES = [
    { id: 'dark', label: 'Dark', icon: '🌙', bg: '#0d1117', desc: 'Default dark theme' },
    { id: 'light', label: 'Light', icon: '☀️', bg: '#f8f9fc', desc: 'Light & bright' },
    { id: 'amoled', label: 'AMOLED', icon: '⬛', bg: '#000000', desc: 'Pure black for OLED' },
    { id: 'midnight', label: 'Midnight', icon: '🌌', bg: '#0a0a1e', desc: 'Deep midnight blue' },
  ];

  const ACCENTS = ['#00b894', '#0984e3', '#6c5ce7', '#e91e63', '#fd7043', '#fdcb6e', '#00cec9', '#ff6b6b'];

  const Section = ({ title, icon, children, id }) => (
    <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <div onClick={() => setActiveSection(activeSection === id ? null : id)} style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 16 }}>{icon}</span>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--cb-text-primary)' }}>{title}</span>
        </div>
        <span style={{ color: 'var(--cb-text-dim)', fontSize: 14, transform: activeSection === id ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }}>▸</span>
      </div>
      {activeSection === id && <div style={{ padding: '0 20px 16px' }}>{children}</div>}
    </div>
  );

  const Toggle = ({ label, value, onChange }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0' }}>
      <span style={{ fontSize: 13, color: 'var(--cb-text-primary)' }}>{label}</span>
      <div onClick={() => onChange(!value)} style={{ width: 44, height: 24, borderRadius: 12, background: value ? 'rgba(0,184,148,0.7)' : 'rgba(255,255,255,0.1)', cursor: 'pointer', position: 'relative', transition: 'background 0.2s' }}>
        <div style={{ position: 'absolute', top: 2, left: value ? 22 : 2, width: 20, height: 20, borderRadius: '50%', background: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }} />
      </div>
    </div>
  );

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2500, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 440, maxHeight: '85vh', background: 'var(--cb-surface)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 60px rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
          <h3 style={{ fontSize: 20, fontWeight: 800, color: '#fff' }}>⚙️ Settings</h3>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '50%', width: 34, height: 34, cursor: 'pointer', color: '#fff', fontSize: 16 }}>✕</button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }} className="cb-scrollbar">
          {/* Profile - Feature #20 */}
          <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg,#00b894,#0984e3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, boxShadow: '0 0 0 3px rgba(0,184,148,0.3)' }}>🧑🏽</div>
              <div style={{ flex: 1 }}>
                {editName ? (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input value={nameInput} onChange={e => setNameInput(e.target.value)} autoFocus style={{ flex: 1, padding: '6px 10px', borderRadius: 8, border: '1px solid rgba(0,184,148,0.4)', background: 'transparent', color: '#fff', fontSize: 16, outline: 'none' }} />
                    <button onClick={() => { onProfileUpdate?.({ name: nameInput }); setEditName(false); }} style={{ background: 'rgba(0,184,148,0.3)', border: 'none', borderRadius: 8, padding: '4px 12px', color: '#00b894', cursor: 'pointer' }}>✓</button>
                  </div>
                ) : (
                  <div onClick={() => setEditName(true)} style={{ fontSize: 18, fontWeight: 700, color: '#fff', cursor: 'pointer' }}>{nameInput} ✏️</div>
                )}
                <div style={{ fontSize: 12, color: 'var(--cb-text-muted)', marginTop: 2 }}>+91 90000 00000</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 12, color: '#00b894', fontWeight: 700 }}>QR Login</div>
                <div style={{ fontSize: 28, cursor: 'pointer' }}>📱</div>
              </div>
            </div>
          </div>

          {/* Theme - Feature #22 */}
          <Section title="Theme & Appearance" icon="🎨" id="theme">
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--cb-text-muted)', fontWeight: 600, marginBottom: 8 }}>THEME</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                {THEMES.map(t => (
                  <div key={t.id} onClick={() => setTheme(t.id)} style={{ textAlign: 'center', cursor: 'pointer', padding: '10px 6px', borderRadius: 12, border: theme === t.id ? '2px solid #00b894' : '1px solid rgba(255,255,255,0.08)', background: theme === t.id ? 'rgba(0,184,148,0.08)' : 'transparent' }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: t.bg, margin: '0 auto 6px', border: '2px solid rgba(255,255,255,0.15)' }} />
                    <div style={{ fontSize: 14 }}>{t.icon}</div>
                    <div style={{ fontSize: 11, color: theme === t.id ? '#00b894' : 'var(--cb-text-muted)', fontWeight: 600, marginTop: 2 }}>{t.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--cb-text-muted)', fontWeight: 600, marginBottom: 8 }}>ACCENT COLOR</div>
              <div style={{ display: 'flex', gap: 6 }}>
                {ACCENTS.map(c => (
                  <div key={c} onClick={() => {}} style={{ width: 28, height: 28, borderRadius: '50%', background: c, cursor: 'pointer', border: accentColor === c ? '3px solid #fff' : '2px solid transparent' }} />
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--cb-text-muted)', fontWeight: 600, marginBottom: 8 }}>FONT SIZE</div>
              <div style={{ display: 'flex', gap: 8 }}>
                {['small', 'medium', 'large'].map(s => (
                  <button key={s} onClick={() => setFontSize(s)} style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: fontSize === s ? '1px solid rgba(0,184,148,0.4)' : '1px solid rgba(255,255,255,0.08)', background: fontSize === s ? 'rgba(0,184,148,0.1)' : 'transparent', color: fontSize === s ? '#00b894' : 'var(--cb-text-muted)', cursor: 'pointer', fontSize: s === 'small' ? 11 : s === 'large' ? 15 : 13, fontWeight: 600, textTransform: 'capitalize' }}>{s}</button>
                ))}
              </div>
            </div>
          </Section>

          {/* Notifications - Feature #17 */}
          <Section title="Notifications" icon="🔔" id="notif">
            <Toggle label="Enable Notifications" value={notifEnabled} onChange={setNotifEnabled} />
            <Toggle label="Sounds" value={soundEnabled} onChange={setSoundEnabled} />
            <Toggle label="Message Preview" value={previewEnabled} onChange={setPreviewEnabled} />
            <div style={{ marginTop: 8, padding: '10px 14px', background: 'rgba(0,184,148,0.06)', borderRadius: 10, border: '1px solid rgba(0,184,148,0.15)', fontSize: 12, color: 'var(--cb-text-muted)' }}>
              💡 Translated previews show messages in your language
            </div>
          </Section>

          {/* Language */}
          <Section title="Language" icon="🌐" id="language">
            <div style={{ fontSize: 13, color: 'var(--cb-text-muted)', marginBottom: 10 }}>App & translation language</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6, maxHeight: 200, overflowY: 'auto' }} className="cb-scrollbar">
              {LANGUAGES.slice(0, 12).map(l => (
                <button key={l.code} onClick={() => onLangChange?.(l.code)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 10, border: myLang === l.code ? '1px solid rgba(0,184,148,0.4)' : '1px solid rgba(255,255,255,0.06)', background: myLang === l.code ? 'rgba(0,184,148,0.1)' : 'transparent', color: myLang === l.code ? '#00b894' : 'var(--cb-text-primary)', cursor: 'pointer', fontSize: 12, textAlign: 'left' }}>
                  <span style={{ fontSize: 16 }}>{l.flag}</span>
                  <span style={{ fontWeight: 600 }}>{l.name}</span>
                </button>
              ))}
            </div>
          </Section>

          {/* Privacy & Security - Feature #18 */}
          <Section title="Privacy & Security" icon="🔒" id="privacy">
            <Toggle label="End-to-End Encryption" value={true} onChange={() => {}} />
            <Toggle label="Two-Step Verification" value={false} onChange={() => {}} />
            <Toggle label="Fingerprint Lock" value={false} onChange={() => {}} />
            <Toggle label="Show Read Receipts" value={true} onChange={() => {}} />
            <div style={{ marginTop: 8, padding: '10px 14px', background: 'rgba(0,184,148,0.06)', borderRadius: 10, border: '1px solid rgba(0,184,148,0.15)', fontSize: 12, color: '#00b894' }}>
              🔒 All messages & calls are end-to-end encrypted. No one outside of this chat, not even ChatBucket, can read or listen to them.
            </div>
          </Section>

          {/* Data & Storage */}
          <Section title="Storage & Data" icon="💾" id="storage">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[{ label: 'Messages', size: '24 MB', icon: '💬' }, { label: 'Media', size: '156 MB', icon: '📷' }, { label: 'Voice', size: '42 MB', icon: '🎙️' }, { label: 'Cache', size: '18 MB', icon: '🗂️' }].map(d => (
                <div key={d.label} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: '10px 12px', textAlign: 'center' }}>
                  <div style={{ fontSize: 20, marginBottom: 4 }}>{d.icon}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>{d.size}</div>
                  <div style={{ fontSize: 10, color: 'var(--cb-text-muted)' }}>{d.label}</div>
                </div>
              ))}
            </div>
          </Section>

          {/* PWA Install - Feature #19 */}
          <Section title="Install App" icon="📲" id="pwa">
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>📱</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 4 }}>Install ChatBucket</div>
              <div style={{ fontSize: 12, color: 'var(--cb-text-muted)', marginBottom: 12 }}>Add to home screen for the best experience</div>
              <button onClick={() => setPwaInstalled(true)} style={{ padding: '10px 24px', borderRadius: 14, border: 'none', background: pwaInstalled ? 'rgba(0,184,148,0.15)' : 'linear-gradient(135deg,#00b894,#0984e3)', color: pwaInstalled ? '#00b894' : '#fff', cursor: 'pointer', fontSize: 14, fontWeight: 700 }}>
                {pwaInstalled ? '✓ Installed' : '📲 Install PWA'}
              </button>
            </div>
          </Section>

          {/* About */}
          <div style={{ padding: '20px', textAlign: 'center' }}>
            <div style={{ fontSize: 28 }}>🪣</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginTop: 4 }}>ChatBucket v2.0</div>
            <div style={{ fontSize: 12, color: 'var(--cb-text-muted)' }}>India's first AI multilingual platform</div>
            <div style={{ fontSize: 11, color: 'var(--cb-text-dim)', marginTop: 4 }}>© 2026 ChatBucket. All rights reserved.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
