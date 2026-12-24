const languagePicker = document.querySelector(".language-picker");
const languageButtons = languagePicker.querySelectorAll("button");
const languageKey = "merienda-language";

// English is the initial HTML, including when scripting or storage is unavailable.
const localizedFields = [];
for (const field of ["text", "aria-label", "alt", "src", "href", "content"]) {
  const attribute = field === "text" ? "data-es" : "data-es-" + field;
  for (const element of document.querySelectorAll("[" + attribute + "]")) {
    const en = field === "text" ? element.textContent : element.getAttribute(field);
    localizedFields.push({ element, field, en, es: element.getAttribute(attribute) });
  }
}

function labelPlayback(button) {
  const english = document.documentElement.lang === "en";
  const paused = button.hasAttribute("data-paused");
  const card = button.closest("article");
  let label;
  if (button.closest(".featured")) {
    label = english
      ? (paused ? "Play featured games" : "Pause featured games")
      : (paused ? "Reanudar juegos destacados" : "Pausar juegos destacados");
  } else if (card) {
    const game = card.querySelector("h2").textContent;
    label = english
      ? (paused ? "Play" : "Pause") + " " + game + " covers"
      : (paused ? "Reproducir" : "Pausar") + " portadas de " + game;
  } else {
    label = english
      ? (paused ? "Resume taglines" : "Pause taglines")
      : (paused ? "Reanudar frases" : "Pausar frases");
  }
  button.setAttribute("aria-label", label);
}

function applyLanguage(language) {
  document.documentElement.lang = language;
  for (const button of languageButtons) {
    button.setAttribute("aria-pressed", String(button.lang === language));
  }
  for (const entry of localizedFields) {
    if (entry.field === "text") entry.element.textContent = entry[language];
    else entry.element.setAttribute(entry.field, entry[language]);
  }
  document.querySelectorAll(".playback").forEach(labelPlayback);
}

let initialLanguage = "en";
try {
  if (localStorage.getItem(languageKey) === "es") initialLanguage = "es";
} catch { /* Private browsing can disable storage. */ }
applyLanguage(initialLanguage);
languagePicker.hidden = false;
for (const button of languageButtons) {
  button.addEventListener("click", () => {
    applyLanguage(button.lang);
    try { localStorage.setItem(languageKey, button.lang); } catch { /* Keep this visit's choice. */ }
  });
}
