/* Endybrilliant Clean LTD: all site interactions */
const WHATSAPP_NUMBER = "2348061270580"; // digits only

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

/* Mobile menu */
const toggle = $("#menu-toggle"),
  menu = $("#mobile-menu");
toggle.addEventListener("click", () => {
  const open = menu.hidden;
  menu.hidden = !open;
  toggle.setAttribute("aria-expanded", open);
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  $(".icon-open", toggle).style.display = open ? "none" : "";
  $(".icon-close", toggle).style.display = open ? "" : "none";
});
$$("a", menu).forEach((a) =>
  a.addEventListener("click", () => {
    if (!menu.hidden) toggle.click();
  }),
);

/* FAQ accordion (one open at a time, click again to close) */
function setFaq(button, open) {
  const item = button.closest("div[data-state]");
  const panel = $("[role=region]", item);
  const state = open ? "open" : "closed";
  if (button.dataset.state === state) return;
  panel.hidden = false;
  panel.style.setProperty("--radix-accordion-content-height", panel.scrollHeight + "px");
  [item, $("h3", item), button, panel].forEach((el) => (el.dataset.state = state));
  button.setAttribute("aria-expanded", open);
  if (!open) {
    const done = () => {
      if (panel.dataset.state === "closed") panel.hidden = true;
    };
    if (getComputedStyle(panel).animationName === "none") done();
    else panel.addEventListener("animationend", done, { once: true });
  }
}
const faqButtons = $$("h3 > button[aria-expanded]");
faqButtons.forEach((button) =>
  button.addEventListener("click", () => {
    const open = button.dataset.state !== "open";
    faqButtons.forEach((b) => setFaq(b, b === button && open));
  }),
);

/* Location widget: starting address and "Use my location" */
const origin = $("#origin");
if (origin) {
  const widget = origin.closest(".space-y-5");
  const link = $('a[href*="maps/dir"]', widget);
  const locate = $("#locate"),
    status = $("#locate-status");
  const base = link.href;
  const update = () => {
    const url = new URL(base);
    if (origin.value.trim()) url.searchParams.set("origin", origin.value.trim());
    link.href = url.toString();
  };
  const say = (text) => {
    status.textContent = text;
    status.hidden = !text;
    locate.disabled = false;
  };
  origin.addEventListener("input", update);
  locate.addEventListener("click", () => {
    if (!navigator.geolocation) return say("Location is unavailable. Enter your starting location below.");
    say("");
    locate.disabled = true;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        origin.value = `${coords.latitude},${coords.longitude}`;
        update();
        say("Your current location is ready.");
      },
      () => say("Location wasn’t shared. You can enter your starting location instead."),
      { timeout: 10000, maximumAge: 60000 },
    );
  });
}

/* Contact form: validate, then hand off to WhatsApp */
const form = $("form.form-panel");
if (form) {
  const emailPattern =
    /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data.website) return; // spam trap
    const name = data.full_name.trim(),
      email = data.email,
      message = data.message.trim();
    const errors = {
      full_name: name.length < 2 ? "Enter your full name" : name.length > 100 ? "Name is too long" : "",
      email: emailPattern.test(email) ? "" : "Invalid email address",
      message:
        message.length < 10
          ? "Please add a little more detail"
          : message.length > 3000
            ? "Message is too long"
            : "",
    };
    Object.entries(errors).forEach(([field, text]) => {
      const input = form.elements[field];
      $(`#${input.id}-error`)?.remove();
      input.setAttribute("aria-invalid", Boolean(text));
      input.removeAttribute("aria-describedby");
      if (!text) return;
      input.setAttribute("aria-describedby", `${input.id}-error`);
      input.insertAdjacentHTML("afterend", `<p class="form-error" id="${input.id}-error">${text}</p>`);
    });
    if (Object.values(errors).some(Boolean)) return;
    const text = `Hello Endybrilliant Clean LTD, I’d like to enquire about laundry services.\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
    window.location.assign(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`);
  });
}
