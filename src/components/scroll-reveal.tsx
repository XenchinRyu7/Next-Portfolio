"use client";

import { useEffect, useRef } from "react";

type Props = {
  children: React.ReactNode;
  className?: string;
  mode?: "words" | "block" | "fade";
  stagger?: number;
  delay?: number;
  start?: string;
};

function splitTextNodes(node: Node) {
  const children = Array.from(node.childNodes);
  for (const child of children) {
    if (child.nodeType === Node.TEXT_NODE) {
      const text = child.textContent ?? "";
      if (!text.trim()) continue;
      const frag = document.createDocumentFragment();
      text.split(/(\s+)/).forEach((part) => {
        if (!part.trim()) {
          frag.appendChild(document.createTextNode(part));
          return;
        }
        const span = document.createElement("span");
        span.className = "sr-word-inner";
        span.textContent = part;
        frag.appendChild(span);
      });
      child.parentNode?.replaceChild(frag, child);
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      splitTextNodes(child);
    }
  }
}

export default function ScrollReveal({
  children,
  className,
  mode = "fade",
  stagger = 0.045,
  delay = 0,
  start = "top 86%",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduce) return;

    let disposed = false;
    let revertCtx: (() => void) | undefined;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/dist/ScrollTrigger"),
      ]);

      if (disposed || !ref.current) return;
      gsap.registerPlugin(ScrollTrigger);

      if (mode === "words") {
        const headings = el.querySelectorAll("h1, h2, h3, p[data-split]");
        headings.forEach((h) => {
          if (h.getAttribute("data-split-done") === "1") return;
          splitTextNodes(h);
          h.setAttribute("data-split-done", "1");
        });

        const ctx = gsap.context(() => {
          gsap.from(el.querySelectorAll(".sr-word-inner"), {
            y: "0.7em",
            opacity: 0,
            duration: 0.85,
            ease: "power3.out",
            stagger,
            delay,
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: el, start, once: true },
          });
        }, el);
        revertCtx = () => ctx.revert();
      } else if (mode === "block") {
        const ctx = gsap.context(() => {
          gsap.from(el, {
            clipPath: "inset(100% 0 0 0)",
            opacity: 0,
            duration: 0.95,
            ease: "power3.out",
            delay,
            scrollTrigger: { trigger: el, start, once: true },
          });
        }, el);
        revertCtx = () => ctx.revert();
      } else {
        const targets = el.children.length > 0 ? el.children : [el];
        const ctx = gsap.context(() => {
          gsap.from(targets, {
            y: 28,
            opacity: 0,
            duration: 0.85,
            ease: "power3.out",
            stagger,
            delay,
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: el, start, once: true },
          });
        }, el);
        revertCtx = () => ctx.revert();
      }
    })();

    return () => {
      disposed = true;
      revertCtx?.();
    };
  }, [mode, stagger, delay, start]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
