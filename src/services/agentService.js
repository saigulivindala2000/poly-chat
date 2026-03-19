/**
 * PolyChat Agentic AI Service
 * 
 * Implements an autonomous AI agent with:
 * - Intent Detection & Classification
 * - Tool Selection & Execution (ReAct pattern)
 * - Multi-step Reasoning Chain
 * - Context-Aware Responses
 * - Proactive Assistance
 * 
 * Architecture: ReAct (Reason + Act) Agent Pattern
 * The agent follows: Observe → Think → Select Tool → Act → Respond
 */

import { translateText, detectLanguage, LANGUAGES, getLanguageName } from './translationService';

// ============================================
// AGENT TOOLS REGISTRY
// Each tool has: name, description, parameters, execute function
// ============================================

const AGENT_TOOLS = {
  translate: {
    name: 'translate',
    description: 'Translate text from one language to another',
    icon: '🌐',
    execute: async ({ text, sourceLang, targetLang }) => {
      const result = await translateText(text, sourceLang, targetLang);
      return {
        success: true,
        data: {
          original: text,
          translated: result.translatedText,
          sourceLang: getLanguageName(sourceLang),
          targetLang: getLanguageName(targetLang),
          confidence: Math.round((result.match || 0.85) * 100),
        },
      };
    },
  },

  detectLanguage: {
    name: 'detect_language',
    description: 'Detect the language of the given text',
    icon: '🔍',
    execute: async ({ text }) => {
      const langCode = await detectLanguage(text);
      const lang = LANGUAGES.find(l => l.code === langCode);
      return {
        success: true,
        data: {
          text: text.substring(0, 50),
          detectedLang: lang ? lang.name : langCode,
          langCode,
          flag: lang ? lang.flag : '🌐',
          confidence: 95,
        },
      };
    },
  },

  multiTranslate: {
    name: 'multi_translate',
    description: 'Translate text into multiple languages at once',
    icon: '🌏',
    execute: async ({ text, sourceLang, targetLangs }) => {
      const results = [];
      for (const targetLang of targetLangs) {
        const result = await translateText(text, sourceLang, targetLang);
        const lang = LANGUAGES.find(l => l.code === targetLang);
        results.push({
          language: lang ? lang.name : targetLang,
          flag: lang ? lang.flag : '🌐',
          translated: result.translatedText,
          confidence: Math.round((result.match || 0.85) * 100),
        });
      }
      return { success: true, data: { original: text, translations: results } };
    },
  },

  teachPhrase: {
    name: 'teach_phrase',
    description: 'Teach common phrases in a target language',
    icon: '📚',
    execute: async ({ category, targetLang }) => {
      const phrases = PHRASE_DATABASE[category] || PHRASE_DATABASE.greetings;
      const translated = [];
      for (const phrase of phrases.slice(0, 5)) {
        const result = await translateText(phrase, 'en', targetLang);
        translated.push({
          english: phrase,
          translated: result.translatedText,
          pronunciation: generatePronunciation(result.translatedText, targetLang),
        });
      }
      const lang = LANGUAGES.find(l => l.code === targetLang);
      return {
        success: true,
        data: {
          category,
          language: lang ? lang.name : targetLang,
          flag: lang ? lang.flag : '🌐',
          phrases: translated,
        },
      };
    },
  },

  summarize: {
    name: 'summarize',
    description: 'Summarize conversation or text',
    icon: '📝',
    execute: async ({ messages }) => {
      const msgCount = messages.length;
      const languages = [...new Set(messages.map(m => m.senderLang))];
      const langNames = languages.map(l => getLanguageName(l));
      const topics = extractTopics(messages);
      
      return {
        success: true,
        data: {
          messageCount: msgCount,
          languages: langNames,
          topics,
          summary: generateSummary(messages),
          sentiment: analyzeSentiment(messages),
        },
      };
    },
  },

  grammarCheck: {
    name: 'grammar_check',
    description: 'Check and correct grammar in text',
    icon: '✏️',
    execute: async ({ text, language }) => {
      const suggestions = analyzeGrammar(text, language);
      return {
        success: true,
        data: {
          original: text,
          language: getLanguageName(language),
          suggestions,
          corrected: suggestions.length > 0 ? suggestions[0].corrected : text,
        },
      };
    },
  },

  culturalContext: {
    name: 'cultural_context',
    description: 'Provide cultural context for a phrase or concept',
    icon: '🏛️',
    execute: async ({ phrase, culture }) => {
      const context = getCulturalContext(phrase, culture);
      return { success: true, data: context };
    },
  },

  wordDefinition: {
    name: 'word_definition',
    description: 'Look up word definition and etymology',
    icon: '📖',
    execute: async ({ word, language }) => {
      const definition = getWordDefinition(word, language);
      return { success: true, data: definition };
    },
  },
};

// ============================================
// PHRASE DATABASE for teaching
// ============================================

const PHRASE_DATABASE = {
  greetings: [
    'Hello, how are you?',
    'Good morning!',
    'Nice to meet you.',
    'How is your day going?',
    'See you later!',
  ],
  travel: [
    'Where is the nearest hotel?',
    'How much does this cost?',
    'Can you help me please?',
    'I would like to order food.',
    'Where is the train station?',
  ],
  business: [
    'Let us schedule a meeting.',
    'Please send me the report.',
    'I agree with your proposal.',
    'When is the deadline?',
    'Thank you for your time.',
  ],
  emergency: [
    'I need help!',
    'Please call an ambulance.',
    'Where is the hospital?',
    'I am lost.',
    'Can you call the police?',
  ],
  casual: [
    'What do you like to do for fun?',
    'Have you watched any good movies?',
    'What is your favorite food?',
    'The weather is nice today!',
    'Let us grab coffee sometime.',
  ],
};

// ============================================
// INTENT CLASSIFICATION
// ============================================

const INTENT_PATTERNS = [
  {
    intent: 'translate',
    patterns: [/translate\s+["']?(.+?)["']?\s+(to|into)\s+(\w+)/i, /how\s+do\s+you\s+say\s+["']?(.+?)["']?\s+in\s+(\w+)/i, /what\s+is\s+["']?(.+?)["']?\s+in\s+(\w+)/i],
    handler: 'handleTranslateIntent',
  },
  {
    intent: 'multi_translate',
    patterns: [/translate\s+["']?(.+?)["']?\s+to\s+all/i, /translate\s+["']?(.+?)["']?\s+to\s+multiple/i, /say\s+["']?(.+?)["']?\s+in\s+all\s+languages/i],
    handler: 'handleMultiTranslateIntent',
  },
  {
    intent: 'detect_language',
    patterns: [/what\s+language\s+is\s+(this|that|["'].+?["'])/i, /detect\s+language/i, /which\s+language/i, /identify.*language/i],
    handler: 'handleDetectIntent',
  },
  {
    intent: 'teach',
    patterns: [/teach\s+me\s+(\w+)/i, /learn\s+(\w+)/i, /common\s+phrases?\s+in\s+(\w+)/i, /how\s+to\s+speak\s+(\w+)/i, /basic\s+(\w+)\s+phrases/i],
    handler: 'handleTeachIntent',
  },
  {
    intent: 'summarize',
    patterns: [/summarize/i, /summary/i, /recap/i, /what\s+did\s+we\s+(talk|discuss|say)/i],
    handler: 'handleSummarizeIntent',
  },
  {
    intent: 'grammar',
    patterns: [/grammar/i, /correct\s+(this|my)/i, /check\s+(this|my)\s+(grammar|writing|text)/i, /fix\s+(this|my)/i],
    handler: 'handleGrammarIntent',
  },
  {
    intent: 'help',
    patterns: [/help/i, /what\s+can\s+you\s+do/i, /commands/i, /features/i, /capabilities/i],
    handler: 'handleHelpIntent',
  },
  {
    intent: 'greeting',
    patterns: [/^(hi|hello|hey|hola|namaste|bonjour|hallo)\b/i, /^good\s+(morning|afternoon|evening)/i],
    handler: 'handleGreetingIntent',
  },
];

// ============================================
// AGENT CLASS - The Core Agentic AI
// ============================================

class PolyAgent {
  constructor() {
    this.tools = AGENT_TOOLS;
    this.conversationMemory = [];
    this.reasoningChain = [];
    this.isProcessing = false;
  }

  /**
   * Main agent entry point - Process a user message
   * Follows the ReAct pattern: Reason → Act → Observe → Respond
   * 
   * @param {string} userMessage - The user's message
   * @param {object} context - Current conversation context
   * @returns {AsyncGenerator} - Yields reasoning steps and final response
   */
  async *processMessage(userMessage, context = {}) {
    this.isProcessing = true;
    this.reasoningChain = [];

    try {
      // STEP 1: OBSERVE - Analyze the input
      yield {
        type: 'thinking',
        step: 'observe',
        content: 'Analyzing your message...',
        icon: '👁️',
      };

      await delay(400);

      // STEP 2: THINK - Classify intent
      const intent = this.classifyIntent(userMessage);
      
      yield {
        type: 'thinking',
        step: 'classify',
        content: `Detected intent: **${intent.intent}** (confidence: ${intent.confidence}%)`,
        icon: '🧠',
      };

      await delay(300);

      // STEP 3: PLAN - Select tools
      const plan = this.createExecutionPlan(intent, userMessage, context);
      
      yield {
        type: 'thinking',
        step: 'plan',
        content: `Execution plan: ${plan.steps.map(s => `${s.tool.icon} ${s.tool.name}`).join(' → ')}`,
        icon: '📋',
      };

      await delay(300);

      // STEP 4: ACT - Execute tools
      const results = [];
      for (const step of plan.steps) {
        yield {
          type: 'tool_call',
          step: 'execute',
          toolName: step.tool.name,
          toolIcon: step.tool.icon,
          content: `Using tool: **${step.tool.name}**...`,
          icon: '⚡',
        };

        await delay(200);

        const result = await step.tool.execute(step.params);
        results.push({ tool: step.tool.name, result });

        yield {
          type: 'tool_result',
          step: 'result',
          toolName: step.tool.name,
          toolIcon: step.tool.icon,
          content: `Tool **${step.tool.name}** completed successfully`,
          data: result.data,
          icon: '✅',
        };

        await delay(200);
      }

      // STEP 5: RESPOND - Generate final response
      const response = this.generateResponse(intent, results, userMessage, context);
      
      yield {
        type: 'response',
        step: 'respond',
        content: response.text,
        data: response.data,
        cards: response.cards,
        icon: '💬',
      };

      // Store in memory
      this.conversationMemory.push({
        userMessage,
        intent: intent.intent,
        response: response.text,
        timestamp: Date.now(),
      });

    } catch (error) {
      yield {
        type: 'error',
        step: 'error',
        content: `I encountered an issue: ${error.message}. Let me try a different approach.`,
        icon: '⚠️',
      };
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Classify the intent of a user message
   */
  classifyIntent(message) {
    for (const intentDef of INTENT_PATTERNS) {
      for (const pattern of intentDef.patterns) {
        const match = message.match(pattern);
        if (match) {
          return {
            intent: intentDef.intent,
            handler: intentDef.handler,
            match,
            confidence: 92,
            raw: message,
          };
        }
      }
    }

    // Default: treat as general chat
    return {
      intent: 'general',
      handler: 'handleGeneralIntent',
      match: null,
      confidence: 70,
      raw: message,
    };
  }

  /**
   * Create a multi-step execution plan based on intent
   */
  createExecutionPlan(intent, message, context) {
    const steps = [];

    switch (intent.intent) {
      case 'translate': {
        const targetLang = findLanguageCode(intent.match[intent.match.length - 1]);
        const textToTranslate = intent.match[1];
        steps.push({
          tool: this.tools.detectLanguage,
          params: { text: textToTranslate },
        });
        steps.push({
          tool: this.tools.translate,
          params: {
            text: textToTranslate,
            sourceLang: 'en',
            targetLang: targetLang || 'hi',
          },
        });
        break;
      }

      case 'multi_translate': {
        const text = intent.match[1];
        steps.push({
          tool: this.tools.multiTranslate,
          params: {
            text,
            sourceLang: 'en',
            targetLangs: ['hi', 'es', 'fr', 'de', 'ja', 'zh', 'ar', 'pt', 'te'],
          },
        });
        break;
      }

      case 'detect_language': {
        // Find quoted text or use last received message
        const quotedText = message.match(/["'](.+?)["']/);
        const textToDetect = quotedText ? quotedText[1] : (context.lastReceivedMessage || message);
        steps.push({
          tool: this.tools.detectLanguage,
          params: { text: textToDetect },
        });
        break;
      }

      case 'teach': {
        const langName = intent.match[1];
        const targetLang = findLanguageCode(langName) || 'hi';
        const category = detectPhraseCategory(message);
        steps.push({
          tool: this.tools.teachPhrase,
          params: { category, targetLang },
        });
        break;
      }

      case 'summarize': {
        steps.push({
          tool: this.tools.summarize,
          params: { messages: context.messages || [] },
        });
        break;
      }

      case 'grammar': {
        const textToCheck = message.replace(/^(check|correct|fix|grammar)\s*(this|my)?\s*(grammar|writing|text|sentence)?\s*:?\s*/i, '');
        steps.push({
          tool: this.tools.grammarCheck,
          params: {
            text: textToCheck || context.lastMessage || message,
            language: context.currentLang || 'en',
          },
        });
        break;
      }

      case 'greeting':
      case 'help':
      case 'general':
        // No tool needed for these — handled directly in generateResponse
        break;

      default:
        break;
    }

    return { steps, intent };
  }

  /**
   * Generate the final response based on intent and tool results
   */
  generateResponse(intent, results, message, context) {
    switch (intent.intent) {
      case 'translate': {
        const detectResult = results.find(r => r.tool === 'detect_language');
        const translateResult = results.find(r => r.tool === 'translate');
        const data = translateResult?.result?.data;
        if (!data) return { text: "I couldn't translate that. Please try again.", data: null };
        return {
          text: `Here's the translation:`,
          data,
          cards: [{
            type: 'translation',
            title: `${data.sourceLang} → ${data.targetLang}`,
            original: data.original,
            translated: data.translated,
            confidence: data.confidence,
          }],
        };
      }

      case 'multi_translate': {
        const data = results[0]?.result?.data;
        if (!data) return { text: "Couldn't do multi-translation.", data: null };
        return {
          text: `Here's "${data.original}" in ${data.translations.length} languages:`,
          data,
          cards: data.translations.map(t => ({
            type: 'translation_mini',
            flag: t.flag,
            language: t.language,
            translated: t.translated,
            confidence: t.confidence,
          })),
        };
      }

      case 'detect_language': {
        const data = results[0]?.result?.data;
        if (!data) return { text: "Couldn't detect the language.", data: null };
        return {
          text: `I detected that the text is in **${data.flag} ${data.detectedLang}** (${data.confidence}% confidence).`,
          data,
          cards: [{
            type: 'language_detect',
            ...data,
          }],
        };
      }

      case 'teach': {
        const data = results[0]?.result?.data;
        if (!data) return { text: "Couldn't load phrases. Try again!", data: null };
        return {
          text: `Here are some **${data.category}** phrases in ${data.flag} **${data.language}**:`,
          data,
          cards: [{
            type: 'phrase_list',
            ...data,
          }],
        };
      }

      case 'summarize': {
        const data = results[0]?.result?.data;
        if (!data) return { text: "No conversation to summarize yet!", data: null };
        return {
          text: data.summary,
          data,
          cards: [{
            type: 'summary',
            ...data,
          }],
        };
      }

      case 'grammar': {
        const data = results[0]?.result?.data;
        if (!data) return { text: "Couldn't check grammar.", data: null };
        return {
          text: data.suggestions.length > 0
            ? `I found ${data.suggestions.length} suggestion(s) for improvement:`
            : `Your text looks good! No grammar issues found. ✨`,
          data,
          cards: data.suggestions.length > 0 ? [{
            type: 'grammar',
            ...data,
          }] : null,
        };
      }

      case 'help':
        return {
          text: "I'm **PolyBot**, your AI language assistant! Here's what I can do:",
          cards: [{
            type: 'help',
            commands: [
              { icon: '🌐', command: 'Translate "hello" to Spanish', desc: 'Translate text' },
              { icon: '🌏', command: 'Translate "hello" to all', desc: 'Multi-language translation' },
              { icon: '🔍', command: 'What language is "Bonjour"?', desc: 'Detect language' },
              { icon: '📚', command: 'Teach me Hindi', desc: 'Learn common phrases' },
              { icon: '📝', command: 'Summarize chat', desc: 'Conversation summary' },
              { icon: '✏️', command: 'Check grammar: I goes to store', desc: 'Grammar correction' },
              { icon: '💬', command: 'Just chat with me!', desc: 'General conversation' },
            ],
          }],
        };

      case 'greeting':
        const greetings = [
          "👋 Hello! I'm **PolyBot**, your AI language companion. I can translate, teach phrases, detect languages, and more! Try saying *\"help\"* to see what I can do.",
          "🌟 Hey there! Ready to break some language barriers? Ask me to translate something, or type *\"help\"* to explore my capabilities!",
          "🙏 Namaste! I'm **PolyBot**. I speak 14+ languages and I'm here to help! What would you like to do today?",
        ];
        return {
          text: greetings[Math.floor(Math.random() * greetings.length)],
          data: null,
          cards: null,
        };

      default:
        return this.handleGeneralChat(message, context);
    }
  }

  /**
   * Handle general conversational messages
   */
  handleGeneralChat(message, context) {
    const responses = [
      `That's interesting! 💡 Did you know I can translate that into 14+ languages? Just say *"translate '${message.substring(0, 20)}...' to Spanish"*.`,
      `Great message! 🌐 Would you like me to translate it? I support English, Hindi, Spanish, Mandarin, French, German, Arabic, Japanese, and more!`,
      `I'd love to help more! Try asking me to *"teach me Hindi"* or *"translate something"*. I'm your AI language companion! 🤖`,
      `Nice! 😊 As a language AI agent, I can do a lot — try *"help"* to see my full capabilities, or ask me to translate anything!`,
    ];

    return {
      text: responses[Math.floor(Math.random() * responses.length)],
      data: null,
      cards: null,
    };
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function findLanguageCode(name) {
  if (!name) return null;
  const lower = name.toLowerCase().trim();
  const lang = LANGUAGES.find(
    l => l.name.toLowerCase() === lower ||
         l.nativeName.toLowerCase() === lower ||
         l.code === lower
  );
  return lang ? lang.code : null;
}

function detectPhraseCategory(message) {
  const lower = message.toLowerCase();
  if (/travel|trip|hotel|airport|station/.test(lower)) return 'travel';
  if (/business|meeting|work|office/.test(lower)) return 'business';
  if (/emergency|help|hospital|police/.test(lower)) return 'emergency';
  if (/casual|fun|friend|movie/.test(lower)) return 'casual';
  return 'greetings';
}

function generatePronunciation(text, langCode) {
  // Simple phonetic approximation for demo
  const pronunciationMap = {
    'hi': '(Hindi phonetic)',
    'es': '(as written)',
    'fr': '(French phonetic)',
    'de': '(German phonetic)',
    'ja': '(Japanese phonetic)',
    'zh': '(Mandarin pinyin)',
    'ar': '(Arabic phonetic)',
    'te': '(Telugu phonetic)',
    'ko': '(Korean phonetic)',
    'pt': '(as written)',
    'ru': '(Russian phonetic)',
    'it': '(as written)',
    'ta': '(Tamil phonetic)',
  };
  return pronunciationMap[langCode] || '';
}

function extractTopics(messages) {
  if (!messages || messages.length === 0) return ['No topics yet'];
  const topics = new Set();
  
  for (const msg of messages) {
    const text = msg.text.toLowerCase();
    if (/translat|language/.test(text)) topics.add('Translation');
    if (/hello|hi|hey|greet/.test(text)) topics.add('Greetings');
    if (/work|project|app/.test(text)) topics.add('Work & Projects');
    if (/good|great|awesome|amazing/.test(text)) topics.add('Positive Feedback');
    if (/show|demo|look/.test(text)) topics.add('Demonstrations');
  }
  
  return topics.size > 0 ? Array.from(topics) : ['General Conversation'];
}

function generateSummary(messages) {
  if (!messages || messages.length === 0) {
    return "There's no conversation to summarize yet. Start chatting first!";
  }
  
  const senders = [...new Set(messages.map(m => m.senderName))];
  const msgCount = messages.length;
  const topics = extractTopics(messages);
  const sentiment = analyzeSentiment(messages);
  
  return `📊 **Conversation Summary**\n\n` +
    `• **${msgCount} messages** exchanged between ${senders.join(' and ')}\n` +
    `• **Topics discussed:** ${topics.join(', ')}\n` +
    `• **Overall mood:** ${sentiment}\n` +
    `• **Languages used:** Multiple languages with real-time translation`;
}

function analyzeSentiment(messages) {
  if (!messages || messages.length === 0) return '😐 Neutral';
  
  const positiveWords = /good|great|awesome|amazing|love|wonderful|happy|thanks|nice|beautiful|excellent/i;
  const negativeWords = /bad|terrible|hate|awful|angry|sad|upset|wrong|problem|issue/i;
  
  let positiveCount = 0;
  let negativeCount = 0;
  
  for (const msg of messages) {
    if (positiveWords.test(msg.text)) positiveCount++;
    if (negativeWords.test(msg.text)) negativeCount++;
  }
  
  if (positiveCount > negativeCount) return '😊 Positive & Friendly';
  if (negativeCount > positiveCount) return '😔 Could be better';
  return '😌 Neutral & Casual';
}

function analyzeGrammar(text, language) {
  // Simplified grammar checker for demo
  const suggestions = [];
  
  if (language === 'en') {
    // Common English grammar issues
    if (/\bi\s+[a-z]/i.test(text) && !/\bI\s/.test(text)) {
      suggestions.push({
        type: 'capitalization',
        issue: '"i" should be capitalized to "I"',
        corrected: text.replace(/\bi\b/g, 'I'),
      });
    }
    if (/\b(he|she|it)\s+(go|have|do)\b/i.test(text)) {
      suggestions.push({
        type: 'subject-verb agreement',
        issue: 'Subject-verb agreement issue detected',
        corrected: text.replace(/\b(he|she|it)\s+go\b/gi, '$1 goes')
          .replace(/\b(he|she|it)\s+have\b/gi, '$1 has')
          .replace(/\b(he|she|it)\s+do\b/gi, '$1 does'),
      });
    }
    if (/\byour\s+(right|welcome|the\s+best)/i.test(text)) {
      suggestions.push({
        type: 'your/you\'re',
        issue: 'Consider using "you\'re" (you are) instead of "your"',
        corrected: text.replace(/\byour\s+(right|welcome|the\s+best)/gi, "you're $1"),
      });
    }
    if (/\b(their|there)\s+(is|are|was|going)/i.test(text)) {
      suggestions.push({
        type: 'there/their',
        issue: 'Check "there" vs "their" usage',
        corrected: text,
      });
    }
  }

  return suggestions;
}

function getCulturalContext(phrase, culture) {
  return {
    phrase,
    culture,
    context: `In ${culture} culture, this phrase carries specific nuances. Understanding cultural context helps avoid miscommunication.`,
    tips: [
      'Always consider the formality level of the context',
      'Body language and tone matter as much as words',
      'Some phrases have different meanings in different regions',
    ],
  };
}

function getWordDefinition(word, language) {
  return {
    word,
    language: getLanguageName(language),
    definition: `A commonly used word in ${getLanguageName(language)}.`,
    partOfSpeech: 'Noun/Verb/Adjective',
    examples: [`Example usage of "${word}" in a sentence.`],
    etymology: `Derived from historical linguistic roots.`,
  };
}

// ============================================
// SINGLETON EXPORT
// ============================================

export const polyAgent = new PolyAgent();
export { AGENT_TOOLS };
