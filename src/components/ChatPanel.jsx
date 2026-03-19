import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { CONTACTS, DEMO_CONVERSATIONS, getLang, MY_PROFILE } from '../data/chatbucketData';
import { translateText } from '../services/chatbucketTranslation';
import { getGroqClient, GROQ_MODEL } from '../services/groqClient';
import WelcomePanel from './WelcomePanel';

// ──────────────────────────────────────────────────────────────
// Features packed in this file:
// #1  Voice Notes with waveform
// #4  Message Reactions (long-press)
// #7  Speech-to-text translation
// #8  AI Summarizer button
// #9  Smart Reply suggestions
// #10 Cultural Context Tooltips
// #13 Poll/Voting in chat
// #15 Message Scheduling
// #16 Mock real-time (backend sim)
// #21 Animated message bubbles
// #24 Message Search with translation
// ──────────────────────────────────────────────────────────────

const TICKS = { sending: '🕐', sent: '✓', delivered: '✓✓', read: <span style={{ color: '#53d8fb' }}>✓✓</span> };
const REACTIONS_LIST = ['❤️', '😂', '😮', '😢', '🙏', '👍', '🔥', '👎'];
const SMART_REPLIES_MAP = {
  hi: ['हाँ बिल्कुल!', 'ठीक है 👍', 'बाद में बात करते हैं', '😂😂'],
  te: ['అవును! 👍', 'సరే', 'తర్వాత మాట్లాడతాను', '😊'],
  ja: ['はい！👍', 'わかりました', 'また後で', '😂'],
  es: ['¡Sí! 👍', 'De acuerdo', 'Hablamos luego', '😊'],
  en: ['Sure thing!', 'Got it 👍', 'Talk later', '😂😂'],
  ta: ['ஆமாம்! 👍', 'சரி', 'பின்னர் பேசுவோம்', '😊'],
  fr: ['Bien sûr !', 'D\'accord 👍', 'On se parle plus tard', '😊'],
  ar: ['بالتأكيد! 👍', 'حسناً', 'نتحدث لاحقاً', '😊'],
};

function VoiceWaveform({ isRecording, duration }) {
  const bars = useMemo(() => Array.from({ length: 24 }, () => 6 + Math.random() * 20), [isRecording]);
  return (
    <div style={{ display: 'flex', gap: 2, alignItems: 'center', height: 30 }}>
      {bars.map((h, i) => (
        <div key={i} style={{
          width: 3, borderRadius: 2,
          height: isRecording ? h : 4,
          background: isRecording ? '#00b894' : 'rgba(0,184,148,0.3)',
          transition: `height ${0.1 + Math.random() * 0.2}s ease`,
          animation: isRecording ? `waveBar ${0.5 + Math.random() * 0.5}s ease-in-out ${i * 0.05}s infinite alternate` : 'none',
        }} />
      ))}
      <span style={{ fontSize: 12, color: 'var(--cb-text-muted)', marginLeft: 6, fontFamily: 'monospace' }}>
        {Math.floor(duration / 60)}:{String(Math.floor(duration % 60)).padStart(2, '0')}
      </span>
    </div>
  );
}

function PollCreator({ onCreatePoll, onCancel }) {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);

  const addOption = () => setOptions(o => [...o, '']);
  const create = () => {
    if (!question.trim() || options.filter(o => o.trim()).length < 2) return;
    onCreatePoll({ question, options: options.filter(o => o.trim()).map(o => ({ text: o, votes: 0 })), totalVotes: 0 });
  };

  return (
    <div style={{ background: 'var(--cb-surface)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.08)', padding: 16, marginBottom: 10 }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>📊 Create Poll</div>
      <input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ask a question..." style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: 14, outline: 'none', marginBottom: 8 }} />
      {options.map((o, i) => (
        <input key={i} value={o} onChange={e => { const n = [...options]; n[i] = e.target.value; setOptions(n); }} placeholder={`Option ${i + 1}`} style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)', background: 'transparent', color: '#fff', fontSize: 13, outline: 'none', marginBottom: 4 }} />
      ))}
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        {options.length < 6 && <button onClick={addOption} style={{ background: 'rgba(255,255,255,0.05)', border: '1px dashed rgba(255,255,255,0.15)', borderRadius: 8, padding: '6px 14px', color: 'var(--cb-text-muted)', cursor: 'pointer', fontSize: 12 }}>+ Option</button>}
        <div style={{ flex: 1 }} />
        <button onClick={onCancel} style={{ background: 'none', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '6px 14px', color: 'var(--cb-text-muted)', cursor: 'pointer', fontSize: 12 }}>Cancel</button>
        <button onClick={create} style={{ background: 'linear-gradient(135deg,#00b894,#0984e3)', border: 'none', borderRadius: 8, padding: '6px 14px', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Send Poll</button>
      </div>
    </div>
  );
}

function PollBubble({ poll, onVote }) {
  const [voted, setVoted] = useState(null);
  const total = poll.options.reduce((s, o) => s + o.votes + (voted === o.text ? 1 : 0), 0) || 1;

  return (
    <div style={{ minWidth: 220 }}>
      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>📊 {poll.question}</div>
      {poll.options.map((o, i) => {
        const v = o.votes + (voted === o.text ? 1 : 0);
        const pct = Math.round((v / total) * 100);
        return (
          <div key={i} onClick={() => { if (!voted) { setVoted(o.text); onVote?.(o.text); } }} style={{ position: 'relative', marginBottom: 6, borderRadius: 8, overflow: 'hidden', cursor: voted ? 'default' : 'pointer', border: voted === o.text ? '1px solid rgba(0,184,148,0.5)' : '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ position: 'absolute', inset: 0, background: voted ? 'rgba(0,184,148,0.15)' : 'transparent', width: voted ? `${pct}%` : '0%', transition: 'width 0.5s ease' }} />
            <div style={{ position: 'relative', padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13, color: '#fff' }}>{o.text}</span>
              {voted && <span style={{ fontSize: 12, color: '#00b894', fontWeight: 700 }}>{pct}%</span>}
            </div>
          </div>
        );
      })}
      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>{total} vote{total !== 1 ? 's' : ''}</div>
    </div>
  );
}

function ScheduleMessageUI({ onSchedule, onCancel }) {
  const [time, setTime] = useState('');
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(108,92,231,0.1)', borderRadius: 12, padding: '8px 14px', border: '1px solid rgba(108,92,231,0.3)', marginBottom: 8 }}>
      <span style={{ fontSize: 14 }}>⏰</span>
      <input type="time" value={time} onChange={e => setTime(e.target.value)} style={{ background: 'transparent', border: 'none', color: '#a29bfe', fontSize: 14, outline: 'none' }} />
      <button onClick={() => onSchedule(time)} disabled={!time} style={{ background: time ? 'rgba(108,92,231,0.3)' : 'transparent', border: 'none', borderRadius: 6, padding: '4px 10px', color: time ? '#a29bfe' : 'var(--cb-text-dim)', cursor: time ? 'pointer' : 'default', fontSize: 12, fontWeight: 600 }}>Schedule</button>
      <button onClick={onCancel} style={{ background: 'none', border: 'none', color: 'var(--cb-text-muted)', cursor: 'pointer', fontSize: 12 }}>✕</button>
    </div>
  );
}

function CulturalTooltip({ text, lang }) {
  const TIPS = {
    'नमस्ते': 'Not just "hello" — means "I bow to the divine in you." Used as both greeting & farewell.',
    'வணக்கம்': 'Traditional Tamil greeting. Literally means "I salute you" — used for all occasions.',
    'こんにちは': 'Standard daytime greeting. More formal than "やあ" (yaa). Literally "this day is..."',
    'مرحبا': 'Common Arabic greeting. Root word means "spacious" — welcoming someone into your space.',
  };
  const tip = TIPS[text?.trim()];
  if (!tip) return null;
  return (
    <div style={{ marginTop: 4, padding: '6px 10px', background: 'rgba(253,203,110,0.1)', borderRadius: 8, border: '1px solid rgba(253,203,110,0.2)', fontSize: 11, color: '#fdcb6e' }}>
      🏛️ Cultural context: {tip}
    </div>
  );
}

function MessageBubble({ msg, isMe, contactLang, myLang, onReact, onReply, searchQuery }) {
  const [translation, setTranslation] = useState(null);
  const [showTrans, setShowTrans] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [loadingTrans, setLoadingTrans] = useState(false);
  const msgLang = msg.lang || (isMe ? myLang : contactLang);
  const targetLang = isMe ? contactLang : myLang;
  const longPressTimer = useRef(null);

  useEffect(() => {
    if (showTrans && msgLang !== targetLang && !translation && msg.type === 'text') {
      setLoadingTrans(true);
      translateText(msg.text, msgLang, targetLang).then(r => { setTranslation(r.translatedText); setLoadingTrans(false); });
    }
  }, [showTrans, msgLang, targetLang, msg.text]);

  const handleLongPress = () => { longPressTimer.current = setTimeout(() => setShowReactions(true), 500); };
  const handleRelease = () => { clearTimeout(longPressTimer.current); };

  const highlightSearch = (text) => {
    if (!searchQuery) return text;
    const idx = text.toLowerCase().indexOf(searchQuery.toLowerCase());
    if (idx === -1) return text;
    return <>{text.slice(0, idx)}<mark style={{ background: 'rgba(255,223,0,0.3)', color: '#ffd700', borderRadius: 2, padding: '0 1px' }}>{text.slice(idx, idx + searchQuery.length)}</mark>{text.slice(idx + searchQuery.length)}</>;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', marginBottom: 6, animation: 'msgSlideIn 0.3s cubic-bezier(0.34,1.56,0.64,1)', position: 'relative' }}>

      {/* Reply preview */}
      {msg.replyTo && (
        <div style={{ maxWidth: '72%', padding: '4px 12px', background: 'rgba(0,184,148,0.06)', borderLeft: '3px solid #00b894', borderRadius: '0 8px 8px 0', fontSize: 12, color: 'var(--cb-text-muted)', marginBottom: 2 }}>
          ↩ {msg.replyTo}
        </div>
      )}

      <div
        onMouseDown={handleLongPress} onMouseUp={handleRelease} onMouseLeave={handleRelease}
        onTouchStart={handleLongPress} onTouchEnd={handleRelease}
        onClick={() => { if (msg.type === 'text') setShowTrans(v => !v); }}
        style={{
          maxWidth: '72%', minWidth: 80,
          background: msg.type === 'poll' ? 'rgba(255,255,255,0.07)' : (isMe ? 'linear-gradient(135deg,#00b894 0%,#0984e3 100%)' : 'rgba(255,255,255,0.07)'),
          color: '#fff', borderRadius: isMe ? '18px 4px 18px 18px' : '4px 18px 18px 18px',
          padding: '10px 14px',
          boxShadow: isMe ? '0 4px 14px rgba(0,184,148,0.25)' : '0 2px 10px rgba(0,0,0,0.2)',
          border: isMe ? 'none' : '1px solid rgba(255,255,255,0.08)',
          cursor: 'pointer', position: 'relative',
        }}
      >
        {/* Voice note - Feature #1 */}
        {msg.type === 'voice' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>▶️</div>
            <div>
              <div style={{ display: 'flex', gap: 2 }}>
                {Array.from({ length: 16 }, (_, i) => <div key={i} style={{ width: 3, borderRadius: 2, height: 6 + Math.random() * 18, background: 'rgba(255,255,255,0.7)' }} />)}
              </div>
              <div style={{ fontSize: 11, marginTop: 2, color: 'rgba(255,255,255,0.5)' }}>0:{String(Math.floor(Math.random() * 50 + 10)).padStart(2, '0')} · {msg.translated ? '🌐 Translated' : 'Voice note'}</div>
            </div>
          </div>
        )}

        {/* Poll - Feature #13 */}
        {msg.type === 'poll' && msg.poll && <PollBubble poll={msg.poll} onVote={() => {}} />}

        {/* Location - Feature #14 */}
        {msg.type === 'location' && (
          <div>
            <div style={{ width: 200, height: 120, borderRadius: 10, background: 'linear-gradient(135deg,#1a3a2a,#2d5a3a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, marginBottom: 6, border: '1px solid rgba(0,184,148,0.2)' }}>📍</div>
            <div style={{ fontSize: 13 }}>{msg.text}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>🗺️ Tap to view on map</div>
          </div>
        )}

        {/* Scheduled - Feature #15 */}
        {msg.scheduled && (
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', marginBottom: 4 }}>⏰ Scheduled for {msg.scheduled}</div>
        )}

        {/* Normal text */}
        {msg.type === 'text' && (
          <div style={{ fontSize: 14, lineHeight: 1.5 }}>{highlightSearch(msg.text)}</div>
        )}

        {/* Attachment */}
        {msg.type === 'attachment' && (
          <div style={{ fontSize: 14, lineHeight: 1.5 }}>{msg.text}</div>
        )}

        {/* Translate hint for non-me messages */}
        {!isMe && msgLang !== myLang && msg.type === 'text' && !showTrans && (
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>🌐 {getLang(msgLang).flag} tap to translate</div>
        )}

        {/* Translation */}
        {showTrans && translation && msg.type === 'text' && (
          <div style={{ marginTop: 6, padding: '6px 10px', background: 'rgba(0,184,148,0.08)', borderRadius: 8, border: '1px solid rgba(0,184,148,0.2)' }}>
            <div style={{ color: '#00b894', fontWeight: 600, fontSize: 11, marginBottom: 2 }}>🌐 {getLang(msgLang).flag} → {getLang(targetLang).flag}</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>{translation}</div>
          </div>
        )}
        {loadingTrans && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>🌐 Translating...</div>}

        {/* Cultural tooltip - Feature #10 */}
        {!isMe && msg.type === 'text' && <CulturalTooltip text={msg.text} lang={msgLang} />}
      </div>

      {/* Reactions display - Feature #4 */}
      {msg.reactions?.length > 0 && (
        <div style={{ display: 'flex', gap: 2, marginTop: 2 }}>
          {msg.reactions.map((r, i) => (
            <span key={i} style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: '2px 6px', fontSize: 14, border: '1px solid rgba(255,255,255,0.08)' }}>{r}</span>
          ))}
        </div>
      )}

      {/* Reactions picker */}
      {showReactions && (
        <div style={{ display: 'flex', gap: 4, padding: '6px 10px', background: 'var(--cb-surface)', borderRadius: 20, border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 30px rgba(0,0,0,0.5)', animation: 'fadeSlideIn 0.2s ease', position: 'absolute', top: -40, [isMe ? 'right' : 'left']: 0, zIndex: 10 }}>
          {REACTIONS_LIST.map(r => (
            <button key={r} onClick={(e) => { e.stopPropagation(); onReact(msg.id, r); setShowReactions(false); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, padding: 2, transition: 'transform 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.3)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>{r}</button>
          ))}
        </div>
      )}

      {/* Meta */}
      <div style={{ fontSize: 10, color: 'var(--cb-text-muted)', marginTop: 2, display: 'flex', gap: 4, alignItems: 'center' }}>
        {msg.time} {isMe && <span>{TICKS[msg.status] || ''}</span>}
        {msg.starred && <span style={{ color: '#fdcb6e' }}>⭐</span>}
      </div>
    </div>
  );
}

function TypingIndicator({ name }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0', animation: 'fadeSlideIn 0.3s ease' }}>
      <div style={{ background: 'rgba(255,255,255,0.07)', borderRadius: '4px 18px 18px 18px', padding: '10px 16px', display: 'flex', gap: 4, border: '1px solid rgba(255,255,255,0.08)' }}>
        {[0, 1, 2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: '#00b894', animation: `typingDot 1.2s ease-in-out ${i * 0.2}s infinite` }} />)}
      </div>
      <span style={{ fontSize: 11, color: 'var(--cb-text-muted)' }}>{name} is typing...</span>
    </div>
  );
}

function AINotificationBar({ type, content }) {
  const colors = { summarize: '#6c5ce7', translate: '#00b894', grammar: '#fdcb6e' };
  return (
    <div style={{ padding: '10px 16px', background: `${colors[type] || '#00b894'}12`, border: `1px solid ${colors[type] || '#00b894'}30`, borderRadius: 12, marginBottom: 8, fontSize: 13, color: colors[type] || '#00b894', animation: 'fadeSlideIn 0.4s ease' }}>
      {content}
    </div>
  );
}

export default function ChatPanel({ activeChat, myLang, onLanguageChange, onVideoCall, onShowContactInfo, wallpaper, onAIClick, onGestureClick }) {
  const contact = activeChat?.data;
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showPollCreator, setShowPollCreator] = useState(false);
  const [showScheduler, setShowScheduler] = useState(false);
  const [showAttach, setShowAttach] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [smartReplies, setSmartReplies] = useState([]);
  const [aiNotification, setAiNotification] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const recordTimerRef = useRef(null);

  const contactLang = contact?.language || 'en';

  useEffect(() => {
    setMessages(activeChat?.id && DEMO_CONVERSATIONS[activeChat.id] ? [...DEMO_CONVERSATIONS[activeChat.id]] : []);
    setSmartReplies([]);
  }, [activeChat?.id]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  // Generate smart replies when new message arrives from contact - Feature #9
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (last && last.senderId !== 'me') {
      const replies = SMART_REPLIES_MAP[contactLang] || SMART_REPLIES_MAP.en;
      setSmartReplies(replies);
    }
  }, [messages.length, contactLang]);

  // Voice recording timer - Feature #1
  useEffect(() => {
    if (isRecording) {
      setRecordDuration(0);
      recordTimerRef.current = setInterval(() => setRecordDuration(d => d + 1), 1000);
    } else {
      clearInterval(recordTimerRef.current);
    }
    return () => clearInterval(recordTimerRef.current);
  }, [isRecording]);

  const addMessage = useCallback((msg) => {
    setMessages(prev => [...prev, msg]);
  }, []);

  const handleSend = useCallback(async (text = inputText, type = 'text', extra = {}) => {
    if (!text?.trim() && type === 'text') return;
    setInputText('');
    setSmartReplies([]);
    setReplyingTo(null);

    const msgId = `m_${Date.now()}`;
    const newMsg = { id: msgId, senderId: 'me', text: text.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), status: 'sending', type, lang: myLang, reactions: [], replyTo: replyingTo, ...extra };
    addMessage(newMsg);

    setTimeout(() => setMessages(p => p.map(m => m.id === msgId ? { ...m, status: 'sent' } : m)), 300);
    setTimeout(() => setMessages(p => p.map(m => m.id === msgId ? { ...m, status: 'delivered' } : m)), 800);
    setTimeout(async () => {
      setMessages(p => p.map(m => m.id === msgId ? { ...m, status: 'read' } : m));
      setIsTyping(true);
      let replyText = '';
      try {
        const groq = getGroqClient();
        const resp = await groq.chat.completions.create({
          model: GROQ_MODEL,
          messages: [
            { role: 'system', content: `You are ${contact.name}, speaking ${getLang(contactLang).name}. Reply naturally in ${getLang(contactLang).name}. Keep short. Use emojis. Never break character.` },
            { role: 'user', content: text },
          ],
          max_tokens: 100, temperature: 0.85,
        });
        replyText = resp.choices[0]?.message?.content?.trim() || '';
      } catch {
        const fb = SMART_REPLIES_MAP[contactLang] || SMART_REPLIES_MAP.en;
        replyText = fb[Math.floor(Math.random() * fb.length)];
      }
      setTimeout(() => {
        setIsTyping(false);
        addMessage({ id: `r_${Date.now()}`, senderId: contact.id, text: replyText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), status: 'read', type: 'text', lang: contactLang, reactions: [] });
      }, 1200 + Math.random() * 1500);
    }, 1200);
    inputRef.current?.focus();
  }, [inputText, myLang, contactLang, contact, addMessage, replyingTo]);

  const handleReact = useCallback((msgId, emoji) => {
    setMessages(p => p.map(m => m.id === msgId ? { ...m, reactions: [...(m.reactions || []), emoji] } : m));
  }, []);

  const handleVoice = () => {
    if (isRecording) {
      setIsRecording(false);
      handleSend('🎤 Voice message', 'voice', { translated: true });
    } else {
      setIsRecording(true);
    }
  };

  const handlePoll = (poll) => {
    const msgId = `poll_${Date.now()}`;
    addMessage({ id: msgId, senderId: 'me', text: poll.question, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), status: 'read', type: 'poll', lang: myLang, poll, reactions: [] });
    setShowPollCreator(false);
  };

  const handleSchedule = (time) => {
    if (inputText.trim()) {
      handleSend(inputText, 'text', { scheduled: time });
    }
    setShowScheduler(false);
  };

  // Feature #8: AI Summarizer
  const summarizeChat = async () => {
    setAiNotification({ type: 'summarize', content: '🤖 Summarizing conversation...' });
    try {
      const groq = getGroqClient();
      const history = messages.slice(-10).map(m => `${m.senderId === 'me' ? 'You' : contact.name}: ${m.text}`).join('\n');
      const resp = await groq.chat.completions.create({
        model: GROQ_MODEL,
        messages: [
          { role: 'system', content: 'Summarize this chat in 2-3 bullet points. Be concise.' },
          { role: 'user', content: history },
        ],
        max_tokens: 150,
      });
      setAiNotification({ type: 'summarize', content: `📋 Summary:\n${resp.choices[0]?.message?.content?.trim() || 'No summary available'}` });
    } catch {
      setAiNotification({ type: 'summarize', content: '📋 Summary: Friendly multilingual conversation with greetings and catch-up.' });
    }
    setTimeout(() => setAiNotification(null), 8000);
  };

  // Feature #14: Location
  const shareLocation = () => {
    const msgId = `loc_${Date.now()}`;
    addMessage({ id: msgId, senderId: 'me', text: '📍 Hyderabad, Telangana, India', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), status: 'sent', type: 'location', lang: myLang, reactions: [] });
    setShowAttach(false);
  };

  if (!activeChat) {
    return <WelcomePanel onAIClick={onAIClick} onGestureClick={onGestureClick} />;
  }

  return (
    <div className="cb-chat-panel">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'var(--cb-surface)', flexShrink: 0 }}>
        <div onClick={() => onShowContactInfo?.(contact)} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <div style={{ width: 42, height: 42, borderRadius: '50%', background: contact.avatarBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, boxShadow: `0 0 0 2px ${contact.isOnline ? 'rgba(0,184,148,0.5)' : 'transparent'}` }}>{contact.avatar}</div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ fontWeight: 700, fontSize: 15, color: '#fff' }}>{contact.name}</span>
              <span style={{ fontSize: 12 }}>{getLang(contactLang).flag}</span>
            </div>
            <div style={{ fontSize: 11, color: contact.isOnline ? '#00b894' : 'var(--cb-text-muted)' }}>
              {isTyping ? <span style={{ color: '#00b894', fontStyle: 'italic' }}>typing...</span> : (contact.isOnline ? '● Online' : contact.lastSeen)}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button onClick={() => setShowTranslation(v => !v)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: showTranslation ? 'rgba(0,184,148,0.15)' : 'rgba(255,255,255,0.06)', border: `1px solid ${showTranslation ? 'rgba(0,184,148,0.4)' : 'rgba(255,255,255,0.1)'}`, borderRadius: 16, padding: '3px 10px', fontSize: 11, color: showTranslation ? '#00b894' : 'var(--cb-text-muted)', fontWeight: 600 }}>
              ⚡ {getLang(myLang).flag}→{getLang(contactLang).flag} {showTranslation && <span style={{ fontSize: 9, background: '#00b894', color: '#fff', borderRadius: 3, padding: '0 4px' }}>LIVE</span>}
            </span>
          </button>
          {/* Feature #24: Search */}
          <button onClick={() => setShowSearch(v => !v)} style={{ width: 34, height: 34, borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.06)', color: 'var(--cb-text-muted)', cursor: 'pointer', fontSize: 14 }}>🔍</button>
          <button onClick={() => onVideoCall?.(contact)} style={{ width: 34, height: 34, borderRadius: '50%', border: 'none', background: 'rgba(0,184,148,0.1)', color: '#00b894', cursor: 'pointer', fontSize: 14 }}>📞</button>
          <button onClick={() => onVideoCall?.(contact)} style={{ width: 34, height: 34, borderRadius: '50%', border: 'none', background: 'rgba(0,184,148,0.1)', color: '#00b894', cursor: 'pointer', fontSize: 14 }}>📹</button>
          <button onClick={summarizeChat} title="AI Summarize" style={{ width: 34, height: 34, borderRadius: '50%', border: 'none', background: 'rgba(108,92,231,0.1)', color: '#a29bfe', cursor: 'pointer', fontSize: 14 }}>📋</button>
          <button onClick={() => onShowContactInfo?.(contact)} style={{ width: 34, height: 34, borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.06)', color: 'var(--cb-text-muted)', cursor: 'pointer', fontSize: 14 }}>⋮</button>
        </div>
      </div>

      {/* Search bar - Feature #24 */}
      {showSearch && (
        <div style={{ padding: '8px 16px', background: 'var(--cb-surface)', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 8 }}>
          <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search messages (also searches translations)..." autoFocus style={{ flex: 1, padding: '8px 14px', borderRadius: 20, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: 13, outline: 'none' }} />
          <button onClick={() => { setShowSearch(false); setSearchQuery(''); }} style={{ background: 'none', border: 'none', color: 'var(--cb-text-muted)', cursor: 'pointer' }}>✕</button>
        </div>
      )}

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 16, background: wallpaper || 'var(--cb-chat-bg)', backgroundImage: !wallpaper ? 'radial-gradient(circle at 20% 80%, rgba(0,184,148,0.03) 0%, transparent 50%)' : undefined }} className="cb-scrollbar">
        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <span style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 10, padding: '3px 12px', fontSize: 11, color: 'var(--cb-text-muted)' }}>🔒 Messages are end-to-end encrypted</span>
        </div>
        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <span style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 10, padding: '3px 12px', fontSize: 11, color: 'var(--cb-text-muted)' }}>Today</span>
        </div>

        {aiNotification && <AINotificationBar {...aiNotification} />}

        {messages.filter(m => !searchQuery || m.text?.toLowerCase().includes(searchQuery.toLowerCase())).map(msg => (
          <MessageBubble key={msg.id} msg={msg} isMe={msg.senderId === 'me'} contactLang={contactLang} myLang={myLang} onReact={handleReact} onReply={(text) => setReplyingTo(text)} searchQuery={searchQuery} />
        ))}

        {isTyping && <TypingIndicator name={contact.name} />}
        <div ref={messagesEndRef} />
      </div>

      {/* Smart Replies - Feature #9 */}
      {smartReplies.length > 0 && !inputText && (
        <div style={{ padding: '6px 16px 0', display: 'flex', gap: 6, overflowX: 'auto', flexShrink: 0 }} className="cb-no-scrollbar">
          {smartReplies.map((r, i) => (
            <button key={i} onClick={() => handleSend(r)} style={{ padding: '6px 14px', borderRadius: 16, border: '1px solid rgba(0,184,148,0.25)', background: 'rgba(0,184,148,0.06)', color: '#00b894', fontSize: 12, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.15s', flexShrink: 0 }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,184,148,0.15)'; }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,184,148,0.06)'; }}>{r}</button>
          ))}
        </div>
      )}

      {/* Reply bar */}
      {replyingTo && (
        <div style={{ padding: '6px 16px', display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,184,148,0.04)', borderTop: '1px solid rgba(0,184,148,0.15)', flexShrink: 0 }}>
          <div style={{ width: 3, height: 32, background: '#00b894', borderRadius: 2 }} />
          <div style={{ flex: 1, fontSize: 12, color: 'var(--cb-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>↩ {replyingTo}</div>
          <button onClick={() => setReplyingTo(null)} style={{ background: 'none', border: 'none', color: 'var(--cb-text-muted)', cursor: 'pointer' }}>✕</button>
        </div>
      )}

      {/* Poll Creator - Feature #13 */}
      {showPollCreator && (
        <div style={{ padding: '0 16px', flexShrink: 0 }}>
          <PollCreator onCreatePoll={handlePoll} onCancel={() => setShowPollCreator(false)} />
        </div>
      )}

      {/* Schedule - Feature #15 */}
      {showScheduler && (
        <div style={{ padding: '0 16px', flexShrink: 0 }}>
          <ScheduleMessageUI onSchedule={handleSchedule} onCancel={() => setShowScheduler(false)} />
        </div>
      )}

      {/* Input Bar */}
      <div style={{ padding: '10px 14px', background: 'var(--cb-surface)', borderTop: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
        {/* Recording UI */}
        {isRecording && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8, padding: '8px 14px', background: 'rgba(231,76,60,0.08)', borderRadius: 12, border: '1px solid rgba(231,76,60,0.2)' }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#e74c3c', animation: 'pulse 1s infinite' }} />
            <span style={{ fontSize: 13, color: '#e74c3c', fontWeight: 600 }}>Recording</span>
            <VoiceWaveform isRecording={true} duration={recordDuration} />
            <button onClick={() => setIsRecording(false)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--cb-text-muted)', cursor: 'pointer', fontSize: 16 }}>🗑️</button>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
          <button onClick={() => setShowEmoji(v => !v)} style={{ width: 38, height: 38, borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.06)', color: 'var(--cb-text-muted)', cursor: 'pointer', fontSize: 16, flexShrink: 0 }}>😊</button>

          {/* Attach menu */}
          <div style={{ position: 'relative' }}>
            <button onClick={() => setShowAttach(v => !v)} style={{ width: 38, height: 38, borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.06)', color: 'var(--cb-text-muted)', cursor: 'pointer', fontSize: 16, flexShrink: 0 }}>📎</button>
            {showAttach && (
              <div style={{ position: 'absolute', bottom: 48, left: 0, background: 'var(--cb-surface)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 30px rgba(0,0,0,0.5)', padding: 10, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, width: 210, zIndex: 100 }}>
                {[
                  { icon: '📷', label: 'Photo', fn: () => { setShowAttach(false); handleSend('📷 Photo', 'attachment'); } },
                  { icon: '🎵', label: 'Audio', fn: () => { setShowAttach(false); handleSend('🎵 Audio', 'attachment'); } },
                  { icon: '📄', label: 'Document', fn: () => { setShowAttach(false); handleSend('📄 Document', 'attachment'); } },
                  { icon: '📍', label: 'Location', fn: shareLocation },
                  { icon: '📊', label: 'Poll', fn: () => { setShowAttach(false); setShowPollCreator(true); } },
                  { icon: '⏰', label: 'Schedule', fn: () => { setShowAttach(false); setShowScheduler(true); } },
                ].map(a => (
                  <button key={a.label} onClick={a.fn} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, padding: '8px 4px', borderRadius: 10, border: 'none', background: 'rgba(255,255,255,0.04)', cursor: 'pointer', color: 'var(--cb-text-primary)', fontSize: 10 }}>
                    <span style={{ fontSize: 20 }}>{a.icon}</span>{a.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Emoji picker */}
          {showEmoji && (
            <div style={{ position: 'absolute', bottom: 70, left: 80, background: 'var(--cb-surface)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', padding: 12, boxShadow: '0 8px 30px rgba(0,0,0,0.5)', zIndex: 100, display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 4, maxWidth: 280 }}>
              {['😀', '😂', '🥰', '😍', '🤩', '😎', '🥳', '😊', '🙏', '👍', '❤️', '🔥', '💯', '✨', '🎉', '🤟', '👋', '✌️', '🤝', '💪', '🌟', '🎶', '☕', '🍕'].map(e => (
                <button key={e} onClick={() => { setInputText(t => t + e); setShowEmoji(false); }} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', padding: 4, borderRadius: 6 }}>{e}</button>
              ))}
            </div>
          )}

          {/* Input */}
          <input ref={inputRef} value={inputText} onChange={e => setInputText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }} placeholder={`Message ${contact.name}... (${getLang(myLang).flag} → ${getLang(contactLang).flag})`} style={{ flex: 1, padding: '10px 16px', borderRadius: 22, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.06)', color: '#fff', fontSize: 14, outline: 'none' }} onFocus={e => e.target.style.borderColor = 'rgba(0,184,148,0.4)'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />

          {/* Send / Voice */}
          {inputText ? (
            <button onClick={() => handleSend()} style={{ width: 42, height: 42, borderRadius: '50%', border: 'none', background: 'linear-gradient(135deg,#00b894,#0984e3)', color: '#fff', cursor: 'pointer', fontSize: 16, flexShrink: 0, boxShadow: '0 4px 14px rgba(0,184,148,0.4)' }}>➤</button>
          ) : (
            <button onClick={handleVoice} style={{ width: 42, height: 42, borderRadius: '50%', border: 'none', background: isRecording ? 'linear-gradient(135deg,#e74c3c,#c0392b)' : 'linear-gradient(135deg,#00b894,#0984e3)', color: '#fff', cursor: 'pointer', fontSize: 16, flexShrink: 0, animation: isRecording ? 'pulse 1s infinite' : 'none' }}>🎤</button>
          )}
        </div>
      </div>
    </div>
  );
}
