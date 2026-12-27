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

// Static utility class + CSS transitions instead of loading GSAP/ScrollTrigger
// (112 KB) on mobile just for one-shot entrance reveals.
const EASE = "cubic-bezier(0.25, 1, 0.5, 1)";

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

    // Convert "top 86%" style offset into a negative bottom rootMargin.
    const topPercent = Number(start.match(/top\s+(\d+(?:\.\d+)?)%/)?.[1] ?? 86);
    const rootMargin = `0px 0px -${Math.max(0, 100 - topPercent)}% 0px`;

    let nodes: HTMLElement[] = [];
    let duration = 0.85;
    const timeouts: number[] = [];

    const clearInline = (node: HTMLElement) => {
      node.style.removeProperty("opacity");
      node.style.removeProperty("transform");
      node.style.removeProperty("clip-path");
      node.style.removeProperty("transition");
      node.style.removeProperty("will-change");
    };

    if (mode === "words") {
      const headings = el.querySelectorAll("h1, h2, h3, p[data-split]");
      headings.forEach((h) => {
        if (h.getAttribute("data-split-done") === "1") return;
        splitTextNodes(h);
        h.setAttribute("data-split-done", "1");
      });
      nodes = Array.from(
        el.querySelectorAll<HTMLElement>(".sr-word-inner")
      );
      nodes.forEach((node) => {
        node.style.opacity = "0";
        node.style.transform = "translate3d(0, 0.7em, 0)";
        node.style.willChange = "transform, opacity";
      });
    } else if (mode === "block") {
      duration = 0.95;
      nodes = [el];
      el.style.opacity = "0";
      el.style.clipPath = "inset(100% 0 0 0)";
      el.style.willChange = "opacity, clip-path";
    } else {
      nodes = (
        el.children.length > 0 ? Array.from(el.children) : [el]
      ) as HTMLElement[];
      nodes.forEach((node) => {
        node.style.opacity = "0";
        node.style.transform = "translate3d(0, 28px, 0)";
        node.style.willChange = "transform, opacity";
      });
    }

    let started = false;
    let raf = 0;
    let observer: IntersectionObserver | undefined;

    const animate = () => {
      if (started) return;
      started = true;
      observer?.disconnect();

      if (mode === "block") {
        el.style.transition = `opacity ${duration}s ${EASE}, clip-path ${duration}s ${EASE}`;
        el.style.transitionDelay = `${delay}s`;
      } else {
        nodes.forEach((node, i) => {
          const nodeDelay = delay + i * stagger;
          if (mode === "words") {
            node.style.transition = `opacity ${duration}s ${EASE} ${nodeDelay}s, transform ${duration}s ${EASE} ${nodeDelay}s`;
          } else {
            node.style.transition = `opacity ${duration}s ${EASE} ${nodeDelay}s, transform ${duration}s ${EASE} ${nodeDelay}s`;
          }
        });
      }

      // One frame ensures the hidden state was committed before transitioning.
      raf = requestAnimationFrame(() => {
        if (mode === "block") {
          el.style.opacity = "1";
          el.style.clipPath = "inset(0% 0 0 0)";
        } else {
          nodes.forEach((node) => {
            node.style.opacity = "1";
            node.style.transform = "translate3d(0, 0, 0)";
          });
        }
      });

      const lastDelay =
        mode === "block" ? delay : delay + Math.max(0, nodes.length - 1) * stagger;
      const totalMs = (lastDelay + duration) * 1000 + 120;
      timeouts.push(
        window.setTimeout(() => {
          nodes.forEach((node) => clearInline(node));
        }, totalMs)
      );
    };

    if (typeof IntersectionObserver === "undefined") {
      animate();
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) animate();
        },
        { rootMargin, threshold: 0 }
      );
      observer.observe(el);
    }

    return () => {
      observer?.disconnect();
      if (raf) cancelAnimationFrame(raf);
      timeouts.forEach((id) => clearTimeout(id));
      nodes.forEach((node) => clearInline(node));
    };
  }, [mode, stagger, delay, start]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
