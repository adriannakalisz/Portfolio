(() => {
  const targets = [...document.querySelectorAll("[data-reference-ink]")];
  const toggle = document.querySelector("[data-ink-toggle], .text-motion-toggle");
  if (!targets.length || !("IntersectionObserver" in window)) return;

  // Original pen paths, in drawing order. A vertical bar lifts the pen.
  const glyphs = {
    a: [9, "M7 8Q3 5 1.6 10.4T3.1 15Q5.5 15 7 8Q5.8 15.6 8 14.8"],
    b: [9, "M1.3 14.6Q2.2 7.3 3.3 3Q4.2 1.4 4.5 3.3Q4.5 5.2 2.4 9.5Q6.2 5.3 7.4 8.8Q8.3 12.5 5.8 14.4Q3.1 16.3 1.3 14.6"],
    c: [8, "M6.7 8.6Q6.7 6.3 4.2 7.3Q1.5 8.6 1.6 12.4Q1.9 16.3 6.7 14.1"],
    d: [10, "M7.1 8Q4.2 5.9 2.2 9.4Q.7 12.2 2.2 14.5Q5.4 17.1 7 9.3Q8.1 2.2 9 2.5Q9.5 3 8.5 6.4Q6.2 16.3 9 14.6"],
    e: [8.4, "M1.4 11Q7.4 10.6 7 8.5Q6.4 5.8 3.2 8.1Q1.1 9.9 1.6 13Q2.2 16.2 7.1 14.1"],
    f: [7.4, "M1.1 18Q2.1 15 3.2 9Q4.2 2.4 6.2 2.4Q7.3 2.4 6.6 4.1|M1.1 8.4Q3.9 8.2 6.5 8.5"],
    g: [9, "M7.2 8.2Q4.5 5.9 2.5 8.9Q.5 12.1 2.2 14.5Q4.9 16.2 7.3 8.1Q6.7 14.1 5.4 17.8Q4.1 21.4 1.6 19.3"],
    h: [9.5, "M1.2 15Q2.8 7.9 3.7 2.5|M1.8 12.2Q4.2 7.3 6.5 7.4Q7.8 7.5 7.2 10.2Q6.2 15.7 8.4 14.8"],
    i: [5, "M2.8 7.3Q.7 15.9 4.1 14.6|M3.3 4.2l.1 -.25"],
    j: [5.4, "M3.8 7.4Q2.9 13.2 2 17.5Q1.5 20.7 -.4 19.1|M4.6 4.2l.1 -.25"],
    k: [9, "M1.1 15Q2.6 8.1 3.7 2.6|M7.8 7.5L2 12.1Q5 10 5.8 12.9Q6.3 15.3 8.1 15"],
    l: [5.5, "M1.4 13Q5.7 5.8 4.6 3.2Q3.6 1.2 2.2 6.7Q.2 14.6 2.4 14.9Q3.2 15.1 4.5 14.3"],
    m: [13, "M1.1 15L2.6 7.3L1.8 12.3Q4.1 7 6 7.7Q7.1 8.2 5.8 14.7Q8.1 7 10.5 7.7Q11.8 8.1 10.8 12.8Q10.4 15.6 12.3 14.6"],
    n: [9.2, "M1 15L2.6 7.3L1.7 12.3Q4.3 7.1 6.5 7.5Q7.7 7.7 7.1 10.6Q5.9 15.6 8.3 14.7"],
    o: [9.1, "M6.1 7.4Q3.6 6.4 2.1 9.2Q.4 12.6 2.5 14.6Q5.3 16.1 7.1 12.5Q8.9 8.1 6.1 7.4"],
    p: [9.2, "M.7 19.5L3.2 7.2L2.4 11.2Q4.6 6.2 7 7.8Q9.5 9.9 6.8 13.5Q4.9 15.7 2.1 14.4"],
    q: [9.1, "M7.4 8Q5.1 6.1 2.9 8.1Q.6 10.5 1.9 13.6Q3.7 16.8 6.8 11L7.8 7.7L5.5 19.4"],
    r: [7.3, "M1 15L2.7 7.2L1.8 12.3Q4 6.1 6.4 7.8"],
    s: [7.6, "M6.6 8.4Q5.6 6 3.1 7.8Q1 9.6 4.1 11.2Q7.1 12.9 4.3 14.6Q2.7 15.6 1.1 14.3"],
    t: [6.9, "M4.6 3.9Q3.4 7.7 2.6 12.9Q2 16.2 5.5 14.5|M1 8.1Q3.7 7.8 6.1 8"],
    u: [9.2, "M2.8 7.5Q.5 14.4 2.6 14.9Q4.9 15.7 7.2 7.5Q5.7 15.6 8.3 14.6"],
    v: [8.8, "M1.3 7.8Q1.5 11.6 3.1 14.9Q6.5 11.8 7.8 7.4"],
    w: [12, "M1.3 7.7Q1.2 12.3 2.8 14.9Q5.3 12.8 6.3 7.9Q5.5 12.9 7 14.9Q9.4 13.5 11 7.6"],
    x: [8.3, "M2.1 7.5Q4.3 12.6 6.7 14.8|M7.6 7.5Q3.9 10.7 .9 14.8"],
    y: [9, "M2.6 7.5Q.5 14.2 2.6 14.8Q5 15.5 7.4 7.5Q6.5 13.8 5 18Q3.7 21.1 1.3 19.2"],
    z: [8, "M2 8Q4.8 7.4 7 7.9L1.3 14.6Q4.3 14.2 6.8 14.8"],
    D: [12.5, "M1.7 14.7L4 3.3|M2.5 3.8Q7.2 1.8 10.2 5Q12.4 7.4 10.5 11.5Q8.1 15.6 1.7 14.7"],
    H: [12.3, "M1.5 15Q3.2 8 4.7 3.3|M8.2 15Q9.8 8.2 11.1 3.2|M2.3 9.6Q6.4 8.7 10 9.1"],
    V: [11.8, "M1.7 3.3Q2.5 10.6 4.4 14.9Q8.4 9.6 10.7 3.2"],
    "“": [6.8, "M3 3.6Q1.7 4.5 1.6 6|M5.7 3.6Q4.4 4.5 4.3 6"],
    "”": [6.8, "M2.8 3.6Q2.6 5.3 1.5 6|M5.6 3.6Q5.4 5.3 4.3 6"],
    ".": [3.7, "M1.6 14.6l.17 -.23"],
    ",": [4.1, "M2.5 14.1Q2.4 15.8 1.1 16.6"],
    ";": [4.4, "M2.6 9.4l.12 -.23|M2.5 14.1Q2.4 15.8 1.1 16.6"]
  };

  // Polish forms use the same pen order and add diacritics last.
  Object.assign(glyphs, {
    B: [12, "M1.8 15L4.1 3.2|M3.3 3.5Q12.7 1.4 10.1 7Q9 9 4.5 9Q13 7.1 9.8 12.5Q7.5 16 1.8 15"],
    J: [10, "M8.6 3.1L6.9 11.6Q5.5 16.9 1.7 14.1|M4.6 3.4L10 3.3"],
    P: [11.5, "M1.8 15L4 3.8|M3.3 3.5Q12.9 1.6 9.9 7.6Q8.2 10.7 3.1 9.6"],
    "„": [6.8, "M3 13Q1.8 14.1 1.6 15.9|M5.7 13Q4.5 14.1 4.3 15.9"]
  });
  const marked = {
    "ą": ["a", "M6.9 14.4Q4.7 17.4 6.7 18.4Q7.9 18.9 8.6 18.1"],
    "ć": ["c", "M4.6 5.2L7.1 2.8"],
    "ę": ["e", "M6.6 14.3Q4.7 17.6 6.7 18.5Q7.9 18.8 8.5 18"],
    "ł": ["l", "M.7 9.2L4.9 7.1"],
    "ń": ["n", "M5.2 5.2L7.6 2.8"],
    "ó": ["o", "M5.2 5.2L7.6 2.8"],
    "ś": ["s", "M4.6 5.2L7 2.8"],
    "ź": ["z", "M4.6 5.2L7 2.8"],
    "ż": ["z", "M5.3 4.2l.17 -.23"]
  };
  for (const [char, [base, stroke]] of Object.entries(marked)) {
    const [advance, pen] = glyphs[base];
    glyphs[char] = [advance, pen + "|" + stroke];
  }

  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const svg = (tag, attrs = {}) => {
    const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
    return element;
  };
  const sheet = svg("svg", { class: "reference-ink-defs", "aria-hidden": "true" });
  const defs = svg("defs");
  sheet.append(defs);
  document.body.append(sheet);
  const alphabet = new Map();

  // Sample each pen path into a filled silhouette. A broader animated stroke,
  // clipped to that shape, reveals precisely the ink the pen has reached.
  function outline(path, length) {
    const n = Math.max(2, Math.ceil(length / .25));
    const format = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`;
    const points = Array.from({ length: n + 1 }, (_, i) => path.getPointAtLength(length * i / n));
    let shape = "";
    points.forEach(({ x, y }, i) => {
      const r = .69 + .13 * Math.sin(i / n * Math.PI) + .05 * Math.sin(i * .49);
      shape += `M${format(x + r, y)}a${r} ${r} 0 1 1 ${-2 * r} 0a${r} ${r} 0 1 1 ${2 * r} 0Z`;
      if (!i) return;
      const previous = points[i - 1];
      const dx = x - previous.x, dy = y - previous.y;
      const gap = Math.hypot(dx, dy);
      if (gap < .001) return;
      const a = dy / gap * r, b = -dx / gap * r;
      shape += `M${format(previous.x + a, previous.y + b)}L${format(x + a, y + b)}L${format(x - a, y - b)}L${format(previous.x - a, previous.y - b)}Z`;
    });
    return shape;
  }

  function letter(char) {
    if (alphabet.has(char)) return alphabet.get(char);
    const [advance, pen] = glyphs[char];
    const strokes = pen.split("|").map((d, index) => {
      const id = `reference-ink-${char.codePointAt(0)}-${index}`;
      const path = svg("path", { d });
      sheet.append(path);
      const length = path.getTotalLength();
      const clip = svg("clipPath", { id });
      clip.append(svg("path", { d: outline(path, length) }));
      defs.append(clip);
      path.remove();
      return { id, d, length };
    });
    const data = { advance, strokes };
    alphabet.set(char, data);
    return data;
  }

  function prepare(target) {
    const original = target.textContent.trim();
    if (!original || [...original].some(char => !/\s/.test(char) && !glyphs[char])) return null;
    const source = document.createElement("span");
    source.className = "reference-ink-source";
    source.textContent = original;
    const words = document.createElement("span");
    words.className = "reference-ink-words";
    words.setAttribute("aria-hidden", "true");
    const steps = [];
    let total = 0;
    for (const word of original.split(/\s+/)) {
      const art = svg("svg", { focusable: "false" });
      let x = 1;
      for (const char of word) {
        const { strokes, advance } = letter(char);
        const group = svg("g", { transform: `translate(${x + 2.5} 0) skewX(-9)` });
        for (const { id, d, length } of strokes) {
          const path = svg("path", { d, fill: "none", stroke: "currentColor",
            "stroke-width": 3.1, "stroke-linecap": "round", "stroke-linejoin": "round",
            "clip-path": `url(#${id})`, pathLength: 1 });
          group.append(path);
          steps.push({ path, from: total, to: total + length });
          total += length + 1.35;
        }
        art.append(group);
        x += advance;
      }
      const width = x + 3;
      art.setAttribute("viewBox", `0 0 ${width} 22`);
      art.style.width = `${width * 1.32 / 22}em`;
      words.append(art);
      total += 5; // a slight lift between words
    }
    target.classList.add("reference-ink");
    target.replaceChildren(source, words);
    return { target, steps, total };
  }

  let entries;
  const originals = new Map(targets.map(target => [target, target.textContent]));
  try {
    entries = targets.map(prepare).filter(Boolean);
  } catch {
    // Don't hide words if SVG measurement isn't available.
    sheet.remove();
    for (const [target, original] of originals) {
      target.classList.remove("reference-ink");
      target.textContent = original;
    }
    return;
  }
  if (!entries.length) return;

  let animationFrame, skipped = false;
  const duration = entries.length === 1 ? 1450 : 3950;
  // Each following quote starts halfway through the previous one's duration.
  // Weight writing time by ink length, while keeping a shared four-second budget.
  const startFraction = .5;
  const slotWeight = entries.reduce((sum, entry, i) =>
    sum + entry.total * (i === entries.length - 1 ? 1 : startFraction), 0);
  let offset = 0;
  const schedule = entries.map(entry => {
    const length = duration * entry.total / slotWeight;
    const slot = { ...entry, offset, length, at: 0 };
    offset += length * startFraction;
    return slot;
  });
  const easeOut = progress => 1 - (1 - progress) ** 2;
  const enabled = () => !skipped && !preference.matches && toggle?.getAttribute("aria-pressed") !== "true";

  function show(step) {
    step.path.removeAttribute("visibility");
    step.path.removeAttribute("stroke-dasharray");
    step.path.removeAttribute("stroke-dashoffset");
  }

  function showAll() {
    cancelAnimationFrame(animationFrame);
    observer.disconnect();
    for (const entry of entries) {
      entry.steps.forEach(show);
      entry.target.classList.remove("is-writing");
    }
  }

  const observer = new IntersectionObserver(records => {
    if (!enabled() || !records.some(record => record.isIntersecting)) return;
    // Once triggered, complete the queue without waiting for more scrolling.
    observer.disconnect();
    const start = performance.now();
    entries[0].target.classList.add("is-writing");

    function tick(now) {
      if (!enabled()) return showAll();
      const elapsed = Math.max(0, now - start);
      if (elapsed >= duration) return showAll();

      for (const slot of schedule) {
        const { target, steps, offset, length, total } = slot;
        if (elapsed < offset) break;
        if (slot.at === steps.length) continue;
        const progress = (elapsed - offset) / length;
        if (progress >= 1) {
          while (slot.at < steps.length) show(steps[slot.at++]);
          target.classList.remove("is-writing");
          continue;
        }
        target.classList.add("is-writing");
        const position = easeOut(progress) * total;
        // The small gap after the last stroke still counts toward the slot length.
        while (slot.at < steps.length - 1 && position >= steps[slot.at].to) show(steps[slot.at++]);
        const { path, from, to } = steps[slot.at];
        if (position > from) {
          path.removeAttribute("visibility");
          path.setAttribute("stroke-dashoffset", String(Math.max(0, 1 - (position - from) / (to - from))));
        }
      }
      animationFrame = requestAnimationFrame(tick);
    }
    animationFrame = requestAnimationFrame(tick);
  }, { threshold: .12 });

  if (toggle?.matches("[data-ink-toggle]")) {
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      if (skipped) return;
      skipped = true;
      showAll();
      toggle.setAttribute("aria-disabled", "true");
      toggle.textContent = (window.portfolioTranslate || (value => value))("Quote animation skipped");
    });
  }
  if (toggle) {
    new MutationObserver(() => { if (!enabled()) showAll(); })
      .observe(toggle, { attributeFilter: ["aria-pressed"] });
  }
  preference.addEventListener("change", () => { if (preference.matches) showAll(); });
  if (enabled()) {
    entries.forEach(({ target, steps }) => {
      steps.forEach(({ path }) => {
        path.setAttribute("visibility", "hidden");
        path.setAttribute("stroke-dasharray", "1 2");
        path.setAttribute("stroke-dashoffset", "1");
      });
      observer.observe(target);
    });
  }
})();
