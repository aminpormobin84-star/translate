import { getLanguageName } from "./languages.js";
import { readStorage, STORAGE_KEYS, writeStorage } from "./storage.js";
import { createElement, formatDate, generateId, truncateText } from "./utils.js";

const MAX_HISTORY_ITEMS = 100;

export class HistoryManager {
  constructor({ list, emptyState, searchInput, clearButton, favoritesFilter, notifier, onRestore } = {}) {
    this.list = list;
    this.emptyState = emptyState;
    this.searchInput = searchInput;
    this.clearButton = clearButton;
    this.favoritesFilter = favoritesFilter;
    this.notifier = notifier;
    this.onRestore = onRestore;
    this.onlyFavorites = false;
    this.items = readStorage(STORAGE_KEYS.history, []);
  }

  init() {
    this.bindEvents();
    this.render();
  }

  bindEvents() {
    this.searchInput?.addEventListener("input", () => this.render());
    this.clearButton?.addEventListener("click", () => this.clear());
    this.favoritesFilter?.addEventListener("click", () => {
      this.onlyFavorites = !this.onlyFavorites;
      this.favoritesFilter.setAttribute("aria-pressed", String(this.onlyFavorites));
      this.render();
    });
  }

  add(entry) {
    const normalizedEntry = {
      id: generateId("history"),
      original: entry.original,
      translated: entry.translated,
      source: entry.source,
      target: entry.target,
      detectedSource: entry.detectedSource,
      favorite: false,
      createdAt: new Date().toISOString()
    };

    const withoutDuplicate = this.items.filter((item) => !(
      item.original === normalizedEntry.original &&
      item.translated === normalizedEntry.translated &&
      item.source === normalizedEntry.source &&
      item.target === normalizedEntry.target
    ));

    this.items = [normalizedEntry, ...withoutDuplicate].slice(0, MAX_HISTORY_ITEMS);
    this.persist();
    this.render();
    return normalizedEntry;
  }

  toggleFavorite(id) {
    let updatedItem = null;
    this.items = this.items.map((item) => {
      if (item.id !== id) return item;
      updatedItem = { ...item, favorite: !item.favorite };
      return updatedItem;
    });

    this.persist();
    this.render();

    if (updatedItem) {
      this.notifier?.success(updatedItem.favorite ? "Saved to favorites." : "Removed from favorites.");
    }

    return updatedItem;
  }

  delete(id) {
    this.items = this.items.filter((item) => item.id !== id);
    this.persist();
    this.render();
    this.notifier?.success("History item deleted.");
  }

  clear() {
    if (!this.items.length) {
      this.notifier?.info("History is already empty.");
      return;
    }

    this.items = [];
    this.persist();
    this.render();
    this.notifier?.success("Translation history cleared.");
  }

  getItem(id) {
    return this.items.find((item) => item.id === id);
  }

  persist() {
    writeStorage(STORAGE_KEYS.history, this.items);
  }

  getFilteredItems() {
    const query = this.searchInput?.value.trim().toLowerCase() || "";

    return this.items.filter((item) => {
      const matchesFavorite = this.onlyFavorites ? item.favorite : true;
      const languageLabel = `${getLanguageName(item.source)} ${getLanguageName(item.target)}`.toLowerCase();
      const searchableText = `${item.original} ${item.translated} ${languageLabel}`.toLowerCase();
      return matchesFavorite && (!query || searchableText.includes(query));
    });
  }

  render() {
    if (!this.list || !this.emptyState) return;

    const visibleItems = this.getFilteredItems();
    this.list.replaceChildren();
    this.emptyState.classList.toggle("hidden", visibleItems.length > 0);

    visibleItems.forEach((item) => {
      this.list.appendChild(this.createHistoryItem(item));
    });
  }

  createHistoryItem(item) {
    const card = createElement("article", "history-item");
    card.dataset.id = item.id;

    const top = createElement("div", "history-item-top");
    top.append(
      createElement("span", "history-languages", `${getLanguageName(item.source)} → ${getLanguageName(item.target)}`),
      createElement("time", "history-date", formatDate(item.createdAt))
    );

    const original = createElement("p", "history-text original", truncateText(item.original, 130));
    const translated = createElement("p", "history-text translated", truncateText(item.translated, 150));

    const actions = createElement("div", "history-actions");
    const restoreButton = createElement("button", "history-action restore", "Restore");
    const favoriteButton = createElement("button", `history-action favorite${item.favorite ? " is-active" : ""}`, item.favorite ? "★ Favorite" : "☆ Favorite");
    const deleteButton = createElement("button", "history-action delete", "Delete");

    restoreButton.type = "button";
    favoriteButton.type = "button";
    deleteButton.type = "button";
    restoreButton.setAttribute("aria-label", "Restore this translation");
    favoriteButton.setAttribute("aria-label", item.favorite ? "Remove from favorites" : "Add to favorites");
    deleteButton.setAttribute("aria-label", "Delete this history item");

    restoreButton.addEventListener("click", () => this.onRestore?.(item));
    favoriteButton.addEventListener("click", () => this.toggleFavorite(item.id));
    deleteButton.addEventListener("click", () => this.delete(item.id));

    actions.append(restoreButton, favoriteButton, deleteButton);
    card.append(top, original, translated, actions);
    return card;
  }
}
