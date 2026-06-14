export const SUPPORTED_APPS = [
  { id: "focus", name: "Focus", baseUrl: "https://focus.xyz" },
  { id: "diamond", name: "Diamond", baseUrl: "https://diamondapp.com" },
  { id: "openfund", name: "Openfund", baseUrl: "https://openfund.com" },
];

const key = "waverly.settings";
const defaults = { preferredApp: "focus", defaultHandle: "waverlyapp" };

export function getSettings() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(key) || "{}") };
  } catch {
    return defaults;
  }
}

export function saveSettings(settings) {
  localStorage.setItem(key, JSON.stringify({ ...defaults, ...settings }));
}
