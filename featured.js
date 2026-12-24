// Clone the store links before language.js collects the bilingual fields.
(() => {
  const root = document.querySelector(".featured");
  const slides = [...root.querySelectorAll(".feature")];
  const dots = [...root.querySelectorAll(".feature-dots [aria-pressed]")];
  const play = root.querySelector(".playback");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const strip = root.querySelector(".features");
  let index = 0;
  let paused = reduced.matches;
  let timer;

  for (const slide of slides) {
    const card = document.getElementById(slide.dataset.game + "-name").closest("article");
    slide.querySelector(".pitch").append(card.querySelector(".stores").cloneNode(true));
  }

  function schedule() {
    clearTimeout(timer);
    // Never swap a destination under a pointer or keyboard user.
    if (paused || document.hidden || strip.matches(":focus-within") ||
        strip.querySelector(".stores:hover")) return;
    timer = setTimeout(() => show(index + 1), 8500);
  }

  function show(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.inert = i !== index;
      slide.classList.toggle("current", i === index);
      dots[i].setAttribute("aria-pressed", String(i === index));
    });
    schedule();
  }

  function setPaused(value) {
    paused = value;
    strip.setAttribute("aria-live", paused ? "polite" : "off");
    play.toggleAttribute("data-paused", paused);
    labelPlayback(play);
    schedule();
  }

  root.querySelector(".next").addEventListener("click", () => show(index + 1));
  root.querySelector(".previous").addEventListener("click", () => show(index - 1));
  dots.forEach((dot, i) => dot.addEventListener("click", () => show(i)));
  play.addEventListener("click", () => setPaused(!paused));
  root.addEventListener("keydown", event => {
    if (!["ArrowRight", "ArrowLeft"].includes(event.key)) return;
    event.preventDefault();
    show(index + (event.key === "ArrowRight" ? 1 : -1));
    dots[index].focus({ preventScroll: true });
  });

  let start;
  root.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.pointerType === "mouse" || event.target.closest("a,button")) return;
    start = event;
    clearTimeout(timer);
  });
  function finishSwipe(event) {
    if (start?.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    start = null;
    if (event.type === "pointerup" && Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5)) {
      show(index + (dx < 0 ? 1 : -1));
    } else schedule();
  }
  root.addEventListener("pointerup", finishSwipe);
  root.addEventListener("pointercancel", finishSwipe);
  strip.addEventListener("focusin", () => clearTimeout(timer));
  strip.addEventListener("focusout", () => queueMicrotask(schedule));
  strip.querySelectorAll(".stores").forEach(group => {
    group.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") clearTimeout(timer);
    });
    group.addEventListener("pointerleave", schedule);
  });
  reduced.addEventListener("change", () => setPaused(reduced.matches));
  document.addEventListener("visibilitychange", schedule);
  document.addEventListener("DOMContentLoaded", () => {
    root.querySelector(".feature-nav").hidden = false;
    setPaused(reduced.matches);
  });
})();
