import { useState } from 'react';
import { getLanguageFlag } from '../services/translationService';

export default function MessageBubble({ message, isOwn, onReact }) {
  const [showReactions, setShowReactions] = useState(false);

  const reactions = ['👍', '❤️', '😂', '😮', '😢', '🎉'];

  const getStatusIcon = (status) => {
    switch (status) {
      case 'sending': return <span className="msg-status sending">○</span>;
      case 'sent':    return <span className="msg-status sent">✓</span>;
      case 'delivered': return <span className="msg-status delivered">✓✓</span>;
      case 'read':    return <span className="msg-status read">✓✓</span>;
      default:        return null;
    }
  };

  const getMatchColor = (match) => {
    if (match >= 0.9) return 'var(--accuracy-high)';
    if (match >= 0.7) return 'var(--accuracy-medium)';
    return 'var(--accuracy-low)';
  };

  const getMatchLabel = (match) => {
    if (match >= 0.9) return 'High';
    if (match >= 0.7) return 'Medium';
    return 'Low';
  };

  const formatTime = (timestamp) =>
    new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const hasTranslation = message.translatedText && message.translatedText !== message.text;

  /**
   * KEY FIX — Translation display logic:
   *
   * SENDER view (isOwn = true — e.g. Alice):
   *   → Primary   = Original text (English)       ← what she typed
   *   → Secondary = Translated text (Hindi)       ← shown small below
   *
   * RECEIVER view (isOwn = false — e.g. Ravi):
   *   → Primary   = Translated text (Hindi)       ← BIG, clear, readable
   *   → Secondary = Original text (English)       ← shown small below as "Original"
   */
  const primaryText   = (!isOwn && hasTranslation) ? message.translatedText : message.text;
  const secondaryText = isOwn
    ? (hasTranslation ? message.translatedText : null)   // sender sees translation below
    : (hasTranslation ? message.text : null);            // receiver sees original below

  const secondaryLabel = isOwn ? 'Translation' : 'Original';
  const secondaryLang  = isOwn ? message.targetLang : message.senderLang;

  return (
    <div className={`message-bubble-wrapper ${isOwn ? 'own' : 'other'}`}>
      <div
        className={`message-bubble ${isOwn ? 'own' : 'other'}`}
        onMouseEnter={() => setShowReactions(true)}
        onMouseLeave={() => setShowReactions(false)}
      >
        {/* Sender name + language flag — only on received messages */}
        {!isOwn && (
          <div className="message-sender">
            <span className="sender-name">{message.senderName}</span>
            <span className="sender-lang">
              {getLanguageFlag(message.senderLang)} {message.senderLang?.toUpperCase()}
            </span>
          </div>
        )}

        {/* PRIMARY TEXT — large, easy to read */}
        <div className="message-original">
          {primaryText}
        </div>

        {/* SECONDARY TEXT — original or translation shown below */}
        {secondaryText && (
          <div className="message-translated">
            <div className="translation-header">
              <svg
                className="translate-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                width="14"
                height="14"
              >
                <path d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
              </svg>
              <span className="translation-lang">
                {getLanguageFlag(secondaryLang)} {secondaryLabel}
              </span>
              {message.match !== undefined && (
                <span
                  className="accuracy-badge"
                  style={{ background: getMatchColor(message.match), color: '#fff' }}
                >
                  {getMatchLabel(message.match)} ({Math.round((message.match || 0) * 100)}%)
                </span>
              )}
            </div>
            <div className="translated-text">
              {secondaryText}
            </div>
          </div>
        )}

        {/* Footer — timestamp + read receipt */}
        <div className="message-footer">
          <span className="message-time">{formatTime(message.timestamp)}</span>
          {isOwn && getStatusIcon(message.status)}
        </div>

        {/* Reaction picker on hover */}
        {showReactions && (
          <div className={`reaction-picker ${isOwn ? 'left' : 'right'}`}>
            {reactions.map((emoji, i) => (
              <button
                key={i}
                className="reaction-btn"
                onClick={() => { onReact(message.id, emoji); setShowReactions(false); }}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        {/* Emoji reactions display */}
        {message.reactions && message.reactions.length > 0 && (
          <div className="message-reactions">
            {message.reactions.map((r, i) => (
              <span key={i} className="reaction-display">{r}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
