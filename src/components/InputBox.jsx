import { useState, useRef, useEffect } from 'react';

export default function InputBox({ onSendMessage, isTranslating, disabled, placeholder }) {
  const [message, setMessage] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const inputRef = useRef(null);
  const emojiRef = useRef(null);

  const emojis = ['😀', '😂', '❤️', '👍', '🎉', '🔥', '😍', '🤔', '👋', '✨', 
                  '🙏', '💪', '😊', '🥰', '😎', '🤩', '💯', '🌟', '🎊', '💬',
                  '🌍', '🌈', '☀️', '🍕', '🎵', '📚', '💡', '🚀', '⭐', '🌸'];

  // Close emoji picker when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (emojiRef.current && !emojiRef.current.contains(event.target)) {
        setShowEmoji(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage('');
      setShowEmoji(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const addEmoji = (emoji) => {
    setMessage(prev => prev + emoji);
    inputRef.current?.focus();
  };

  return (
    <div className="input-box">
      <div className="input-box-inner">
        <div className="emoji-container" ref={emojiRef}>
          <button
            className="emoji-trigger-btn"
            onClick={() => setShowEmoji(!showEmoji)}
            title="Add emoji"
            id="emoji-picker-toggle"
          >
            😊
          </button>
          {showEmoji && (
            <div className="emoji-picker">
              <div className="emoji-picker-header">Emoji</div>
              <div className="emoji-grid">
                {emojis.map((emoji, i) => (
                  <button
                    key={i}
                    className="emoji-btn"
                    onClick={() => addEmoji(emoji)}
                    id={`emoji-${i}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <textarea
          ref={inputRef}
          className="message-input"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder={placeholder || "Type a message in any language..."}
          rows={1}
          disabled={disabled}
          id="message-input"
        />

        <button
          className={`send-btn ${message.trim() ? 'active' : ''}`}
          onClick={handleSend}
          disabled={!message.trim() || disabled || isTranslating}
          title="Send message"
          id="send-message-btn"
        >
          {isTranslating ? (
            <div className="send-spinner" />
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 2L11 13" />
              <path d="M22 2L15 22L11 13L2 9L22 2Z" />
            </svg>
          )}
        </button>
      </div>
      
      {isTranslating && (
        <div className="translating-indicator">
          <div className="translating-dot" />
          <span>Translating message...</span>
        </div>
      )}
    </div>
  );
}
