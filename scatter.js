// Scatters the project leaves across the tree in a new arrangement on each visit, without overlaps.
(() => {
  const tree = document.querySelector(".project-tree");
  const list = tree && tree.querySelector(".tree-leaves");
  if (!list) return;

  const between = (min, max) => min + Math.random() * (max - min);
  const leaves = [...list.children];
  for (let i = leaves.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [leaves[i], leaves[j]] = [leaves[j], leaves[i]];
  }

  const firstSide = Math.random() < 0.5 ? 0 : 1;
  const slots = leaves.map((leaf, i) => {
    const tilt = between(2, 6) * (Math.random() < 0.5 ? -1 : 1);
    leaf.style.setProperty("--tilt", tilt.toFixed(1) + "deg");
    leaf.style.setProperty("--nudge", between(-10, 10).toFixed(0) + "px");
    return { side: (i + firstSide) % 2, x: Math.random(), gap: between(30, 110), start: between(0, 150) };
  });

  function place() {
    const desktop = window.matchMedia("(min-width: 761px)").matches;
    tree.classList.toggle("is-scattered", desktop);
    if (!desktop) {
      list.style.height = "";
      leaves.forEach(leaf => { leaf.style.left = leaf.style.top = leaf.style.width = ""; });
      return;
    }
    const full = list.clientWidth;
    const half = full / 2;
    const width = Math.min(310, half - 20);
    const bottom = [null, null];
    const placed = leaves.map((leaf, i) => {
      const { side, x, gap, start } = slots[i];
      leaf.style.width = width + "px";
      const top = bottom[side] === null ? 80 + start : bottom[side] + gap;
      const room = Math.max(0, half - width - 20);
      const left = side * half + 10 + x * room;
      leaf.style.left = left + "px";
      leaf.style.top = top + "px";
      bottom[side] = top + leaf.offsetHeight;
      return { leaf, top };
    });
    list.style.height = Math.max(Math.max(...bottom) + 300, Math.min(full * 1400 / 1200, 1450)) + "px";
    // Keep keyboard and screen reader order the same as the visual order.
    if (!list.contains(document.activeElement)) {
      placed.sort((a, b) => a.top - b.top).forEach(({ leaf }) => list.appendChild(leaf));
    }
  }

  place();
  window.addEventListener("resize", place);
  window.addEventListener("load", place);
  if (document.fonts) document.fonts.ready.then(place);
})();
