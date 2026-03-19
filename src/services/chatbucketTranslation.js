// ChatBucket Translation Service
// Uses MyMemory free API — no key needed

const MYMEMORY_API = 'https://api.mymemory.translated.net/get';
const translationCache = new Map();

export async function translateText(text, fromLang, toLang) {
  if (!text?.trim() || fromLang === toLang) {
    return { translatedText: text, confidence: 1.0 };
  }

  const cacheKey = `${fromLang}|${toLang}|${text.substring(0, 50)}`;
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey);
  }

  try {
    const url = `${MYMEMORY_API}?q=${encodeURIComponent(text)}&langpair=${fromLang}|${toLang}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.responseStatus === 200) {
      const result = {
        translatedText: data.responseData.translatedText,
        confidence: data.responseData.match || 0.85,
      };
      translationCache.set(cacheKey, result);
      return result;
    }
  } catch (e) {
    console.warn('Translation failed:', e);
  }

  return { translatedText: text, confidence: 0 };
}

export async function translateWithGroq(text, fromLang, toLang, groqClient, model) {
  if (!groqClient || fromLang === toLang) {
    return translateText(text, fromLang, toLang);
  }

  try {
    const response = await groqClient.chat.completions.create({
      model,
      messages: [
        {
          role: 'system',
          content: `You are a professional multilingual translator. Translate the given text from ${fromLang} to ${toLang}. Return ONLY the translated text, nothing else. Preserve tone, emotion, and context exactly.`,
        },
        { role: 'user', content: text },
      ],
      max_tokens: 500,
      temperature: 0.3,
    });

    const translated = response.choices[0]?.message?.content?.trim();
    if (translated) {
      return { translatedText: translated, confidence: 0.95 };
    }
  } catch (e) {
    console.warn('Groq translation failed, fallback to MyMemory:', e);
  }

  return translateText(text, fromLang, toLang);
}
