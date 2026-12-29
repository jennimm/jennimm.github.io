// Cookie-free visit statistics with GoatCounter. Visitors can opt out from the footer.
(() => {
  const KEY = "analytics-opt-out";
  let optedOut = false;
  try { optedOut = localStorage.getItem(KEY) === "yes"; } catch (e) {}

  // Privacy note and opt-out, added to the footer of every page.
  const footer = document.querySelector(".site-footer");
  if (footer) {
    const note = document.createElement("p");
    note.className = "section-wrap privacy-note";
    note.append("This site uses GoatCounter to count visits and clicks without cookies, so I can improve it. ");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = optedOut ? "You have opted out. Opt back in" : "Opt out";
    button.addEventListener("click", () => {
      try {
        if (optedOut) localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, "yes");
        location.reload();
      } catch (e) {
        button.textContent = "Your browser would not save this choice";
      }
    });
    note.append(button);
    footer.append(note);
  }

  if (optedOut) return;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://gc.zgo.at/count.js";
  script.dataset.goatcounter = "https://jennimm.goatcounter.com/count";
  document.head.append(script);

  const sent = new Set();
  function track(name) {
    if (sent.has(name) || !window.goatcounter || !window.goatcounter.count) return;
    sent.add(name);
    window.goatcounter.count({ path: name, title: name, event: true });
  }
  const slug = text => text.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // Links that leave the site.
  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="http"]');
    if (!link) return;
    const url = new URL(link.href);
    sent.delete("link-" + slug(url.hostname + url.pathname));
    track("link-" + slug(url.hostname + url.pathname));
  });

  // Count a timeline entry or project leaf once someone stays on it for a second.
  function dwell(element, name, isActive) {
    let timer;
    const check = () => {
      clearTimeout(timer);
      if (isActive()) timer = setTimeout(() => { if (isActive()) track(name); }, 1000);
    };
    return check;
  }
  document.querySelectorAll(".journey-item").forEach(item => {
    const name = "timeline-" + slug(item.querySelector("h3").textContent);
    const check = dwell(item, name, () => item.classList.contains("is-open"));
    new MutationObserver(check).observe(item, { attributes: true, attributeFilter: ["class"] });
  });
  document.querySelectorAll(".project-leaf").forEach(leaf => {
    let active = false;
    const check = dwell(leaf, "project-" + slug(leaf.querySelector("h2").textContent), () => active);
    leaf.addEventListener("pointerenter", () => { active = true; check(); });
    leaf.addEventListener("pointerleave", () => { active = false; check(); });
  });
})();
