import { useState, useMemo } from 'react';
import { CONTACTS, GROUP_CHATS, CHANNELS, getLang } from '../data/chatbucketData';

const NAV_TABS = [
  { id: 'chats', label: 'Chats', icon: '💬' },
  { id: 'status', label: 'Status', icon: '⭕' },
  { id: 'communities', label: 'Groups', icon: '👥' },
  { id: 'channels', label: 'Channels', icon: '📢' },
  { id: 'reels', label: 'Reels', icon: '🎬' },
  { id: 'live', label: 'Live', icon: '🔴' },
];

function Avatar({ person, size = 46 }) {
  return (
    <div
      style={{
        width: size, height: size, borderRadius: '50%',
        background: person.avatarBg || 'linear-gradient(135deg,#00b894,#0984e3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: size * 0.48, flexShrink: 0, position: 'relative',
        boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
      }}
    >
      {person.avatar || person.name?.[0] || '?'}
    </div>
  );
}

function OnlineBadge({ isOnline }) {
  return isOnline ? (
    <div style={{
      position: 'absolute', bottom: 0, right: 0,
      width: 13, height: 13, borderRadius: '50%',
      background: '#00b894', border: '2.5px solid var(--cb-left-bg)',
      boxShadow: '0 0 8px rgba(0,184,148,0.6)',
    }} />
  ) : null;
}

function UnreadBadge({ count }) {
  if (!count) return null;
  return (
    <div style={{
      background: 'linear-gradient(135deg,#00b894,#0984e3)',
      color: '#fff', borderRadius: 10, fontSize: 11, fontWeight: 700,
      padding: '2px 7px', minWidth: 20, textAlign: 'center', flexShrink: 0,
    }}>
      {count > 99 ? '99+' : count}
    </div>
  );
}

function ChatListItem({ item, isActive, onClick, type = 'contact' }) {
  const isContact = type === 'contact';
  const isGroup = type === 'group';
  const lang = isContact ? getLang(item.language) : null;

  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '11px 16px', cursor: 'pointer', borderRadius: 12,
        background: isActive ? 'rgba(0,184,148,0.15)' : 'transparent',
        border: isActive ? '1px solid rgba(0,184,148,0.3)' : '1px solid transparent',
        transition: 'all 0.18s ease', marginBottom: 2,
      }}
      onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
      onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
    >
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <Avatar person={item} size={46} />
        {isContact && <OnlineBadge isOnline={item.isOnline} />}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
          <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--cb-text-primary)', display: 'flex', alignItems: 'center', gap: 5 }}>
            {item.name}
            {item.verified && <span style={{ fontSize: 12 }}>✓</span>}
            {isContact && lang && <span style={{ fontSize: 11 }}>{lang.flag}</span>}
          </span>
          <span style={{ fontSize: 11, color: 'var(--cb-text-muted)', flexShrink: 0 }}>
            {isContact ? item.lastMessage?.time : (isGroup ? item.lastMessage?.time : item.lastPost?.time)}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{
            fontSize: 13, color: 'var(--cb-text-muted)',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            maxWidth: '85%',
          }}>
            {isContact && (item.lastMessage?.fromMe ? '✓ ' : '')}
            {isContact ? item.lastMessage?.text : (isGroup ? item.lastMessage?.text : item.lastPost?.text)}
          </span>
          <UnreadBadge count={item.unread} />
        </div>
      </div>
    </div>
  );
}

function SearchBar({ value, onChange }) {
  return (
    <div style={{ padding: '8px 16px', position: 'relative' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        background: 'rgba(255,255,255,0.06)', borderRadius: 24,
        padding: '10px 16px', border: '1px solid rgba(255,255,255,0.08)',
      }}>
        <span style={{ fontSize: 14, color: 'var(--cb-text-muted)' }}>🔍</span>
        <input
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="Search or start new chat"
          style={{
            border: 'none', background: 'transparent', flex: 1,
            color: 'var(--cb-text-primary)', fontSize: 14, outline: 'none',
          }}
        />
        {value && (
          <button onClick={() => onChange('')} style={{ background: 'none', border: 'none', color: 'var(--cb-text-muted)', cursor: 'pointer', fontSize: 14 }}>✕</button>
        )}
      </div>
    </div>
  );
}

export default function LeftPanel({ activeTab, setActiveTab, activeChat, setActiveChat, myProfile, onNewChat }) {
  const [search, setSearch] = useState('');

  const filteredContacts = useMemo(() => {
    if (!search) return CONTACTS;
    const q = search.toLowerCase();
    return CONTACTS.filter(c => c.name.toLowerCase().includes(q) || c.lastMessage?.text?.toLowerCase().includes(q));
  }, [search]);

  const filteredGroups = useMemo(() => {
    if (!search) return GROUP_CHATS;
    const q = search.toLowerCase();
    return GROUP_CHATS.filter(g => g.name.toLowerCase().includes(q));
  }, [search]);

  const filteredChannels = useMemo(() => {
    if (!search) return CHANNELS;
    const q = search.toLowerCase();
    return CHANNELS.filter(c => c.name.toLowerCase().includes(q));
  }, [search]);

  return (
    <aside className="cb-left-panel">
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 42, height: 42, borderRadius: '50%',
            background: myProfile.avatarBg, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: 20, cursor: 'pointer',
            boxShadow: '0 0 0 2px rgba(0,184,148,0.4)',
          }}>
            {myProfile.avatar}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{
            background: 'linear-gradient(135deg,#00b894,#0984e3)',
            borderRadius: 8, padding: '4px 10px',
            fontSize: 11, fontWeight: 700, color: '#fff', letterSpacing: 0.5,
          }}>
            🪣 ChatBucket
          </div>
          <button
            onClick={onNewChat}
            title="New chat"
            style={{
              width: 36, height: 36, borderRadius: '50%', border: 'none',
              background: 'rgba(0,184,148,0.15)', color: '#00b894',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, transition: 'all 0.2s',
            }}
          >
            ✏️
          </button>
        </div>
      </div>

      {/* Status bar — MyStatus */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)',
        background: 'rgba(0,184,148,0.04)',
      }}>
        <div style={{ position: 'relative' }}>
          <div style={{
            width: 46, height: 46, borderRadius: '50%',
            background: myProfile.avatarBg, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: 22,
            border: '2px solid rgba(255,255,255,0.1)',
          }}>
            {myProfile.avatar}
          </div>
          <div style={{
            position: 'absolute', bottom: -2, right: -2,
            width: 18, height: 18, borderRadius: '50%',
            background: 'linear-gradient(135deg,#00b894,#0984e3)',
            border: '2px solid var(--cb-left-bg)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, color: '#fff', fontWeight: 700,
          }}>+</div>
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--cb-text-primary)' }}>My Status</div>
          <div style={{ fontSize: 12, color: 'var(--cb-text-muted)' }}>Tap to add status update</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', padding: '0 4px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        overflowX: 'auto', gap: 2,
      }} className="cb-no-scrollbar">
        {NAV_TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              flex: 1, minWidth: 44, padding: '10px 4px',
              border: 'none', background: 'none', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
              borderBottom: activeTab === tab.id ? '2px solid #00b894' : '2px solid transparent',
              color: activeTab === tab.id ? '#00b894' : 'var(--cb-text-muted)',
              fontSize: 10, fontWeight: activeTab === tab.id ? 700 : 400,
              transition: 'all 0.18s',
            }}
          >
            <span style={{ fontSize: 16 }}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search */}
      {(activeTab === 'chats' || activeTab === 'communities' || activeTab === 'channels') && (
        <SearchBar value={search} onChange={setSearch} />
      )}

      {/* List content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 8px 8px' }} className="cb-scrollbar">

        {/* CHATS TAB */}
        {activeTab === 'chats' && (
          <>
            {filteredContacts.length === 0 && (
              <div style={{ textAlign: 'center', padding: 32, color: 'var(--cb-text-muted)' }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>🔍</div>
                <div>No chats found</div>
              </div>
            )}
            {filteredContacts.map(contact => (
              <ChatListItem
                key={contact.id}
                item={contact}
                isActive={activeChat?.type === 'contact' && activeChat?.id === contact.id}
                onClick={() => setActiveChat({ type: 'contact', id: contact.id, data: contact })}
                type="contact"
              />
            ))}
          </>
        )}

        {/* STATUS tab */}
        {activeTab === 'status' && (
          <div style={{ padding: '8px 0' }}>
            <div style={{ padding: '4px 8px 10px', fontSize: 11, fontWeight: 700, color: 'var(--cb-text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>
              Recent Updates
            </div>
            {CONTACTS.filter(c => c.isOnline).map(c => (
              <div key={c.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 8px', cursor: 'pointer', borderRadius: 12,
              }}>
                <div style={{
                  width: 52, height: 52, borderRadius: '50%',
                  background: c.avatarBg, border: '3px solid #00b894',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 24, flexShrink: 0,
                  boxShadow: '0 0 12px rgba(0,184,148,0.4)',
                }}>
                  {c.avatar}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--cb-text-primary)' }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--cb-text-muted)' }}>Today, {c.lastMessage?.time}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* GROUPS TAB */}
        {activeTab === 'communities' && (
          <>
            {filteredGroups.map(group => (
              <ChatListItem
                key={group.id}
                item={group}
                isActive={activeChat?.type === 'group' && activeChat?.id === group.id}
                onClick={() => setActiveChat({ type: 'group', id: group.id, data: group })}
                type="group"
              />
            ))}
            <div style={{
              margin: '12px 8px', padding: '14px 16px',
              background: 'rgba(0,184,148,0.08)', borderRadius: 14,
              border: '1px dashed rgba(0,184,148,0.3)', cursor: 'pointer',
              textAlign: 'center', color: '#00b894', fontSize: 13, fontWeight: 600,
            }}>
              + New Group Community
            </div>
          </>
        )}

        {/* CHANNELS TAB */}
        {activeTab === 'channels' && (
          <>
            {filteredChannels.map(ch => (
              <ChatListItem
                key={ch.id}
                item={ch}
                isActive={activeChat?.type === 'channel' && activeChat?.id === ch.id}
                onClick={() => setActiveChat({ type: 'channel', id: ch.id, data: ch })}
                type="channel"
              />
            ))}
          </>
        )}

        {/* REELS TAB */}
        {activeTab === 'reels' && (
          <div style={{ textAlign: 'center', padding: '20px 8px' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🎬</div>
            <div style={{ fontWeight: 600, color: 'var(--cb-text-primary)', marginBottom: 4 }}>Reels</div>
            <div style={{ fontSize: 13, color: 'var(--cb-text-muted)' }}>Tap the Reels tab in the main panel to watch</div>
          </div>
        )}

        {/* LIVE TAB */}
        {activeTab === 'live' && (
          <div style={{ textAlign: 'center', padding: '20px 8px' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🔴</div>
            <div style={{ fontWeight: 600, color: 'var(--cb-text-primary)', marginBottom: 4 }}>Live Streams</div>
            <div style={{ fontSize: 13, color: 'var(--cb-text-muted)' }}>Browse live streams in the main panel</div>
          </div>
        )}
      </div>
    </aside>
  );
}
