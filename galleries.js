const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function startMotto() {
  const phrases = document.querySelectorAll(".motto-lines > span");
  const playback = document.querySelector(".motto-playback");
  let current = 0;
  let nextAlternative = 1;
  let paused = false;
  let timer;

  function show(index) {
    phrases[current].classList.remove("current");
    phrases[current].setAttribute("aria-hidden", "true");
    current = index;
    phrases[current].classList.add("current");
    phrases[current].removeAttribute("aria-hidden");
  }

  function schedule() {
    clearTimeout(timer);
    if (paused || document.hidden || reducedMotion.matches) return;
    timer = setTimeout(() => {
      if (current === 0) {
        show(nextAlternative);
        nextAlternative = nextAlternative % (phrases.length - 1) + 1;
      } else {
        show(0);
      }
      schedule();
    }, 6000);
  }

  function updateMotion() {
    playback.hidden = reducedMotion.matches;
    if (reducedMotion.matches) show(0);
    schedule();
  }
  playback.addEventListener("click", () => {
    paused = !paused;
    playback.toggleAttribute("data-paused", paused);
    labelPlayback(playback);
    schedule();
  });
  document.addEventListener("visibilitychange", schedule);
  reducedMotion.addEventListener("change", updateMotion);
  updateMotion();
}

startMotto();

document.querySelectorAll(".gallery").forEach((gallery, index) => {
  const images = [...gallery.querySelectorAll(".slides img")];
  const dots = [...gallery.querySelectorAll(".dot")];
  const playback = gallery.querySelector(".playback");
  let selected = 0;
  let playing = !reducedMotion.matches;
  let timer;
  let fade;

  function show(next) {
    if (next === selected) return;
    fade?.cancel();
    const previous = selected;
    selected = next;
    images.forEach((image, i) => {
      image.style.zIndex = i === next ? 2 : i === previous ? 1 : 0;
      image.style.opacity = i === previous || i === next ? 1 : 0;
      image.setAttribute("aria-hidden", String(i !== next));
      dots[i].setAttribute("aria-pressed", String(i === next));
    });
    if (!reducedMotion.matches) {
      fade = images[next].animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 900, easing: "ease-in-out"
      });
    }
  }

  function schedule(delay = 5000) {
    clearTimeout(timer);
    if (!playing || document.hidden) return;
    timer = setTimeout(() => {
      show((selected + 1) % images.length);
      schedule();
    }, delay);
  }

  function updatePlayback() {
    playback.toggleAttribute("data-paused", !playing);
    labelPlayback(playback);
    schedule(5000 + index * 1050);
  }

  playback.addEventListener("click", () => {
    playing = !playing;
    updatePlayback();
  });
  dots.forEach((dot, i) => dot.addEventListener("click", () => {
    show(i);
    schedule();
  }));
  document.addEventListener("visibilitychange", () => schedule(5000 + index * 1050));
  reducedMotion.addEventListener("change", () => {
    playing = !reducedMotion.matches;
    if (!playing) fade?.cancel();
    updatePlayback();
  });
  gallery.querySelector(".controls").hidden = false;
  updatePlayback();
});

const disclosures = [...document.querySelectorAll("footer details")];
document.addEventListener("click", event => {
  disclosures.forEach(details => {
    if (!details.contains(event.target)) details.open = false;
  });
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  disclosures.forEach(details => {
    if (details.open) {
      details.open = false;
      details.querySelector("summary").focus();
    }
  });
});
