(() => {
  if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;

  const references = {
    domidia: {
      title: "Domidia",
      image: "assets/references/domidia-redacted.webp",
      summary: "Domidia describes Adrianna’s work on its housing management ERP, including the design system, interfaces and prototypes, collaboration with developers and analysts, and research with users.",
      quote: "Designing solutions tailored to specific business processes and the needs of system users."
    },
    binartalents: {
      title: "BinarTalents",
      image: "assets/references/binartalents-redacted.webp",
      summary: "BinarTalents describes Adrianna’s independent UI/UX work across international web and mobile projects, direct client communication, work with development teams, and participation in workshops.",
      quote: "Very good understanding of current trends, sense of aesthetics; knowledge of popular interface design tools; experience in working with development teams."
    },
    "respect-energy": { title: "Respect Energy", context: "Renewable energy platform" },
    "fakturuj-to": {
      title: "Fakturuj.to",
      image: "assets/references/fakturuj-redacted.webp",
      summary: "Marek Szade describes Adrianna’s work on the invoicing application redesign, from benchmarking and user flows to responsive interfaces, prototypes, design reviews and developer handoff.",
      quote: "Her cooperation with the dev team went really smoothly and flawlessly. Designs for the devs were delivered with the full specification and assets."
    }
  };

  function element(tag, className = "", message = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = message;
    return node;
  }

  const dialog = element("dialog", "reference-viewer");
  dialog.setAttribute("aria-labelledby", "reference-viewer-title");
  const header = element("header", "reference-viewer-header");
  const title = element("h2");
  title.id = "reference-viewer-title";
  const close = element("button", "reference-link reference-viewer-close",
    document.body.classList.contains("refs") ? "Back to references" : "Close viewer");
  close.type = "button";
  close.autofocus = true;
  const content = element("div", "reference-viewer-content");
  header.append(title, close);
  dialog.append(header, content);
  document.body.append(dialog);

  let opener = null;
  let backdropDown = false;
  function outside(event) {
    const bounds = dialog.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom;
  }
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("pointerdown", (event) => {
    backdropDown = event.target === dialog && outside(event);
  });
  dialog.addEventListener("click", (event) => {
    if (backdropDown && event.target === dialog && outside(event)) dialog.close();
    backdropDown = false;
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    document.documentElement.classList.remove("reference-viewer-open");
    opener?.focus({ preventScroll: true });
    opener = null;
    content.replaceChildren();
  });

  function show(entry, trigger) {
    if (dialog.open) return;
    opener = trigger;
    title.textContent = `${entry.title} · reference`;
    if (entry.image) {
      const figure = element("figure", "reference-viewer-document");
      const image = element("img");
      image.alt = `Scan of the ${entry.title} reference with the handwritten signature redacted. A summary and excerpt follow.`;
      const details = element("details", "reference-viewer-excerpt");
      details.append(element("summary", "", "Read summary and excerpt"),
        element("p", "", entry.summary),
        element("blockquote", "", `“${entry.quote}”`));
      image.addEventListener("error", () => {
        figure.replaceWith(element("p", "reference-viewer-paper", "The scan could not be loaded. A text summary and excerpt are below."));
        details.open = true;
      }, { once: true });
      image.src = entry.image;
      figure.append(image, element("figcaption", "", "Signature redacted in this public preview."));
      content.replaceChildren(figure, details);
    } else {
      const note = element("div", "reference-viewer-paper");
      note.append(element("p", "reference-viewer-context", entry.context),
        element("p", "reference-viewer-note", "Reference coming soon."));
      content.replaceChildren(note);
    }
    dialog.showModal();
    document.documentElement.classList.add("reference-viewer-open");
    dialog.scrollTop = 0;
    close.focus({ preventScroll: true });
  }
  for (const trigger of document.querySelectorAll("[data-reference-open]")) {
    const entry = references[trigger.dataset.referenceOpen];
    if (!entry) continue;
    trigger.hidden = false;
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(entry, trigger);
    });
  }
})();
