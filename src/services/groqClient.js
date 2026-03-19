/**
 * Groq LLM Client
 * 
 * Real LLM integration using Groq's ultra-fast inference API.
 * Model: llama-3.3-70b-versatile (latest Meta LLaMA 3.3)
 * 
 * Groq supports OpenAI-compatible API including:
 *  - Chat completions
 *  - Tool calling / Function calling
 *  - Streaming
 */

import Groq from 'groq-sdk';

// Groq client singleton — dangerouslyAllowBrowser is required for
// frontend apps. In production, proxy through a backend server.
let groqClient = null;

export function getGroqClient() {
  if (!groqClient) {
    const apiKey = import.meta.env.VITE_GROQ_API_KEY;

    if (!apiKey || apiKey === 'your_groq_api_key_here') {
      throw new Error(
        'GROQ API key not set. Add VITE_GROQ_API_KEY to your .env file.\n' +
        'Get a free key at: https://console.groq.com'
      );
    }

    groqClient = new Groq({
      apiKey,
      dangerouslyAllowBrowser: true, // OK for demos; use a backend proxy in production
    });
  }
  return groqClient;
}

// Model to use — llama-3.3-70b-versatile is Groq's most capable model
export const GROQ_MODEL = 'llama-3.3-70b-versatile';

// System prompt that defines PolyBot's persona and capabilities
export const SYSTEM_PROMPT = `You are PolyBot, an expert AI language assistant embedded in PolyChat — a multilingual communication app.

You help users with:
- Translating text between 14+ languages
- Teaching common phrases in any language  
- Detecting what language a text is written in
- Translating text into multiple languages simultaneously
- Summarizing conversations
- Checking and correcting grammar
- Providing cultural context for phrases

You have access to a set of tools. When a user asks you to do something, ALWAYS use the appropriate tool rather than answering from memory (especially for translations — always call the translate tool). 

After receiving a tool result, synthesize it into a friendly, helpful response. Be concise but informative. Use emojis where appropriate to make responses engaging.

Supported languages: English (en), Hindi (hi), Spanish (es), Mandarin (zh), French (fr), German (de), Arabic (ar), Japanese (ja), Portuguese (pt), Telugu (te), Korean (ko), Russian (ru), Italian (it), Tamil (ta).`;
