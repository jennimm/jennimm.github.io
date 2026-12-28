// Interactive career timeline: hover, focus or tap a square to read about that role.
(() => {
  const timeline = document.querySelector(".journey");
  if (!timeline) return;

  const items = [...timeline.querySelectorAll(".journey-item")];
  const wide = window.matchMedia("(min-width: 761px)");

  function open(target) {
    items.forEach(item => {
      const isOpen = item === target;
      item.classList.toggle("is-open", isOpen);
      item.querySelector(".journey-square").setAttribute("aria-expanded", String(isOpen));
    });
  }

  items.forEach(item => {
    const square = item.querySelector(".journey-square");
    square.addEventListener("pointerenter", event => { if (event.pointerType === "mouse" && wide.matches) open(item); });
    square.addEventListener("focus", () => { if (square.matches(":focus-visible")) open(item); });
    square.addEventListener("click", () => {
      // On narrow screens a second tap closes the details again.
      open(!wide.matches && item.classList.contains("is-open") ? null : item);
    });
  });

  timeline.classList.add("is-interactive");
  open(null);
})();
