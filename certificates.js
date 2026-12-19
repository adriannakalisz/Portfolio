(() => {
  "use strict";
  const list = document.querySelector(".cert-list");
  const courses = [...list.querySelectorAll(".cert-course")];
  const preview = document.querySelector(".cert-preview");
  const slot = preview.parentElement;
  const open = preview.querySelector(".cert-open");
  const thumbnail = open.querySelector("img");
  const time = open.querySelector("time");
  const dialog = document.querySelector(".cert-dialog");
  const full = dialog.querySelector("img");
  const heading = dialog.querySelector("h2");
  const compact = matchMedia("(max-width: 780px)");
  const t = window.portfolioTranslate || (value => value);
  let selected;

  function positionPreview() {
    const target = compact.matches ? selected : slot;
    if (preview.parentElement !== target) target.append(preview);
  }

  function select(course, keepSelection = false) {
    selected = course;
    for (const candidate of courses) {
      const current = candidate === course;
      candidate.toggleAttribute("data-selected", current);
      candidate.querySelector(".cert-select").setAttribute("aria-expanded", String(current));
      candidate.querySelector(".cert-description").hidden = !current;
    }
    const link = course.querySelector(".cert-select");
    const alt = link.querySelector(".cert-name").textContent + " – " + link.querySelector(".cert-issuer").textContent.split(" · ")[0];
    const url = link.getAttribute("href");
    open.setAttribute("href", url);
    thumbnail.setAttribute("src", url);
    thumbnail.alt = alt;
    time.dateTime = link.dataset.date;
    time.textContent = t(link.dataset.issued);
    positionPreview();
    if (keepSelection) {
      const url = new URL(location.href);
      url.hash = "certificate-" + course.dataset.course;
      history.replaceState(null, "", url);
      const toggle = document.querySelector(".language-toggle");
      if (toggle?.href) {
        const nextLocale = new URL(toggle.href);
        nextLocale.hash = url.hash;
        toggle.href = nextLocale;
      }
    }
  }

  for (const course of courses) {
    const link = course.querySelector(".cert-select");
    if (document.documentElement.lang === "pl" && link.dataset.imagePl) link.href = link.dataset.imagePl;
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(course, true);
    });
  }
  select(courses.find(course => location.hash === "#certificate-" + course.dataset.course) || courses[0]);
  compact.addEventListener("change", positionPreview);

  if (typeof dialog.showModal === "function") {
    open.setAttribute("aria-haspopup", "dialog");
    open.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      heading.textContent = selected.querySelector(".cert-name").textContent;
      full.alt = thumbnail.alt;
      full.src = open.href;
      dialog.style.setProperty("--cert-modal-width", selected.dataset.course === "skvot" ? "922px" : "1080px");
      open.focus({ preventScroll: true });
      dialog.showModal();
      dialog.querySelector("button").focus();
    });
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  }
})();
