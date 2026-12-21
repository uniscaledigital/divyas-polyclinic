const get = (id) => document.getElementById(id);
const reels = document.querySelectorAll(".reel-pair video");
for (const reel of reels) {
  // The original covers include a play symbol. Make the entire cover tappable.
  const play = document.createElement("button");
  play.type = "button";
  play.className = "play-reel";
  play.setAttribute("aria-label", "Play " + reel.getAttribute("aria-label"));
  reel.controls = false;
  reel.after(play);
  play.onclick = () => {
    play.remove();
    reel.controls = true;
    reel.focus({ preventScroll: true });
    reel.play().catch(() => {
      // Keep the native controls available for a manual retry.
    });
  };
  reel.addEventListener("play", () => {
    for (const other of reels) if (other !== reel) other.pause();
  });
}
// Native disclosure handles touch and keyboard activation, even before this file loads.
const header = document.querySelector("header");
const disclosure = header.querySelector(".menu-disclosure");
function closeMenu() {
  disclosure.open = false;
}
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && disclosure.open) {
    closeMenu();
    get("toggle").focus();
  }
});
document.addEventListener("click", (event) => {
  if (!header.contains(event.target) || event.target.closest("a")) closeMenu();
});
document.addEventListener("focusin", (event) => {
  if (!header.contains(event.target)) closeMenu();
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) closeMenu();
});
const desktop = matchMedia("(min-width:1051px)");
if (desktop.addEventListener) desktop.addEventListener("change", closeMenu);
else desktop.addListener(closeMenu);
const slider = get("review-slider");
if (slider) {
  const dots = document.querySelectorAll(".review-controls [aria-current]");
  const toggleReviews = document.querySelector(".review-toggle");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const count = slider.children.length;
  // Pad the end with one viewport so the last slide flows into the first.
  for (const slide of Array.from(slider.children).slice(0, 2)) {
    const copy = slide.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    slider.append(copy);
  }
  const stepSize = () =>
    slider.children[1].getBoundingClientRect().left -
    slider.children[0].getBoundingClientRect().left;
  let paused = reduced.matches;
  let timer;
  let touching = false;
  let hovering = false;
  let visible = false;
  function schedule() {
    clearTimeout(timer);
    toggleReviews.classList.toggle("paused", paused);
    toggleReviews.setAttribute(
      "aria-label",
      paused ? "Resume automatic reviews" : "Pause automatic reviews",
    );
    if (
      !visible ||
      paused ||
      document.hidden ||
      hovering ||
      touching ||
      slider.matches(":focus-visible")
    )
      return;
    timer = setTimeout(() => moveReview(1), 6000);
  }
  toggleReviews.onclick = () => {
    paused = !paused;
    schedule();
  };
  dots.forEach((dot, index) => {
    dot.onclick = () => moveReview(index, 0);
  });
  reduced.addEventListener("change", () => {
    paused = reduced.matches;
    schedule();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(slider);
  document.addEventListener("visibilitychange", schedule);
  slider.addEventListener("pointerenter", (event) => {
    hovering = event.pointerType === "mouse";
    schedule();
  });
  slider.addEventListener("pointerleave", () => {
    hovering = false;
    schedule();
  });
  for (const name of ["focus", "blur", "pointerup", "pointercancel"]) {
    slider.addEventListener(name, () => {
      touching = false;
      schedule();
    });
  }
  function updateReviews() {
    const step = stepSize();
    const loop = step * count;
    if (!drag && slider.scrollLeft >= loop - 1)
      slider.scrollLeft = Math.max(0, slider.scrollLeft - loop);
    const active = Math.round(slider.scrollLeft / step) % count;
    dots.forEach((dot, index) =>
      dot.setAttribute("aria-current", String(index === active)),
    );
    schedule();
  }
  let drag;
  slider.addEventListener("pointerdown", (event) => {
    touching = true;
    schedule();
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag = { x: event.clientX, left: slider.scrollLeft };
    slider.setPointerCapture(event.pointerId);
    slider.classList.add("dragging");
  });
  slider.addEventListener("pointermove", (event) => {
    if (drag) slider.scrollLeft = drag.left + drag.x - event.clientX;
  });
  slider.addEventListener("lostpointercapture", () => {
    if (!drag) return;
    const distance = slider.scrollLeft - drag.left;
    const start = drag.left;
    drag = null;
    slider.classList.remove("dragging");
    moveReview(Math.abs(distance) > 35 ? Math.sign(distance) : 0, start);
  });
  function moveReview(direction, start = slider.scrollLeft) {
    if (slider.children.length < 2) return;
    const step = stepSize();
    const target = Math.min(count, Math.round(start / step) + direction);
    slider.scrollTo({
      left: (target < 0 ? count - 1 : target) * step,
      behavior: reduced.matches ? "instant" : "smooth",
    });
  }
  slider.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    moveReview(event.key === "ArrowRight" ? 1 : -1);
  });
  slider.addEventListener("scroll", updateReviews, { passive: true });
  new ResizeObserver(updateReviews).observe(slider);
  updateReviews();
}
const form = document.querySelector("form");
const rows = JSON.parse(form?.dataset.hours || "[]");
function clock() {
  if (form)
    form.elements.date.min = new Date(Date.now() + 19800000)
      .toISOString()
      .slice(0, 10);
}
clock();
setInterval(clock, 30000);
if (form) {
  const { service, mode, date, time } = form.elements;
  for (const field of form.querySelectorAll("input,textarea,select")) {
    const control = field.parentElement;
    if (field.required) {
      const mark = document.createElement("span");
      mark.className = "required";
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = " *";
      control.before(mark);
    }
    const error = document.createElement("small");
    error.className = "error";
    error.id = field.name + "-error";
    field.setAttribute("aria-describedby", error.id);
    control.after(error);
    const display = () => {
      field.setAttribute("aria-invalid", String(!field.validity.valid));
      error.textContent =
        field.name === "mobile" && !field.validity.valid
          ? "Enter 10 digits starting with 6, 7, 8 or 9."
          : field.validationMessage;
    };
    field.addEventListener("invalid", display);
    form.addEventListener("input", () => {
      if (error.textContent) queueMicrotask(display);
    });
  }
  const choice = new URLSearchParams(location.search).get("service");
  if ([...service.options].some((o) => o.value === choice))
    service.value = choice;
  service.onchange = () =>
    (mode.value = service.selectedOptions[0].dataset.mode);
  service.onchange();
  const result = get("result");
  function bounds() {
    clock();
    if (!date.value) {
      date.setCustomValidity("");
      time.removeAttribute("min");
      time.removeAttribute("max");
      return;
    }
    const row = rows[new Date(date.value + "T00:00:00Z").getUTCDay()];
    if (!row) return;
    const [start, end] = row;
    const now = new Date(Date.now() + 19800000);
    let min = start * 60;
    if (date.value === date.min)
      min = Math.max(min, now.getUTCHours() * 60 + now.getUTCMinutes() + 1);
    const fmt = (n) => String(n).padStart(2, "0");
    time.min = fmt(Math.floor(min / 60)) + ":" + fmt(min % 60);
    time.max = fmt(end - 1) + ":59";
    date.setCustomValidity(
      min >= end * 60
        ? "The clinic is closed for today. Choose a later date."
        : "",
    );
  }
  form.oninput = () => {
    result.textContent = "";
    bounds();
  };
  const preview = get("visit-preview");
  preview.querySelector("button").onclick = () => preview.close();
  get("draft").onclick = () => {
    const list = preview.querySelector("dl");
    list.replaceChildren();
    for (const field of form.querySelectorAll("input,select,textarea")) {
      const term = document.createElement("dt");
      const value = document.createElement("dd");
      term.textContent = field.labels[0].firstChild.textContent;
      value.textContent = field.value.trim() || "Not provided";
      list.append(term, value);
    }
    preview.showModal();
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    bounds();
    if (!form.reportValidity()) return;
    const submit = form.querySelector("button");
    submit.disabled = true;
    result.textContent = "Checking enquiry…";
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      result.textContent = await response.text();
      if (response.ok) {
        form.reset();
        service.onchange();
        date.setCustomValidity("");
        time.removeAttribute("min");
        time.removeAttribute("max");
      }
    } catch {
      result.textContent = "Unable to reach reception. Please try again.";
    } finally {
      submit.disabled = false;
    }
  };
}
const sectionLinks = [...header.querySelectorAll('nav a[href^="#"]')];
const homeLink = header.querySelector('nav a[href="/"]');
function updateSection() {
  const active = sectionLinks.find((link) => link.hash === location.hash);
  for (const link of sectionLinks) {
    if (link === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  if (active) homeLink.removeAttribute("aria-current");
  else homeLink.setAttribute("aria-current", "page");
}
if (document.querySelector(".homepage")) {
  window.addEventListener("hashchange", updateSection);
  updateSection();
}
const cardSections = document.querySelectorAll(
  ".consultation-links, .review-content, .inner-page .wrap, footer",
);
const contactIcons = document.querySelector(".contact-icons");
function updateHeader() {
  header.classList.toggle("raised", scrollY > 8);
  if (!cardSections.length || !contactIcons) return;
  const icons = contactIcons.getBoundingClientRect();
  contactIcons.classList.toggle(
    "over-cards",
    Array.from(cardSections).some((section) => {
      const cards = section.getBoundingClientRect();
      return (
        icons.left < cards.right &&
        icons.top < cards.bottom &&
        icons.bottom > cards.top
      );
    }),
  );
}
const cardObserver = new ResizeObserver(updateHeader);
cardSections.forEach((section) => cardObserver.observe(section));
addEventListener("resize", updateHeader);
addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

// Animate each group once. Content stays visible without JS or observer support.
if (
  "IntersectionObserver" in window &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const finish = (event) => {
    if (event.animationName === "enter-side")
      event.target.classList.remove("arriving");
  };
  document.addEventListener("animationend", finish);
  document.addEventListener("animationcancel", finish);
  const entrance = new IntersectionObserver(
    (entries, observer) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (!target.matches(":focus-within")) target.classList.add("arriving");
      }
    },
    { rootMargin: "0px 0px -48px 0px" },
  );

  const groups = document.querySelectorAll(
    "main .split > div, main .block > h2, main .cards > article, main .summary .wrap > div, main .narrow > p, #channels > p",
  );
  groups.forEach((group, index) => {
    // Leave the initial viewport and restored scroll position undisturbed.
    if (group.getBoundingClientRect().top < window.innerHeight - 48) return;
    const paired = group.parentElement.matches(
      ".split, .cards, .summary .wrap",
    );
    const order = paired
      ? Array.from(group.parentElement.children).indexOf(group)
      : index;
    group.dataset.enter = order % 2 ? "right" : "left";
    entrance.observe(group);
  });
}
