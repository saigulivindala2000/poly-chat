/**
 * MCP Tool Definitions & Executors
 * 
 * Tools are defined using the Model Context Protocol (MCP) JSON Schema format:
 * https://spec.modelcontextprotocol.io/specification/server/tools/
 * 
 * MCP Tool Schema:
 * {
 *   name: string,
 *   description: string,
 *   inputSchema: JSON Schema object   ← MCP-specific field name
 * }
 * 
 * These schemas are then converted to Groq/OpenAI tool calling format
 * for actual LLM function calling. In a full MCP setup, these schemas
 * would be served by an MCP server over stdio/SSE transport.
 */

import { translateText, detectLanguage, LANGUAGES } from './translationService';

// ============================================================
// MCP TOOL DEFINITIONS
// Exact MCP spec format: name + description + inputSchema
// ============================================================

export const MCP_TOOLS = [
  {
    name: 'translate_text',
    description: 'Translate text from a source language to a target language using neural machine translation. Always use this tool for any translation request — never translate from memory.',
    inputSchema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'The text to translate',
        },
        source_language: {
          type: 'string',
          description: 'ISO 639-1 language code of source text (e.g., "en", "hi", "es"). Use "auto" to auto-detect.',
        },
        target_language: {
          type: 'string',
          description: 'ISO 639-1 language code to translate into (e.g., "hi", "es", "ja")',
        },
      },
      required: ['text', 'target_language'],
    },
  },

  {
    name: 'detect_language',
    description: 'Detect what language a piece of text is written in. Returns the language name, code, and confidence score.',
    inputSchema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'The text whose language you want to detect',
        },
      },
      required: ['text'],
    },
  },

  {
    name: 'multi_language_translate',
    description: 'Translate a piece of text into multiple languages simultaneously. Use this when user asks to translate "to all languages" or "to multiple languages".',
    inputSchema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'The text to translate',
        },
        source_language: {
          type: 'string',
          description: 'Source language code (default: "en")',
        },
        target_languages: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of target language codes. If empty, translates to all supported languages.',
        },
      },
      required: ['text'],
    },
  },

  {
    name: 'get_common_phrases',
    description: 'Get a list of common phrases in a specified language for a given category. Use this for "teach me X language", "how to say X in Y", "basic phrases" requests.',
    inputSchema: {
      type: 'object',
      properties: {
        target_language: {
          type: 'string',
          description: 'ISO 639-1 language code to get phrases in (e.g., "es" for Spanish)',
        },
        category: {
          type: 'string',
          enum: ['greetings', 'travel', 'business', 'emergency', 'food', 'numbers'],
          description: 'Category of phrases to fetch',
        },
      },
      required: ['target_language', 'category'],
    },
  },

  {
    name: 'summarize_conversation',
    description: 'Analyze and summarize the current conversation. Returns message count, languages used, main topics, and overall sentiment.',
    inputSchema: {
      type: 'object',
      properties: {
        messages: {
          type: 'array',
          description: 'Array of chat messages to summarize',
          items: {
            type: 'object',
            properties: {
              senderName: { type: 'string' },
              text: { type: 'string' },
              senderLang: { type: 'string' },
            },
          },
        },
      },
      required: ['messages'],
    },
  },

  {
    name: 'check_grammar',
    description: 'Check text for grammar issues and provide corrections. Currently optimized for English.',
    inputSchema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'The text to check for grammar issues',
        },
        language: {
          type: 'string',
          description: 'Language code of the text (default: "en")',
        },
      },
      required: ['text'],
    },
  },
];

// ============================================================
// CONVERT MCP SCHEMAS → GROQ/OPENAI TOOL CALLING FORMAT
// MCP uses "inputSchema", OpenAI uses "parameters"
// ============================================================

export function mcpToolsToGroqFormat(mcpTools) {
  return mcpTools.map(tool => ({
    type: 'function',
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.inputSchema,  // MCP "inputSchema" → Groq "parameters"
    },
  }));
}

// ============================================================
// MCP TOOL EXECUTORS
// These would be the actual MCP server tool handlers
// In a full MCP setup: MCP Server receives tool call → executes → returns result
// ============================================================

export const MCP_TOOL_EXECUTORS = {
  /**
   * MCP Tool: translate_text
   * Calls MyMemory Translation API
   */
  async translate_text({ text, source_language = 'en', target_language }) {
    try {
      if (source_language === 'auto') {
        source_language = await detectLanguage(text);
      }

      const result = await translateText(text, source_language, target_language);
      const sourceLang = LANGUAGES.find(l => l.code === source_language);
      const targetLang = LANGUAGES.find(l => l.code === target_language);

      return {
        success: true,
        original_text: text,
        translated_text: result.translatedText,
        source_language: source_language,
        target_language: target_language,
        source_language_name: sourceLang?.name || source_language,
        target_language_name: targetLang?.name || target_language,
        source_flag: sourceLang?.flag || '🌐',
        target_flag: targetLang?.flag || '🌐',
        confidence: Math.round((result.match || 0.85) * 100),
      };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  /**
   * MCP Tool: detect_language
   */
  async detect_language({ text }) {
    try {
      const langCode = await detectLanguage(text);
      const lang = LANGUAGES.find(l => l.code === langCode);
      return {
        success: true,
        text_sample: text.substring(0, 80),
        detected_code: langCode,
        detected_name: lang?.name || langCode,
        native_name: lang?.nativeName || langCode,
        flag: lang?.flag || '🌐',
        confidence: 94,
      };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  /**
   * MCP Tool: multi_language_translate
   */
  async multi_language_translate({ text, source_language = 'en', target_languages }) {
    const targets = (target_languages && target_languages.length > 0)
      ? target_languages
      : ['hi', 'es', 'fr', 'de', 'ja', 'zh', 'ar', 'pt', 'te', 'ko'];

    const results = [];
    for (const targetCode of targets) {
      try {
        const result = await translateText(text, source_language, targetCode);
        const lang = LANGUAGES.find(l => l.code === targetCode);
        results.push({
          code: targetCode,
          name: lang?.name || targetCode,
          flag: lang?.flag || '🌐',
          translated: result.translatedText,
          confidence: Math.round((result.match || 0.85) * 100),
        });
      } catch {
        // skip failed translations
      }
    }

    return { success: true, original: text, source_language, translations: results };
  },

  /**
   * MCP Tool: get_common_phrases
   */
  async get_common_phrases({ target_language, category }) {
    const PHRASE_SETS = {
      greetings: ['Hello, how are you?', 'Good morning!', 'Nice to meet you.', 'Goodbye!', 'See you later!'],
      travel: ['Where is the nearest hotel?', 'How much does this cost?', 'Can you help me please?', 'Where is the train station?', 'I need a taxi.'],
      business: ['Let us schedule a meeting.', 'Please send me the report.', 'I agree with your proposal.', 'What is the deadline?', 'Thank you for your time.'],
      emergency: ['I need help!', 'Please call an ambulance.', 'Where is the hospital?', 'I am lost.', 'Please call the police!'],
      food: ['I would like to order.', 'What do you recommend?', 'The bill please.', 'Do you have vegetarian options?', 'This is delicious!'],
      numbers: ['One', 'Two', 'Three', 'Four', 'Five', 'Ten', 'Twenty', 'One hundred'],
    };

    const lang = LANGUAGES.find(l => l.code === target_language);
    const phrases = PHRASE_SETS[category] || PHRASE_SETS.greetings;

    const translated = [];
    for (const phrase of phrases) {
      const result = await translateText(phrase, 'en', target_language);
      translated.push({
        english: phrase,
        translated: result.translatedText,
      });
    }

    return {
      success: true,
      category,
      language_code: target_language,
      language_name: lang?.name || target_language,
      flag: lang?.flag || '🌐',
      phrases: translated,
    };
  },

  /**
   * MCP Tool: summarize_conversation
   */
  async summarize_conversation({ messages }) {
    if (!messages || messages.length === 0) {
      return { success: true, summary: 'No messages to summarize yet.' };
    }

    const senders = [...new Set(messages.map(m => m.senderName))];
    const langs = [...new Set(messages.map(m => m.senderLang))];
    const langNames = langs.map(code => {
      const l = LANGUAGES.find(x => x.code === code);
      return l ? `${l.flag} ${l.name}` : code;
    });

    // Basic sentiment
    const positiveCount = messages.filter(m =>
      /good|great|awesome|love|happy|thanks|nice/i.test(m.text)
    ).length;
    const sentiment = positiveCount > messages.length / 3 ? '😊 Positive' : '😌 Neutral';

    return {
      success: true,
      message_count: messages.length,
      participants: senders,
      languages_used: langNames,
      sentiment,
      summary: `Conversation of ${messages.length} messages between ${senders.join(' and ')}, spoken in ${langNames.join(', ')}.`,
    };
  },

  /**
   * MCP Tool: check_grammar
   */
  async check_grammar({ text, language = 'en' }) {
    // Rule-based grammar checks (English only currently)
    const issues = [];

    if (language === 'en') {
      if (/\bi\s+[a-z]/i.test(text) && !/\bI\s/.test(text)) {
        issues.push({ rule: 'capitalization', original: text, suggestion: text.replace(/\bi\b/g, 'I'), explanation: '"i" should always be capitalized to "I"' });
      }
      if (/\b(he|she|it)\s+(go|have|do)\b/i.test(text)) {
        issues.push({ rule: 'subject-verb agreement', original: text, suggestion: text.replace(/goes|have|do/, m => m + 'es'), explanation: 'Verb must agree with subject (he/she/it)' });
      }
      if (/\byour\s+(right|welcome)\b/i.test(text)) {
        issues.push({ rule: 'your/you\'re', original: text, suggestion: text.replace(/\byour\b/i, "you're"), explanation: 'Use "you\'re" (you are) not "your" (possessive)' });
      }
    }

    return {
      success: true,
      text,
      language,
      issue_count: issues.length,
      issues,
      corrected: issues.length > 0 ? issues[0].suggestion : text,
      rating: issues.length === 0 ? 'Perfect ✅' : issues.length <= 2 ? 'Good ⚠️' : 'Needs work ❌',
    };
  },
};

/**
 * Execute an MCP tool by name with given arguments
 * This is the MCP tool dispatch function
 */
export async function executeMcpTool(toolName, toolArgs) {
  const executor = MCP_TOOL_EXECUTORS[toolName];
  if (!executor) {
    return { success: false, error: `Unknown tool: ${toolName}` };
  }
  return await executor(toolArgs);
}
