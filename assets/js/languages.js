export const AUTO_LANGUAGE = "auto";

export const LANGUAGES = Object.freeze([
  { code: AUTO_LANGUAGE, name: "Auto detect", voice: "en-US" },
  { code: "en", name: "English", voice: "en-US" },
  { code: "fa", name: "Persian", voice: "fa-IR" },
  { code: "ar", name: "Arabic", voice: "ar-SA" },
  { code: "tr", name: "Turkish", voice: "tr-TR" },
  { code: "az", name: "Azerbaijani", voice: "az-AZ" },
  { code: "es", name: "Spanish", voice: "es-ES" },
  { code: "fr", name: "French", voice: "fr-FR" },
  { code: "de", name: "German", voice: "de-DE" },
  { code: "it", name: "Italian", voice: "it-IT" },
  { code: "pt", name: "Portuguese", voice: "pt-PT" },
  { code: "ru", name: "Russian", voice: "ru-RU" },
  { code: "zh", name: "Chinese", voice: "zh-CN" },
  { code: "ja", name: "Japanese", voice: "ja-JP" },
  { code: "ko", name: "Korean", voice: "ko-KR" },
  { code: "hi", name: "Hindi", voice: "hi-IN" },
  { code: "ur", name: "Urdu", voice: "ur-PK" },
  { code: "nl", name: "Dutch", voice: "nl-NL" },
  { code: "sv", name: "Swedish", voice: "sv-SE" },
  { code: "pl", name: "Polish", voice: "pl-PL" },
  { code: "uk", name: "Ukrainian", voice: "uk-UA" }
]);

export function getLanguageName(code) {
  return LANGUAGES.find((language) => language.code === code)?.name || code.toUpperCase();
}

export function getVoiceLocale(code) {
  return LANGUAGES.find((language) => language.code === code)?.voice || "en-US";
}

export function populateLanguageSelect(select, { includeAuto = false, selected = "en" } = {}) {
  if (!select) return;

  const fragment = document.createDocumentFragment();
  LANGUAGES
    .filter((language) => includeAuto || language.code !== AUTO_LANGUAGE)
    .forEach((language) => {
      const option = document.createElement("option");
      option.value = language.code;
      option.textContent = language.name;
      fragment.appendChild(option);
    });

  select.replaceChildren(fragment);
  select.value = selected;
}
