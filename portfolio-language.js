(() => {
  "use strict";
  const root = document.documentElement;
  const url = new URL(location.href);
  const preference = "portfolio-language";
  const supported = new Set(["en", "pl"]);
  let saved;
  try { saved = localStorage.getItem(preference); } catch { /* Optional preference */ }
  const requested = url.searchParams.get("lang");
  const language = supported.has(requested) ? requested : (supported.has(saved) ? saved : "en");
  if (supported.has(requested)) {
    try { localStorage.setItem(preference, language); } catch { /* The URL still works */ }
  }
  root.lang = language;
  const shared = window.portfolioSharedPolish || {};
  const page = window.portfolioPagePolish || {};
  const normalize = s => s.replace(/\s+/gu, " ").trim();
  const t = (source) => {
    if (language !== "pl" || typeof source !== "string") return source;
    const key = normalize(source);
    if (!key) return source;
    const target = Object.hasOwn(page, key) ? page[key] :
      (Object.hasOwn(shared, key) ? shared[key] : undefined);
    if (target === undefined || target === key) return source;
    // Keep inter-element spaces around inline emphasis and links.
    return source.replace(/^(\s*)([\s\S]*?)(\s*)$/u, (_match, leading, _text, trailing) =>
      leading + target + trailing);
  };
  window.portfolioTranslate = t;

  if (language === "pl") {
    const excluded = "script, style, svg, textarea, code, pre, [translate=no]";
    const nodes = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.parentElement && !node.parentElement.closest(excluded)
          ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
      const value = t(node.data);
      if (value !== node.data) node.data = value;
    }
    const attrs = ["aria-label", "alt", "title", "placeholder"];
    const labelElements = document.querySelectorAll(attrs.map(attr => "[" + attr + "]").join(","));
    for (const element of labelElements) {
      if (element.closest("[translate=no]")) continue;
      for (const attr of attrs) {
        if (element.hasAttribute(attr)) element.setAttribute(attr, t(element.getAttribute(attr)));
      }
    }
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = t(description.content);
  }

  const other = language === "en" ? "pl" : "en";
  for (const toggle of document.querySelectorAll(".language-toggle")) {
    const target = new URL(url);
    target.searchParams.set("lang", other);
    toggle.href = target.href;
    toggle.textContent = other.toUpperCase();
    toggle.lang = other;
    toggle.hreflang = other;
    toggle.setAttribute("aria-label", other === "pl" ? "Przełącz na polski" : "Switch to English");
    toggle.hidden = false;
  }

  // Retain the selected locale even with storage blocked. Do not rewrite
  // anchors inside this page, external destinations, or media URLs.
  const sitePages = new Set([
    "index.html", "projects.html", "references.html", "certificates.html", "formation.html",
    "master-lease.html", "domvi.html", "gigcx-marketplace.html", "skippy-scout.html",
    "thunderpick.html", "fakturuj-to.html", "marciu.html", "hagios.html", "novmax.html", "fakturuj-landing.html"
  ]);
  if (language === "pl" || supported.has(requested)) {
    for (const link of document.querySelectorAll("a[href]:not(.language-toggle)")) {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#")) continue;
      const target = new URL(href, url);
      if (target.origin !== url.origin || !sitePages.has(target.pathname.split("/").pop())) continue;
      target.searchParams.set("lang", language);
      link.href = target.href;
    }
  }
})();
