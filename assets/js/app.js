import { TranslationProvider } from "./api.js";
import { HistoryManager } from "./history.js";
import { Notifier } from "./notifications.js";
import { SpeechService } from "./speech.js";
import { ThemeManager } from "./theme.js";
import { TranslatorUI } from "./translate.js";
import { $, $$, addRipple } from "./utils.js";

let deferredInstallPrompt = null;

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.warn("Service worker registration failed:", error);
    });
  });
}

function setupInstallPrompt(notifier) {
  const installButton = $("#installButton");
  if (!installButton) return;

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installButton.classList.remove("hidden");
  });

  installButton.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;

    deferredInstallPrompt.prompt();
    const result = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installButton.classList.add("hidden");

    if (result.outcome === "accepted") {
      notifier.success("Yasi Translate is installing.");
    } else {
      notifier.info("Install prompt dismissed.");
    }
  });

  window.addEventListener("appinstalled", () => {
    notifier.success("Yasi Translate has been installed.");
  });
}

function setupRipples() {
  $$('[data-ripple]').forEach((element) => {
    element.addEventListener("click", addRipple);
  });
}

function setCurrentYear() {
  const year = $("#currentYear");
  if (year) year.textContent = new Date().getFullYear().toString();
}

function bootstrap() {
  const notifier = new Notifier($("#toastRegion"));
  const themeManager = new ThemeManager({
    select: $("#themePreference"),
    toggle: $("#themeToggle"),
    notifier
  });

  themeManager.init();

  const historyManager = new HistoryManager({
    list: $("#historyList"),
    emptyState: $("#historyEmpty"),
    searchInput: $("#historySearch"),
    clearButton: $("#clearHistory"),
    favoritesFilter: $("#favoritesFilter"),
    notifier
  });

  const translator = new TranslatorUI({
    provider: new TranslationProvider(),
    historyManager,
    speechService: new SpeechService(notifier),
    notifier,
    elements: {
      sourceLanguage: $("#sourceLanguage"),
      targetLanguage: $("#targetLanguage"),
      inputText: $("#inputText"),
      outputText: $("#outputText"),
      translateButton: $("#translateButton"),
      copyButton: $("#copyButton"),
      clearButton: $("#clearButton"),
      swapLanguages: $("#swapLanguages"),
      speakInput: $("#speakInput"),
      speakOutput: $("#speakOutput"),
      favoriteCurrent: $("#favoriteCurrent"),
      charCounter: $("#charCounter"),
      wordCounter: $("#wordCounter"),
      detectedBadge: $("#detectedBadge"),
      providerBadge: $("#providerBadge"),
      statusPill: $("#statusPill"),
      srStatus: $("#srStatus")
    }
  });

  historyManager.onRestore = (item) => translator.restore(item);
  historyManager.init();
  translator.init();

  setupRipples();
  setupInstallPrompt(notifier);
  registerServiceWorker();
  setCurrentYear();
}

document.addEventListener("DOMContentLoaded", bootstrap);
