import { createElement, generateId } from "./utils.js";

const ICONS = Object.freeze({
  success: "✓",
  error: "!",
  info: "✦"
});

export class Notifier {
  constructor(container) {
    this.container = container;
  }

  show({ type = "info", title = "Notice", message = "", duration = 4200 } = {}) {
    if (!this.container) return;

    const toastId = generateId("toast");
    const toast = createElement("section", `toast toast-${type}`);
    toast.id = toastId;
    toast.setAttribute("role", type === "error" ? "alert" : "status");
    toast.setAttribute("aria-live", type === "error" ? "assertive" : "polite");

    const icon = createElement("span", "toast-icon", ICONS[type] || ICONS.info);
    icon.setAttribute("aria-hidden", "true");

    const body = createElement("div", "toast-body");
    body.append(
      createElement("p", "toast-title", title),
      createElement("p", "toast-message", message)
    );

    const close = createElement("button", "toast-close", "×");
    close.type = "button";
    close.setAttribute("aria-label", "Dismiss notification");
    close.addEventListener("click", () => this.close(toast));

    toast.append(icon, body, close);
    this.container.appendChild(toast);

    window.setTimeout(() => this.close(toast), duration);
  }

  success(message, title = "Success") {
    this.show({ type: "success", title, message });
  }

  error(message, title = "Error") {
    this.show({ type: "error", title, message, duration: 5800 });
  }

  info(message, title = "Yasi Translate") {
    this.show({ type: "info", title, message });
  }

  close(toast) {
    if (!toast?.isConnected) return;
    toast.style.opacity = "0";
    toast.style.transform = "translateX(16px) scale(.96)";
    window.setTimeout(() => toast.remove(), 180);
  }
}
