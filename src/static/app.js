const get = (id) => document.getElementById(id);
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
const rows = [...document.querySelectorAll("[data-hours]")];
function clock() {
  const now = new Date(Date.now() + 19800000);
  const today = now.toISOString().slice(0, 10);
  if (form) form.elements.date.min = today;
  if (!rows.length) return;
  rows.forEach((row, i) =>
    row.classList.toggle("today", i === now.getUTCDay()),
  );
  const [open, close] = rows[now.getUTCDay()].dataset.hours
    .split(",")
    .map(Number);
  get("status").textContent =
    now.getUTCHours() >= open && now.getUTCHours() < close
      ? "Open now · " + rows[now.getUTCDay()].cells[1].textContent
      : "Closed now";
}
clock();
setInterval(clock, 30000);
if (form) {
  const { service, mode, date, time } = form.elements;
  const choice = new URLSearchParams(location.search).get("service");
  if ([...service.options].some((o) => o.value === choice))
    service.value = choice;
  service.onchange = () =>
    (mode.value = service.selectedOptions[0].dataset.mode);
  service.onchange();
  const result = get("result");
  function bounds() {
    clock();
    if (!date.value) return;
    const row = rows[new Date(date.value + "T00:00:00Z").getUTCDay()];
    if (!row) return;
    const [start, end] = row.dataset.hours.split(",").map(Number);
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
