const root = document.documentElement;
const themeButton = document.querySelector("#theme");
const preference = window.matchMedia("(prefers-color-scheme: dark)");
let rememberChoice = Boolean(root.dataset.theme);

function setTheme(theme) {
  const dark = theme === "dark";
  root.dataset.theme = theme;
  themeButton.querySelector("use").setAttribute("href", dark ? "#sun" : "#moon");
  const label = dark ? "Switch to light mode" : "Switch to dark mode";
  themeButton.setAttribute("aria-label", label);
  themeButton.title = label;
}

function followSystem() {
  if (!rememberChoice) setTheme(preference.matches ? "dark" : "light");
}
setTheme(root.dataset.theme || (preference.matches ? "dark" : "light"));
themeButton.hidden = false;
preference.addEventListener("change", followSystem);
themeButton.addEventListener("click", () => {
  rememberChoice = true;
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  try { localStorage.setItem("color-mode", root.dataset.theme); } catch {}
});
document.querySelector("#year").textContent = new Date().getFullYear();

const navLinks = document.querySelectorAll('nav a[href^="#"]');
function markSection() {
  const nearEnd = scrollY + innerHeight >= root.scrollHeight - 3;
  const research = document.querySelector("#research").getBoundingClientRect();
  const active = research.top < innerHeight * .46 || (nearEnd && scrollY > 10)
    || (root.scrollHeight <= innerHeight && location.hash === "#research");
  for (const link of navLinks) {
    if (link.hash === (active ? "#research" : "#about")) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
markSection();
window.addEventListener("scroll", markSection, {passive: true});
window.addEventListener("resize", markSection);
window.addEventListener("hashchange", markSection);

// Keep the original links and topic summaries usable without JavaScript.
const details = document.querySelector("#details");
const contact = document.querySelector("#contact");
if (typeof details.showModal === "function") {
  for (const article of document.querySelectorAll(".topics article")) {
    const heading = article.querySelector("h3");
    const trigger = document.createElement("button");
    trigger.className = "topic-title";
    trigger.textContent = heading.textContent;
    trigger.setAttribute("aria-haspopup", "dialog");
    heading.replaceChildren(trigger);
    trigger.addEventListener("click", () => {
      details.querySelector("img").src = article.querySelector("img").src;
      details.querySelector("h2").textContent = trigger.textContent;
      details.querySelector(".explanation").replaceChildren(article.querySelector("template").content.cloneNode(true));
      details.showModal();
    });
  }
  const contactLink = document.querySelector("#contact-link");
  contactLink.setAttribute("aria-haspopup", "dialog");
  contactLink.addEventListener("click", event => {
    event.preventDefault();
    contact.querySelector(".status").textContent = "";
    contact.showModal();
  });
  for (const dialog of [contact, details]) {
    dialog.querySelector(".dismiss").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  }
}

document.querySelector("#copy-email").addEventListener("click", async () => {
  const email = contact.querySelector(".address a");
  const status = contact.querySelector(".status");
  try {
    await navigator.clipboard.writeText(email.textContent);
    status.textContent = "Email address copied.";
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(email);
    status.textContent = "Email selected. Use your device’s Copy command.";
  }
});
