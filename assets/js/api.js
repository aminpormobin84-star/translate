import { AUTO_LANGUAGE } from "./languages.js";

const DEFAULT_ENDPOINT = "https://api.mymemory.translated.net/get";

function decodeHtmlEntities(value = "") {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = value;
  return textarea.value;
}

function hasPersianCharacters(text) {
  return /[\u067E\u0686\u0698\u06AF\u06CC]/.test(text);
}

function detectByScript(text) {
  const sample = text.trim();
  if (!sample) return "en";

  if (/[\u0600-\u06FF]/.test(sample)) return hasPersianCharacters(sample) ? "fa" : "ar";
  if (/[\u0400-\u04FF]/.test(sample)) return "ru";
  if (/[\u4E00-\u9FFF]/.test(sample)) return "zh";
  if (/[\u3040-\u30FF]/.test(sample)) return "ja";
  if (/[\uAC00-\uD7AF]/.test(sample)) return "ko";
  if (/[\u0900-\u097F]/.test(sample)) return "hi";
  if (/[ğüşöçıİ]/i.test(sample)) return "tr";
  if (/[əğıöşüç]/i.test(sample)) return "az";
  if (/[ñ¿¡]/i.test(sample)) return "es";
  if (/[àâæçéèêëîïôœùûüÿ]/i.test(sample)) return "fr";
  if (/[äöüß]/i.test(sample)) return "de";
  if (/[ąćęłńóśźż]/i.test(sample)) return "pl";
  if (/[іїєґ]/i.test(sample)) return "uk";

  return navigator.language?.split("-")[0] || "en";
}

export class TranslationProvider {
  constructor({ endpoint = DEFAULT_ENDPOINT } = {}) {
    this.endpoint = endpoint;
  }

  async detectLanguage(text) {
    return detectByScript(text);
  }

  async translate({ text, source = AUTO_LANGUAGE, target = "en" }) {
    const cleanText = text.trim();
    if (!cleanText) throw new Error("Please enter text before translating.");
    if (!target || target === AUTO_LANGUAGE) throw new Error("Please choose a target language.");

    const detectedSource = source === AUTO_LANGUAGE ? await this.detectLanguage(cleanText) : source;

    if (detectedSource === target) {
      return {
        original: cleanText,
        translated: cleanText,
        source: detectedSource,
        target,
        provider: "Same-language passthrough",
        detectedSource
      };
    }

    const url = new URL(this.endpoint);
    url.searchParams.set("q", cleanText);
    url.searchParams.set("langpair", `${detectedSource}|${target}`);

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      throw new Error("The translation service is unavailable right now.");
    }

    const data = await response.json();
    const rawTranslation = data?.responseData?.translatedText || data?.matches?.[0]?.translation;

    if (!rawTranslation) {
      throw new Error(data?.responseDetails || "No translation was returned by the provider.");
    }

    return {
      original: cleanText,
      translated: decodeHtmlEntities(rawTranslation),
      source: detectedSource,
      target,
      provider: "MyMemory",
      detectedSource,
      match: data?.responseData?.match ?? null
    };
  }
}
