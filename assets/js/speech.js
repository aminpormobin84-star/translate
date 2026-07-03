import { getVoiceLocale } from "./languages.js";

export class SpeechService {
  constructor(notifier) {
    this.notifier = notifier;
    this.synth = window.speechSynthesis;
    this.voices = [];
    this.loadVoices();
  }

  loadVoices() {
    if (!this.synth) return;
    this.voices = this.synth.getVoices();
    this.synth.addEventListener?.("voiceschanged", () => {
      this.voices = this.synth.getVoices();
    });
  }

  speak(text, languageCode = "en") {
    const cleanText = text.trim();
    if (!cleanText) {
      this.notifier?.error("There is no text to speak.");
      return;
    }

    if (!this.synth || typeof SpeechSynthesisUtterance === "undefined") {
      this.notifier?.error("Speech synthesis is not supported in this browser.");
      return;
    }

    this.synth.cancel();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = getVoiceLocale(languageCode);
    utterance.rate = 0.95;
    utterance.pitch = 1;

    const matchingVoice = this.voices.find((voice) => voice.lang.toLowerCase().startsWith(languageCode.toLowerCase())) ||
      this.voices.find((voice) => voice.lang === utterance.lang);

    if (matchingVoice) utterance.voice = matchingVoice;

    utterance.onerror = () => this.notifier?.error("Unable to play speech for this text.");
    this.synth.speak(utterance);
  }

  stop() {
    this.synth?.cancel();
  }
}
