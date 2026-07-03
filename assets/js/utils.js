export const $ = (selector, scope = document) => scope.querySelector(selector);
export const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

export function debounce(callback, delay = 250) {
  let timerId;
  return (...args) => {
    clearTimeout(timerId);
    timerId = window.setTimeout(() => callback(...args), delay);
  };
}

export function generateId(prefix = "id") {
  const cryptoValue = window.crypto?.getRandomValues?.(new Uint32Array(1))?.[0];
  return `${prefix}_${Date.now().toString(36)}_${(cryptoValue || Math.random() * 1e9).toString(36)}`;
}

export function countCharacters(text = "") {
  return Array.from(text).length;
}

export function countWords(text = "") {
  const normalized = text.trim().replace(/\s+/g, " ");
  return normalized ? normalized.split(" ").length : 0;
}

export function formatDate(isoDate) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Unknown date";

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

export function truncateText(text = "", maxLength = 160) {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > maxLength ? `${clean.slice(0, maxLength - 1)}…` : clean;
}

export function autoResizeTextarea(textarea) {
  if (!textarea) return;
  textarea.style.height = "auto";
  textarea.style.height = `${Math.min(textarea.scrollHeight, 460)}px`;
}

export async function copyToClipboard(text) {
  if (!text.trim()) throw new Error("Nothing to copy.");

  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const temporaryField = document.createElement("textarea");
  temporaryField.value = text;
  temporaryField.setAttribute("readonly", "");
  temporaryField.style.position = "fixed";
  temporaryField.style.opacity = "0";
  document.body.appendChild(temporaryField);
  temporaryField.select();
  document.execCommand("copy");
  temporaryField.remove();
}

export function setButtonLoading(button, isLoading) {
  if (!button) return;
  button.classList.toggle("is-loading", isLoading);
  button.disabled = isLoading;
  button.setAttribute("aria-busy", String(isLoading));
}

export function createElement(tagName, className, textContent) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (typeof textContent === "string") element.textContent = textContent;
  return element;
}

export function addRipple(event) {
  const target = event.currentTarget;
  if (!target) return;

  const rect = target.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.style.left = `${event.clientX - rect.left - 24}px`;
  ripple.style.top = `${event.clientY - rect.top - 24}px`;
  target.appendChild(ripple);
  ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
}

export function normalizeText(text = "") {
  return text.replace(/\r\n/g, "\n").trim();
}

export function isCtrlEnter(event) {
  return event.key === "Enter" && (event.ctrlKey || event.metaKey);
}
