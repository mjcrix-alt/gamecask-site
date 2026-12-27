// Reveal sections as they scroll into view
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    }
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// Border under the navigation once the page scrolls
const nav = document.querySelector("nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The hero screenshot tips back, and flattens as it scrolls up
const showcase = document.getElementById("showcase");
if (showcase && !reduceMotion) {
  const flatten = () => {
    const box = showcase.getBoundingClientRect();
    showcase.classList.toggle("flat", box.top < window.innerHeight * 0.55);
  };
  window.addEventListener("scroll", flatten, { passive: true });
  flatten();
}

// Feature cards: a glow follows the pointer
document.querySelectorAll(".feature").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const box = card.getBoundingClientRect();
    card.style.setProperty("--x", `${event.clientX - box.left}px`);
    card.style.setProperty("--y", `${event.clientY - box.top}px`);
  });
});

// Screenshots tilt slightly towards the pointer
if (!reduceMotion) {
  document.querySelectorAll(".tilt").forEach((el) => {
    el.addEventListener("pointermove", (event) => {
      const box = el.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      el.style.transform = `perspective(1200px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
}

// Install section: distro tabs with a sliding highlight
const tabs = document.querySelector(".tabs");
if (tabs) {
  const indicator = tabs.querySelector(".tab-indicator");
  const buttons = [...tabs.querySelectorAll(".tab")];
  const moveIndicator = (tab) => {
    indicator.style.width = `${tab.offsetWidth}px`;
    indicator.style.transform = `translate(${tab.offsetLeft}px, ${tab.offsetTop - 5}px)`;
  };
  const select = (tab, animate = true) => {
    for (const other of buttons) {
      const active = other === tab;
      other.classList.toggle("active", active);
      other.setAttribute("aria-selected", String(active));
      const panel = document.getElementById(other.getAttribute("aria-controls"));
      panel.hidden = !active;
      panel.classList.toggle("active", active);
      panel.classList.toggle("switched", active && animate);
    }
    moveIndicator(tab);
  };
  buttons.forEach((tab) => tab.addEventListener("click", () => select(tab)));
  // The first choice is shown at once; the highlight slides only when the user switches
  requestAnimationFrame(() => requestAnimationFrame(() => tabs.classList.add("ready")));
  tabs.addEventListener("keydown", (event) => {
    const i = buttons.indexOf(document.activeElement);
    if (i < 0 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    const next = buttons[(i + (event.key === "ArrowRight" ? 1 : buttons.length - 1)) % buttons.length];
    next.focus();
    select(next);
  });
  // Ubuntu's own Firefox says Ubuntu in its user agent
  const ua = navigator.userAgent;
  const guess = /Ubuntu|Debian/i.test(ua) ? "tab-ubuntu" : /Arch/i.test(ua) ? "tab-arch" : null;
  select(document.getElementById(guess) || buttons[0], false);
  window.addEventListener("resize", () => moveIndicator(tabs.querySelector(".tab.active")));
  document.fonts?.ready.then(() => moveIndicator(tabs.querySelector(".tab.active")));
}

// Copy buttons on commands
document.querySelectorAll(".code .copy").forEach((button) => {
  button.addEventListener("click", async () => {
    const text = button.parentElement.querySelector("code").innerText;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = "Copied";
    } catch {
      button.textContent = "Select and copy";
    }
    button.classList.add("done");
    setTimeout(() => {
      button.textContent = "Copy";
      button.classList.remove("done");
    }, 1800);
  });
});
