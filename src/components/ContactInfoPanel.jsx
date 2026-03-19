import { useState } from 'react';
import { getLang, CONTACTS, LANGUAGES } from '../data/chatbucketData';

// Feature #25: Contact Info Panel (slide-in from right)
// Feature #23: Chat Wallpaper selector
// Feature #15: Message Scheduling 
// Feature #18: E2E Encryption display
export default function ContactInfoPanel({ contact, onClose, wallpaper, onWallpaperChange }) {
  const [activeSection, setActiveSection] = useState(null);
  const lang = getLang(contact.language);

  const WALLPAPERS = [
    { id: 'none', bg: 'transparent', label: 'Default' },
    { id: 'stars', bg: 'radial-gradient(circle, rgba(0,184,148,0.03) 1px, transparent 1px)', label: 'Stars' },
    { id: 'gradient1', bg: 'linear-gradient(135deg, rgba(0,184,148,0.05), rgba(9,132,227,0.05))', label: 'Teal' },
    { id: 'gradient2', bg: 'linear-gradient(135deg, rgba(108,92,231,0.05), rgba(162,155,254,0.05))', label: 'Purple' },
    { id: 'gradient3', bg: 'linear-gradient(135deg, rgba(253,203,110,0.05), rgba(225,112,85,0.05))', label: 'Warm' },
    { id: 'dark', bg: '#0a0a0f', label: 'AMOLED' },
    { id: 'mesh', bg: 'radial-gradient(ellipse at 30% 20%, rgba(0,184,148,0.06) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(9,132,227,0.06) 0%, transparent 50%)', label: 'Mesh' },
  ];

  const SHARED_MEDIA = [
    { type: 'photo', icon: '🖼️', count: 23 },
    { type: 'video', icon: '🎬', count: 8 },
    { type: 'docs', icon: '📄', count: 12 },
    { type: 'links', icon: '🔗', count: 34 },
    { type: 'voice', icon: '🎙️', count: 15 },
  ];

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
      {activeSection === id && <div style={{ padding: '0 20px 14px' }}>{children}</div>}
    </div>
  );

  return (
    <div style={{ position: 'fixed', top: 0, right: 56, bottom: 0, width: 340, background: 'var(--cb-surface)', borderLeft: '1px solid rgba(255,255,255,0.06)', zIndex: 50, display: 'flex', flexDirection: 'column', boxShadow: '-8px 0 30px rgba(0,0,0,0.4)', animation: 'slideInRight 0.3s ease' }}>
      {/* Header */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--cb-text-muted)', cursor: 'pointer', fontSize: 18 }}>←</button>
        <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--cb-text-primary)' }}>Contact Info</span>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }} className="cb-scrollbar">
        {/* Avatar & Name */}
        <div style={{ padding: '24px 20px', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: contact.avatarBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, margin: '0 auto 12px', boxShadow: '0 4px 20px rgba(0,0,0,0.4)' }}>{contact.avatar}</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#fff', marginBottom: 2 }}>{contact.name}</div>
          <div style={{ fontSize: 13, color: 'var(--cb-text-muted)' }}>{contact.phone || '+91 XXXXX XXXXX'}</div>
          <div style={{ marginTop: 8, display: 'flex', justifyContent: 'center', gap: 6 }}>
            <span style={{ background: 'rgba(0,184,148,0.1)', border: '1px solid rgba(0,184,148,0.2)', borderRadius: 20, padding: '3px 10px', fontSize: 11, color: '#00b894', fontWeight: 600 }}>{lang.flag} {lang.name}</span>
            {contact.isOnline && <span style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 20, padding: '3px 10px', fontSize: 11, color: '#22c55e', fontWeight: 600 }}>● Online</span>}
          </div>
        </div>

        {/* About */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ fontSize: 11, color: 'var(--cb-text-muted)', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase' }}>About</div>
          <div style={{ fontSize: 14, color: 'var(--cb-text-primary)' }}>{contact.status || contact.about || 'Hey there! I am using ChatBucket'}</div>
        </div>

        {/* E2E Encryption - Feature #18 */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(0,184,148,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🔒</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>Encryption</div>
              <div style={{ fontSize: 12, color: '#00b894' }}>Messages are end-to-end encrypted</div>
            </div>
          </div>
          <div style={{ marginTop: 10, padding: '10px 14px', background: 'rgba(0,184,148,0.06)', borderRadius: 12, border: '1px solid rgba(0,184,148,0.15)' }}>
            <div style={{ fontSize: 10, color: 'var(--cb-text-muted)', marginBottom: 4 }}>SECURITY CODE</div>
            <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#00b894', letterSpacing: 2, wordBreak: 'break-all' }}>
              48271 39582 67194 52738 91463 28517
            </div>
          </div>
        </div>

        {/* Shared Media */}
        <Section title="Shared Media" icon="📁" id="media">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {SHARED_MEDIA.map(m => (
              <div key={m.type} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: '12px 10px', textAlign: 'center' }}>
                <div style={{ fontSize: 22, marginBottom: 4 }}>{m.icon}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>{m.count}</div>
                <div style={{ fontSize: 10, color: 'var(--cb-text-muted)', textTransform: 'capitalize' }}>{m.type}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* Chat Wallpaper - Feature #23 */}
        <Section title="Chat Wallpaper" icon="🎨" id="wallpaper">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {WALLPAPERS.map(w => (
              <div key={w.id} onClick={() => onWallpaperChange?.(w.bg)} style={{ height: 50, borderRadius: 10, background: w.bg || 'var(--cb-bg)', border: wallpaper === w.bg ? '2px solid #00b894' : '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}>
                <div style={{ fontSize: 8, padding: 4, color: 'var(--cb-text-muted)', textAlign: 'center', marginTop: 16 }}>{w.label}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* Starred Messages */}
        <Section title="Starred Messages" icon="⭐" id="starred">
          <div style={{ fontSize: 13, color: 'var(--cb-text-muted)', padding: '8px 0' }}>No starred messages yet</div>
        </Section>

        {/* Mutual Groups */}
        <Section title="Mutual Groups" icon="👥" id="groups">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {['Tech Founders India 🚀', 'AI & ML Research 🤖'].map(g => (
              <div key={g} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(0,184,148,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>👥</div>
                <span style={{ fontSize: 13, color: '#fff' }}>{g}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Language Preferences */}
        <Section title="Language Settings" icon="🌐" id="lang">
          <div style={{ fontSize: 13, color: 'var(--cb-text-muted)', marginBottom: 8 }}>
            Messages from {contact.name} are in <strong style={{ color: '#00b894' }}>{lang.flag} {lang.name}</strong> and auto-translated to your language.
          </div>
          <div style={{ background: 'rgba(0,184,148,0.06)', borderRadius: 10, padding: '10px 14px', border: '1px solid rgba(0,184,148,0.15)' }}>
            <div style={{ fontSize: 11, color: '#00b894', fontWeight: 700, marginBottom: 4 }}>TRANSLATION PAIR</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#fff' }}>
              {lang.flag} {lang.name} <span style={{ color: '#00b894' }}>⇄</span> 🇬🇧 English
            </div>
          </div>
        </Section>

        {/* Notification Settings */}
        <Section title="Notifications" icon="🔔" id="notif">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[{ label: 'Mute Notifications', state: false }, { label: 'Custom Tone', state: false }, { label: 'Show Media in Gallery', state: true }].map(n => (
              <div key={n.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0' }}>
                <span style={{ fontSize: 13, color: 'var(--cb-text-primary)' }}>{n.label}</span>
                <div style={{ width: 40, height: 22, borderRadius: 11, background: n.state ? 'rgba(0,184,148,0.7)' : 'rgba(255,255,255,0.1)', cursor: 'pointer', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: 2, left: n.state ? 20 : 2, width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }} />
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Danger zone */}
        <div style={{ padding: '14px 20px' }}>
          {[{ icon: '🚫', label: 'Block', color: '#e74c3c' }, { icon: '👎', label: 'Report', color: '#e74c3c' }, { icon: '🗑️', label: 'Delete Chat', color: '#e74c3c' }].map(a => (
            <button key={a.label} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '10px 12px', border: 'none', background: 'transparent', color: a.color, cursor: 'pointer', fontSize: 14, borderRadius: 10, marginBottom: 2 }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(231,76,60,0.08)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <span style={{ fontSize: 16 }}>{a.icon}</span> {a.label} {contact.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
