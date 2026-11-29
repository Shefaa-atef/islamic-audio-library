"use client";

import { useEffect } from "react";

const targets = [
  ".bh-figure", ".bh-bandhead", ".bh-h2", ".bh-plate__head", ".bh-contents__row",
  ".bh-plate__progress", ".bh-words blockquote", ".bh-words__sign", ".bh-entry-l",
  ".bh-footer__inner", ".bh-prevnext__card", ".bh-notebox", ".bh-inplayer",
  ".bh-inner-hero h1", ".bh-inner-hero h2", ".library-admin h1", ".library-admin h2",
  ".bh-page > .bh-plate",
].join(",");

export function ScrollEntrances() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && !preference.matches && !entry.target.matches(":focus-within")) {
          entry.target.animate(
            [{ opacity: 0.12, translate: "0 42px" }, { opacity: 1, translate: "0 0" }],
            { duration: 850, easing: "cubic-bezier(.2,.75,.25,1)", id: "library-entrance" },
          );
        }
      }
    }, { rootMargin: "0px 0px -6% 0px" });

    function register(root: Element, added: boolean) {
      const update = (el: Element) => added ? observer.observe(el) : observer.unobserve(el);
      if (root.matches(targets)) update(root);
      root.querySelectorAll(targets).forEach(update);
    }
    register(document.body, true);
    const changes = new MutationObserver(records => {
      for (const record of records) {
        record.removedNodes.forEach(node => { if (node instanceof Element) register(node, false); });
        record.addedNodes.forEach(node => { if (node instanceof Element) register(node, true); });
      }
    });
    changes.observe(document.body, { childList: true, subtree: true });
    return () => { changes.disconnect(); observer.disconnect(); };
  }, []);
  return null;
}
