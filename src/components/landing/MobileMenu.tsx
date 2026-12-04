"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Button } from "@/components/ui";
import { MenuField } from "@/components/three/MenuField";
import { prefersReducedMotion } from "@/lib/random";

type Link = { href: string; label: string };

/* The curtain drops from the top edge and lifts back up on close. When the
   header bar is showing, it starts from and stops at the bar's bottom edge. */
const CLIP_OPEN = "inset(0% 0% 0% 0%)";
const clipShut = (stopAt: number) => `inset(0% 0% calc(100% - ${stopAt}px) 0%)`;
const CURTAIN = "cubic-bezier(0.83,0,0.17,1)";
const OUT = "cubic-bezier(0.16,1,0.3,1)";
const IN = "cubic-bezier(0.55,0,0.7,0.2)";
/* How long the close sequence runs before the menu unmounts. */
const EXIT_MS = 950;

type Phase = "enter" | "open" | "exit";

const pad = (n: number) => String(n).padStart(2, "0");

const lockPage = (locked: boolean) => {
  document.documentElement.style.overflow = locked ? "hidden" : "";
  if (locked) window.__lenis?.stop();
  else window.__lenis?.start();
};

/**
 * Full-screen mobile menu. A dark curtain drops from the top, then the
 * rules draw across and each link rises out of
 * its mask. Closing lifts the links out the top before the curtain rolls
 * back up. Scrolling behind it is locked while open.
 */
export function MobileMenu({
  open,
  onClose,
  links,
  current,
  stopAt = 0,
}: {
  open: boolean;
  onClose: () => void;
  links: Link[];
  current: number | null;
  /* How far down (px) the curtain's edge starts on open and stops on close. */
  stopAt?: number;
}) {
  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState<Phase>("enter");
  const [pick, setPick] = useState<number | null>(null);
  const closing = useRef(!open);
  const firstLink = useRef<HTMLAnchorElement>(null);

  // Mount in the "enter" pose, then open on the next frame so every piece has
  // a start state; on close, play the exit sequence before unmounting.
  useEffect(() => {
    closing.current = !open;
    let inner = 0;
    const id = requestAnimationFrame(() => {
      if (open) {
        setPick(null);
        setMounted(true);
        inner = requestAnimationFrame(() => setPhase("open"));
      } else setPhase("exit");
    });
    const t = open
      ? 0
      : window.setTimeout(() => {
          setMounted(false);
          setPhase("enter");
        }, prefersReducedMotion() ? 0 : EXIT_MS);
    return () => {
      cancelAnimationFrame(id);
      cancelAnimationFrame(inner);
      window.clearTimeout(t);
    };
  }, [open]);

  // Lock the page underneath while open.
  useEffect(() => {
    if (!open) return;
    lockPage(true);
    return () => lockPage(false);
  }, [open]);

  const shown = phase === "open";
  useEffect(() => {
    if (shown) firstLink.current?.focus({ preventScroll: true });
  }, [shown]);

  // Close first, then glide to the section while the wipe retracts.
  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onClose();
    lockPage(false);
    const lenis = window.__lenis;
    if (lenis) {
      lenis.scrollTo(href, { offset: -88, duration: 1.2 });
    } else {
      const el = document.querySelector<HTMLElement>(href);
      if (el)
        window.scrollTo({
          top: el.getBoundingClientRect().top + window.scrollY - 88,
          behavior: "smooth",
        });
    }
    history.replaceState(null, "", href);
  };

  if (!mounted) return null;

  const still = prefersReducedMotion();
  const exit = phase === "exit";
  const n = links.length;
  const t = (css: string) => (still ? "none" : css);

  // On close the panel waits for the links to start leaving before it lifts.
  const curtain = {
    clipPath: shown ? CLIP_OPEN : clipShut(stopAt),
    transition: t(`clip-path ${shown ? 0.8 : 0.7}s ${CURTAIN} ${shown ? 0 : 0.22}s`),
  };

  // Links rise from below with a slight tilt, and leave out the top.
  const rise = (i: number) => ({
    transform: shown ? "none" : exit ? "translateY(-110%)" : "translateY(110%) rotate(5deg)",
    transition: t(
      shown ? `transform 1.1s ${OUT} ${0.42 + i * 0.065}s` : `transform 0.45s ${IN} ${(n - 1 - i) * 0.03}s`,
    ),
  });

  // Rules draw in from the left and wipe out to the right.
  const rule = (i: number) => ({
    transform: shown ? "scaleX(1)" : "scaleX(0)",
    transformOrigin: shown ? "left" : "right",
    transition: t(shown ? `transform 1s ${OUT} ${0.36 + i * 0.065}s` : `transform 0.45s ${IN}`),
  });

  const fade = (delay: number) => ({
    opacity: shown ? 1 : 0,
    transform: shown ? "none" : exit ? "translateY(-12px)" : "translateY(16px)",
    transition: t(
      shown
        ? `transform 0.9s ${OUT} ${delay}s, opacity 0.6s ${delay}s`
        : `transform 0.4s ${IN}, opacity 0.3s`,
    ),
  });

  return (
    <div
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className={`fixed inset-0 z-40 lg:hidden ${shown ? "" : "pointer-events-none"}`}
    >
      <div
        className="absolute inset-0 overflow-y-auto overscroll-contain bg-[#0a0a0a] text-paper will-change-[clip-path]"
        style={curtain}
      >
        <MenuField closing={closing} className="pointer-events-none fixed inset-0" />

        <div className="relative flex min-h-full flex-col px-4 pt-[92px] pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-6">
          <div className="relative">
            <div
              className="flex items-center justify-between pb-3 text-xs font-semibold tracking-[0.14em] text-paper uppercase"
              style={fade(0.38)}
            >
              <span>Menu</span>
              <span>
                <span lang="zh-Hans">中文</span> / EN
              </span>
            </div>
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-paper" style={rule(-1)} />
          </div>

          <nav
            aria-label="Mobile"
            className="mt-4"
            onPointerMove={(e) => {
              const a = (e.target as Element).closest<HTMLElement>("[data-idx]");
              if (a) setPick(Number(a.dataset.idx));
            }}
          >
            <ol>
              {links.map((l, i) => {
                const here = i === current;
                return (
                  <li key={l.href} className="relative overflow-hidden">
                    <a
                      ref={i === 0 ? firstLink : undefined}
                      href={l.href}
                      data-idx={i}
                      onClick={(e) => go(e, l.href)}
                      onFocus={() => setPick(i)}
                      aria-current={here ? "location" : undefined}
                      className="group grid origin-bottom-left grid-cols-[2.25rem_1fr_auto] items-center py-2.5 outline-none will-change-transform"
                      style={rise(i)}
                    >
                      <span className="text-sm text-paper tabular-nums">{pad(i + 1)}</span>
                      <span
                        className={`display text-[length:calc(clamp(2.6rem,12.5vw,4.25rem)*var(--ts))] leading-[1] transition-transform duration-300 group-hover:translate-x-2 group-data-[hover]:translate-x-2 ${
                          i === pick ? "translate-x-2" : ""
                        }`}
                      >
                        {l.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`size-2.5 rounded-full ${here ? "bg-red" : ""}`}
                      />
                    </a>
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-paper" style={rule(i)} />
                  </li>
                );
              })}
            </ol>
          </nav>

          <div className="mt-auto grid gap-2 pt-10" style={fade(0.75)}>
            <Button href="/request-access" variant="white" className="w-full" onClick={onClose}>
              Book a sample audit
            </Button>
            <Button href="/signup" variant="outline-light" className="w-full" onClick={onClose}>
              Sign up
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
