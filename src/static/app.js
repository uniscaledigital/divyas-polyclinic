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
const toggle = get("toggle");
toggle.onclick = () =>
  toggle.setAttribute(
    "aria-expanded",
    String(get("nav").classList.toggle("open")),
  );
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && get("nav").classList.contains("open")) {
    toggle.click();
    toggle.focus();
  }
});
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
    if (field.required) field.before(" *");
    const error = document.createElement("small");
    error.className = "error";
    error.id = field.name + "-error";
    field.setAttribute("aria-describedby", error.id);
    field.after(error);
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
  get("draft").onclick = () => {
    bounds();
    if (!date.reportValidity() || !time.reportValidity()) return;
    const msg =
      "Hello, I would like to enquire about " +
      service.value +
      " on " +
      date.value +
      " at " +
      time.value +
      " IST. Is this time available?";
    if (form.dataset.wa)
      window.open(
        "https://wa.me/" + form.dataset.wa + "?text=" + encodeURIComponent(msg),
        "_blank",
        "noopener",
      );
    else result.textContent = "Preview only — " + msg;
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
const header = document.querySelector("header");
function closeMenu() {
  if (get("nav").classList.contains("open")) toggle.click();
}
document.addEventListener("click", (event) => {
  if (!header.contains(event.target) || event.target.closest("a")) closeMenu();
});
document.addEventListener("focusin", (event) => {
  if (!header.contains(event.target)) closeMenu();
});
matchMedia("(min-width:1051px)").addEventListener("change", closeMenu);
const updateHeader = () => header.classList.toggle("raised", scrollY > 8);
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
