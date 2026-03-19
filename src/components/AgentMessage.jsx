import { useState, useRef, useEffect } from 'react';
import { polyAgent } from '../services/agentService';

/**
 * AgentMessage Component
 * Renders the AI agent's response with reasoning chain visualization,
 * tool call indicators, and rich response cards
 */
export default function AgentMessage({ agentMsg }) {
  if (!agentMsg) return null;

  const { reasoning, response } = agentMsg;

  return (
    <div className="agent-message-wrapper">
      {/* Reasoning Chain (collapsible) */}
      {reasoning && reasoning.length > 0 && (
        <ReasoningChain steps={reasoning} />
      )}

      {/* Main Response */}
      {response && (
        <div className="agent-response-bubble">
          <div className="agent-avatar">
            <span className="agent-avatar-icon">🤖</span>
            <div className="agent-avatar-ring" />
          </div>
          <div className="agent-response-content">
            <div className="agent-name-row">
              <span className="agent-name">PolyBot</span>
              <span className="agent-badge">AI Agent</span>
            </div>

            {/* Response text with basic markdown parsing */}
            <div className="agent-text" 
                 dangerouslySetInnerHTML={{ __html: parseMarkdown(response.content) }} 
            />

            {/* Rich Cards */}
            {response.cards && response.cards.map((card, i) => (
              <ResponseCard key={i} card={card} />
            ))}

            <div className="agent-footer">
              <span className="agent-time">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              <span className="agent-powered">⚡ Powered by Agentic AI</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * ReasoningChain - Shows the agent's thought process
 */
function ReasoningChain({ steps }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="reasoning-chain">
      <button 
        className="reasoning-toggle"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <span className="reasoning-icon">🧠</span>
        <span>Agent Reasoning ({steps.length} steps)</span>
        <span className={`reasoning-arrow ${isExpanded ? 'open' : ''}`}>▸</span>
      </button>

      {isExpanded && (
        <div className="reasoning-steps">
          {steps.map((step, i) => (
            <div key={i} className={`reasoning-step ${step.type}`}>
              <div className="step-connector">
                <div className="step-dot" />
                {i < steps.length - 1 && <div className="step-line" />}
              </div>
              <div className="step-content">
                <div className="step-header">
                  <span className="step-icon">{step.icon}</span>
                  <span className="step-label">{step.step}</span>
                  {step.toolName && (
                    <span className="step-tool">{step.toolIcon} {step.toolName}</span>
                  )}
                </div>
                <div className="step-text"
                     dangerouslySetInnerHTML={{ __html: parseMarkdown(step.content) }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * ResponseCard - Rich card rendering for different response types
 */
function ResponseCard({ card }) {
  switch (card.type) {
    case 'translation':
      return (
        <div className="response-card translation-card">
          <div className="card-header">
            <span className="card-icon">🌐</span>
            <span className="card-title">{card.title}</span>
          </div>
          <div className="card-body">
            <div className="translation-row">
              <span className="trans-label">Original</span>
              <span className="trans-text">{card.original}</span>
            </div>
            <div className="trans-divider">
              <span className="trans-arrow-icon">↓</span>
            </div>
            <div className="translation-row translated">
              <span className="trans-label">Translated</span>
              <span className="trans-text-main">{card.translated}</span>
            </div>
            <div className="card-confidence">
              <div className="confidence-bar">
                <div 
                  className="confidence-fill"
                  style={{ width: `${card.confidence}%` }}
                />
              </div>
              <span className="confidence-text">{card.confidence}% confidence</span>
            </div>
          </div>
        </div>
      );

    case 'translation_mini':
      return (
        <div className="response-card mini-card">
          <span className="mini-flag">{card.flag}</span>
          <span className="mini-lang">{card.language}</span>
          <span className="mini-text">{card.translated}</span>
          <span className="mini-conf">{card.confidence}%</span>
        </div>
      );

    case 'language_detect':
      return (
        <div className="response-card detect-card">
          <div className="detect-result">
            <span className="detect-flag">{card.flag}</span>
            <div className="detect-info">
              <span className="detect-lang">{card.detectedLang}</span>
              <span className="detect-text">"{card.text}"</span>
            </div>
            <span className="detect-conf">{card.confidence}%</span>
          </div>
        </div>
      );

    case 'phrase_list':
      return (
        <div className="response-card phrase-card">
          <div className="card-header">
            <span className="card-icon">📚</span>
            <span className="card-title">{card.flag} {card.category} in {card.language}</span>
          </div>
          <div className="phrase-list">
            {card.phrases.map((phrase, i) => (
              <div key={i} className="phrase-item">
                <div className="phrase-en">🇬🇧 {phrase.english}</div>
                <div className="phrase-trans">{card.flag} {phrase.translated}</div>
                {phrase.pronunciation && (
                  <div className="phrase-pronunciation">{phrase.pronunciation}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      );

    case 'summary':
      return (
        <div className="response-card summary-card">
          <div className="card-header">
            <span className="card-icon">📊</span>
            <span className="card-title">Conversation Summary</span>
          </div>
          <div className="summary-stats">
            <div className="stat">
              <span className="stat-value">{card.messageCount}</span>
              <span className="stat-label">Messages</span>
            </div>
            <div className="stat">
              <span className="stat-value">{card.languages?.length || 0}</span>
              <span className="stat-label">Languages</span>
            </div>
            <div className="stat">
              <span className="stat-value">{card.sentiment?.split(' ')[0] || '😌'}</span>
              <span className="stat-label">Mood</span>
            </div>
          </div>
          {card.topics && (
            <div className="summary-topics">
              {card.topics.map((topic, i) => (
                <span key={i} className="topic-tag">{topic}</span>
              ))}
            </div>
          )}
        </div>
      );

    case 'grammar':
      return (
        <div className="response-card grammar-card">
          <div className="card-header">
            <span className="card-icon">✏️</span>
            <span className="card-title">Grammar Suggestions</span>
          </div>
          {card.suggestions?.map((sug, i) => (
            <div key={i} className="grammar-suggestion">
              <div className="grammar-type">{sug.type}</div>
              <div className="grammar-issue">⚠️ {sug.issue}</div>
              {sug.corrected && (
                <div className="grammar-corrected">✅ {sug.corrected}</div>
              )}
            </div>
          ))}
        </div>
      );

    case 'help':
      return (
        <div className="response-card help-card">
          <div className="help-commands">
            {card.commands.map((cmd, i) => (
              <div key={i} className="help-item">
                <span className="help-icon">{cmd.icon}</span>
                <div className="help-text">
                  <code className="help-command">{cmd.command}</code>
                  <span className="help-desc">{cmd.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    default:
      return null;
  }
}

/**
 * AgentThinking - Live thinking animation shown while agent processes
 */
export function AgentThinking({ currentStep }) {
  return (
    <div className="agent-thinking">
      <div className="agent-thinking-avatar">
        <span>🤖</span>
        <div className="thinking-ring" />
      </div>
      <div className="agent-thinking-content">
        <div className="thinking-header">
          <span className="thinking-label">PolyBot is thinking</span>
          <div className="thinking-dots">
            <span></span><span></span><span></span>
          </div>
        </div>
        {currentStep && (
          <div className="thinking-step-live">
            <span className="live-icon">{currentStep.icon}</span>
            <span className="live-text"
                  dangerouslySetInnerHTML={{ __html: parseMarkdown(currentStep.content) }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Simple markdown parser for bold, italic, code
 */
function parseMarkdown(text) {
  if (!text) return '';
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br/>');
}
