import { readStorage, STORAGE_KEYS, writeStorage } from "./storage.js";

const THEME_VALUES = ["system", "light", "dark"];

export class ThemeManager {
  constructor({ root = document.documentElement, select, toggle, notifier } = {}) {
    this.root = root;
    this.select = select;
    this.toggle = toggle;
    this.notifier = notifier;
    this.mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    this.preference = readStorage(STORAGE_KEYS.theme, "system");

    if (!THEME_VALUES.includes(this.preference)) this.preference = "system";
  }

  init() {
    this.apply();
    this.bindEvents();
  }

  bindEvents() {
    this.select?.addEventListener("change", () => {
      this.setPreference(this.select.value);
    });

    this.toggle?.addEventListener("click", () => {
      const currentMode = this.getResolvedTheme();
      this.setPreference(currentMode === "dark" ? "light" : "dark");
    });

    this.mediaQuery.addEventListener?.("change", () => {
      if (this.preference === "system") this.apply();
    });
  }

  setPreference(value) {
    if (!THEME_VALUES.includes(value)) return;
    this.preference = value;
    writeStorage(STORAGE_KEYS.theme, value);
    this.apply();
    this.notifier?.info(`${this.labelFor(value)} theme is active.`, "Theme updated");
  }

  getResolvedTheme() {
    if (this.preference === "system") {
      return this.mediaQuery.matches ? "dark" : "light";
    }
    return this.preference;
  }

  labelFor(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  apply() {
    const resolved = this.getResolvedTheme();
    this.root.dataset.theme = resolved;
    this.root.dataset.themePreference = this.preference;

    if (this.select) this.select.value = this.preference;
    this.toggle?.setAttribute("aria-label", resolved === "dark" ? "Switch to light mode" : "Switch to dark mode");
  }
}
