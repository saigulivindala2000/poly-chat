import { useState, useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import AgentMessage, { AgentThinking } from './AgentMessage';
import InputBox from './InputBox';

export default function ChatWindow({
  messages,
  onSendMessage,
  isTranslating,
  currentUser,
  otherUser,
  typingUser,
  onReact,
  searchQuery,
  chatMode,
  agentThinking,
}) {
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, agentThinking]);

  // Filter messages based on search query
  const filteredMessages = searchQuery
    ? messages.filter(m =>
        m.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.translatedText && m.translatedText.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : messages;

  const getDateSeparator = (timestamp, prevTimestamp) => {
    const date = new Date(timestamp);
    const prevDate = prevTimestamp ? new Date(prevTimestamp) : null;

    if (!prevDate || date.toDateString() !== prevDate.toDateString()) {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      if (date.toDateString() === today.toDateString()) return 'Today';
      if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
      return date.toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      });
    }
    return null;
  };

  const getPlaceholderText = () => {
    if (chatMode === 'agent') {
      return 'Ask PolyBot anything — try "translate hello to Spanish" or "help"';
    }
    return 'Type a message in any language...';
  };

  return (
    <div className="chat-window">
      {/* Chat header */}
      <div className="chat-header">
        <div className="chat-header-left">
          <div
            className="header-avatar"
            style={{ background: otherUser.avatarColor }}
          >
            {otherUser.isAgent ? '🤖' : otherUser.name.charAt(0).toUpperCase()}
          </div>
          <div className="header-info">
            <h3 className="header-name">
              {otherUser.name}
              {otherUser.isAgent && <span className="ai-badge-header">AI</span>}
            </h3>
            <span className="header-status">
              {agentThinking ? (
                <span className="typing-text">
                  thinking
                  <span className="typing-dots">
                    <span>.</span><span>.</span><span>.</span>
                  </span>
                </span>
              ) : typingUser === otherUser.id ? (
                <span className="typing-text">
                  typing
                  <span className="typing-dots">
                    <span>.</span><span>.</span><span>.</span>
                  </span>
                </span>
              ) : otherUser.isOnline ? (
                <span className="status-online">● Online</span>
              ) : (
                <span className="status-offline">○ Offline</span>
              )}
            </span>
          </div>
        </div>
        <div className="chat-header-right">
          {chatMode === 'agent' ? (
            <div className="language-pair-badge agent-badge-header-pair">
              <span>🤖</span>
              <span className="agent-header-text">Agentic AI</span>
            </div>
          ) : (
            <div className="language-pair-badge">
              <span>{currentUser.languageFlag}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
              <span>{otherUser.languageFlag}</span>
            </div>
          )}
        </div>
      </div>

      {/* Messages area */}
      <div className="messages-container" ref={messagesContainerRef}>
        {searchQuery && (
          <div className="search-result-info">
            Found {filteredMessages.length} message{filteredMessages.length !== 1 ? 's' : ''} matching "{searchQuery}"
          </div>
        )}

        {filteredMessages.length === 0 && !searchQuery && (
          <div className="empty-chat">
            {chatMode === 'agent' ? (
              <>
                <div className="empty-chat-icon agent-empty-icon">🤖</div>
                <h3>Meet PolyBot — Your AI Agent</h3>
                <p>I can translate languages, teach phrases, check grammar, summarize conversations, and more!</p>
                <div className="quick-actions">
                  <button className="quick-btn" onClick={() => onSendMessage('help')}>
                    💡 What can you do?
                  </button>
                  <button className="quick-btn" onClick={() => onSendMessage('translate "hello" to Japanese')}>
                    🌐 Translate something
                  </button>
                  <button className="quick-btn" onClick={() => onSendMessage('teach me Hindi')}>
                    📚 Learn a language
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="empty-chat-icon">💬</div>
                <h3>Start a conversation!</h3>
                <p>Send a message in any language — PolyChat will translate it instantly.</p>
              </>
            )}
          </div>
        )}

        {filteredMessages.map((msg, index) => {
          const dateSeparator = getDateSeparator(
            msg.timestamp,
            index > 0 ? filteredMessages[index - 1].timestamp : null
          );

          return (
            <div key={msg.id}>
              {dateSeparator && (
                <div className="date-separator">
                  <span>{dateSeparator}</span>
                </div>
              )}
              
              {msg.isAgent ? (
                <AgentMessage agentMsg={msg.agentData} />
              ) : (
                <MessageBubble
                  message={msg}
                  isOwn={msg.senderId === currentUser.id}
                  onReact={onReact}
                />
              )}
            </div>
          );
        })}

        {/* Agent thinking indicator */}
        {agentThinking && (
          <AgentThinking currentStep={agentThinking} />
        )}

        {/* Typing indicator */}
        {typingUser && !agentThinking && (
          <div className="typing-indicator-wrapper">
            <div className="typing-indicator">
              <div className="typing-bubble">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <InputBox
        onSendMessage={onSendMessage}
        isTranslating={isTranslating || !!agentThinking}
        placeholder={getPlaceholderText()}
      />
    </div>
  );
}
