import { AUTO_LANGUAGE, getLanguageName, populateLanguageSelect } from "./languages.js";
import { autoResizeTextarea, copyToClipboard, countCharacters, countWords, debounce, isCtrlEnter, normalizeText, setButtonLoading } from "./utils.js";

export class TranslatorUI {
  constructor({ provider, historyManager, speechService, notifier, elements }) {
    this.provider = provider;
    this.historyManager = historyManager;
    this.speechService = speechService;
    this.notifier = notifier;
    this.elements = elements;
    this.currentHistoryId = null;
    this.lastDetectedLanguage = "en";
  }

  init() {
    this.populateLanguages();
    this.bindEvents();
    this.updateCounters();
    this.detectInputLanguage();
  }

  populateLanguages() {
    populateLanguageSelect(this.elements.sourceLanguage, { includeAuto: true, selected: AUTO_LANGUAGE });
    populateLanguageSelect(this.elements.targetLanguage, { includeAuto: false, selected: "en" });
  }

  bindEvents() {
    const debouncedDetection = debounce(() => this.detectInputLanguage(), 320);

    this.elements.inputText.addEventListener("input", () => {
      this.updateCounters();
      autoResizeTextarea(this.elements.inputText);
      debouncedDetection();
    });

    this.elements.outputText.addEventListener("input", () => autoResizeTextarea(this.elements.outputText));
    this.elements.translateButton.addEventListener("click", () => this.translate());
    this.elements.copyButton.addEventListener("click", () => this.copyOutput());
    this.elements.clearButton.addEventListener("click", () => this.clear());
    this.elements.swapLanguages.addEventListener("click", () => this.swapLanguages());
    this.elements.speakInput.addEventListener("click", () => this.speakInput());
    this.elements.speakOutput.addEventListener("click", () => this.speakOutput());
    this.elements.favoriteCurrent.addEventListener("click", () => this.favoriteCurrent());

    this.elements.sourceLanguage.addEventListener("change", () => this.detectInputLanguage());
    this.elements.targetLanguage.addEventListener("change", () => {
      if (this.elements.inputText.value.trim()) this.translate();
    });

    document.addEventListener("keydown", (event) => {
      if (isCtrlEnter(event)) {
        event.preventDefault();
        this.translate();
      }
    });
  }

  updateCounters() {
    const text = this.elements.inputText.value;
    this.elements.charCounter.textContent = `${countCharacters(text)} / 5000 characters`;
    this.elements.wordCounter.textContent = `${countWords(text)} words`;
  }

  async detectInputLanguage() {
    const source = this.elements.sourceLanguage.value;
    const text = this.elements.inputText.value.trim();

    if (!text) {
      this.lastDetectedLanguage = "en";
      this.elements.detectedBadge.textContent = "Auto detect ready";
      return;
    }

    const detected = source === AUTO_LANGUAGE ? await this.provider.detectLanguage(text) : source;
    this.lastDetectedLanguage = detected;
    this.elements.detectedBadge.textContent = `${source === AUTO_LANGUAGE ? "Detected" : "Selected"}: ${getLanguageName(detected)}`;
  }

  async translate() {
    const text = normalizeText(this.elements.inputText.value);
    const source = this.elements.sourceLanguage.value;
    const target = this.elements.targetLanguage.value;

    if (!text) {
      this.notifier.error("Please type something before translating.");
      this.elements.inputText.focus();
      return;
    }

    setButtonLoading(this.elements.translateButton, true);
    this.setStatus("Translating…", "active");

    try {
      const result = await this.provider.translate({ text, source, target });
      this.elements.outputText.value = result.translated;
      autoResizeTextarea(this.elements.outputText);

      this.lastDetectedLanguage = result.detectedSource;
      this.elements.detectedBadge.textContent = `Detected: ${getLanguageName(result.detectedSource)}`;
      this.elements.providerBadge.textContent = `Service layer: ${result.provider}`;

      const historyItem = this.historyManager.add(result);
      this.currentHistoryId = historyItem.id;
      this.elements.favoriteCurrent.textContent = "♡";
      this.elements.favoriteCurrent.setAttribute("aria-label", "Favorite current translation");

      this.setStatus("Translated", "active");
      this.announce("Translation completed.");
      this.notifier.success("Your translation is ready.");
    } catch (error) {
      this.setStatus("Error", "error");
      this.notifier.error(error.message || "Translation failed.");
    } finally {
      setButtonLoading(this.elements.translateButton, false);
    }
  }

  async copyOutput() {
    try {
      await copyToClipboard(this.elements.outputText.value);
      this.notifier.success("Translation copied to clipboard.");
    } catch (error) {
      this.notifier.error(error.message || "Unable to copy translation.");
    }
  }

  clear() {
    this.elements.inputText.value = "";
    this.elements.outputText.value = "";
    this.currentHistoryId = null;
    this.updateCounters();
    this.detectInputLanguage();
    autoResizeTextarea(this.elements.inputText);
    autoResizeTextarea(this.elements.outputText);
    this.setStatus("Ready");
    this.elements.inputText.focus();
  }

  swapLanguages() {
    const sourceSelect = this.elements.sourceLanguage;
    const targetSelect = this.elements.targetLanguage;
    const sourceValue = sourceSelect.value === AUTO_LANGUAGE ? this.lastDetectedLanguage : sourceSelect.value;
    const targetValue = targetSelect.value;

    if (sourceValue && sourceValue !== AUTO_LANGUAGE) {
      sourceSelect.value = targetValue;
      targetSelect.value = sourceValue;
    }

    const previousInput = this.elements.inputText.value;
    const previousOutput = this.elements.outputText.value;

    if (previousOutput.trim()) {
      this.elements.inputText.value = previousOutput;
      this.elements.outputText.value = previousInput;
      this.updateCounters();
      autoResizeTextarea(this.elements.inputText);
      autoResizeTextarea(this.elements.outputText);
    }

    this.detectInputLanguage();
    this.notifier.info("Languages swapped.");
  }

  speakInput() {
    const language = this.elements.sourceLanguage.value === AUTO_LANGUAGE ? this.lastDetectedLanguage : this.elements.sourceLanguage.value;
    this.speechService.speak(this.elements.inputText.value, language);
  }

  speakOutput() {
    this.speechService.speak(this.elements.outputText.value, this.elements.targetLanguage.value);
  }

  favoriteCurrent() {
    if (!this.currentHistoryId) {
      this.notifier.error("Translate something first, then save it as a favorite.");
      return;
    }

    const item = this.historyManager.toggleFavorite(this.currentHistoryId);
    if (!item) return;
    this.elements.favoriteCurrent.textContent = item.favorite ? "★" : "♡";
    this.elements.favoriteCurrent.setAttribute("aria-label", item.favorite ? "Remove current translation from favorites" : "Favorite current translation");
  }

  restore(item) {
    this.elements.inputText.value = item.original;
    this.elements.outputText.value = item.translated;
    this.elements.sourceLanguage.value = item.source;
    this.elements.targetLanguage.value = item.target;
    this.currentHistoryId = item.id;
    this.lastDetectedLanguage = item.detectedSource || item.source;
    this.elements.favoriteCurrent.textContent = item.favorite ? "★" : "♡";
    this.elements.detectedBadge.textContent = `Detected: ${getLanguageName(this.lastDetectedLanguage)}`;
    this.updateCounters();
    autoResizeTextarea(this.elements.inputText);
    autoResizeTextarea(this.elements.outputText);
    this.setStatus("Restored", "active");
    this.notifier.success("Translation restored from history.");
  }

  setStatus(text, state = "") {
    this.elements.statusPill.textContent = text;
    this.elements.statusPill.classList.toggle("is-active", state === "active");
    this.elements.statusPill.classList.toggle("is-error", state === "error");
  }

  announce(message) {
    if (this.elements.srStatus) this.elements.srStatus.textContent = message;
  }
}
