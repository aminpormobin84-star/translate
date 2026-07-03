const PREFIX = "yasi_translate_";

export const STORAGE_KEYS = Object.freeze({
  history: "history",
  theme: "theme_preference",
  installDismissed: "install_dismissed"
});

const fullKey = (key) => `${PREFIX}${key}`;

export function readStorage(key, fallback = null) {
  try {
    const rawValue = localStorage.getItem(fullKey(key));
    return rawValue === null ? fallback : JSON.parse(rawValue);
  } catch (error) {
    console.warn(`Unable to read storage key: ${key}`, error);
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(fullKey(key), JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`Unable to write storage key: ${key}`, error);
    return false;
  }
}

export function removeStorage(key) {
  try {
    localStorage.removeItem(fullKey(key));
    return true;
  } catch (error) {
    console.warn(`Unable to remove storage key: ${key}`, error);
    return false;
  }
}

export function updateStorage(key, updater, fallback = null) {
  const currentValue = readStorage(key, fallback);
  const nextValue = updater(currentValue);
  writeStorage(key, nextValue);
  return nextValue;
}
