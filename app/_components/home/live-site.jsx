"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { BrowserToolbar } from "./browser-toolbar";
import styles from "./browser-window.module.css";

// The width the embedded page is laid out at before it is scaled to fit.
const PAGE_WIDTH = 1280;
const LIVE_QUERY = "(min-width: 861px) and (hover: hover)";
// Loading a whole site costs frames, so it waits for the scrolling to settle.
const SETTLE = 220;
// Out of reach this long, a site nobody opened gives its memory back.
const RELEASE = 6000;
// How far the pointer itself must travel to count as reaching for the site.
const REACH = 5;

/**
 * The real site in a browser window. A still shows until it has loaded, and is
 * all that phones get. It goes live as soon as the pointer moves over it, but
 * not when the page merely scrolls beneath a resting one, so nobody is caught
 * inside it on the way past. Only sites near the screen are kept running, and
 * one marked `onReach` does not even load until then.
 */
export function LiveSite({
  domain,
  href,
  labels,
  name,
  onReach = false,
  preload,
  still,
  stillPhone
}) {
  const viewportRef = useRef(null);
  const frameRef = useRef(null);
  const enteredAt = useRef(null);
  const visited = useRef(false);
  const canRun = useRef(false);
  const [visit, setVisit] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;

    if (!window.matchMedia(LIVE_QUERY).matches || navigator.connection?.saveData) {
      return undefined;
    }

    const resize = new ResizeObserver(([entry]) => {
      const { width } = entry.contentRect;

      viewport.style.setProperty(
        "--fit",
        String(Math.min(1.15, width / PAGE_WIDTH))
      );
    });
    canRun.current = true;

    const whenIdle = window.requestIdleCallback ?? ((run) => run());
    let near = false;
    let timer = 0;

    function load() {
      window.removeEventListener("scroll", settle);
      whenIdle(
        () => {
          if (near) setMounted(true);
        },
        { timeout: 800 }
      );
    }

    function settle() {
      window.clearTimeout(timer);
      timer = window.setTimeout(load, SETTLE);
    }

    function release() {
      if (visited.current) return;

      setMounted(false);
      setLoaded(false);
    }

    const arrival = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        window.removeEventListener("scroll", settle);
        window.clearTimeout(timer);

        if (near && !onReach) {
          window.addEventListener("scroll", settle, { passive: true });
          settle();
        } else if (!near) {
          timer = window.setTimeout(release, RELEASE);
        }
      },
      { rootMargin: "60% 0px" }
    );

    resize.observe(viewport);
    arrival.observe(viewport);

    return () => {
      near = false;
      window.clearTimeout(timer);
      window.removeEventListener("scroll", settle);
      resize.disconnect();
      arrival.disconnect();
    };
  }, [onReach]);

  // Another origin's history is out of reach, so going back starts it afresh.
  function restart() {
    setLoaded(false);
    setActive(false);
    setVisit((current) => current + 1);
  }

  function enter() {
    if (!canRun.current) return;

    visited.current = true;
    setMounted(true);
    setActive(true);
  }

  function reach(event) {
    const { screenX, screenY } = event;

    if (event.type === "pointerenter" || !enteredAt.current) {
      enteredAt.current = { screenX, screenY };
      return;
    }

    const travelled = Math.hypot(
      screenX - enteredAt.current.screenX,
      screenY - enteredAt.current.screenY
    );

    if (travelled > REACH) enter();
  }

  function explore() {
    enter();
    window.requestAnimationFrame(() => frameRef.current?.focus());
  }

  const cover = "absolute inset-0 z-1 grid place-items-center";

  return (
    <div
      className={`${styles.frame} rounded-window-sm max-[860px]:max-w-[560px] md:rounded-window`}
    >
      <BrowserToolbar
        domain={domain}
        href={href}
        labels={labels}
        onReload={restart}
        visit={visit}
      />
      <div
        className={`${styles.page} aspect-[8/5] max-h-[calc(100svh-100px)] w-full rounded-window-xs max-[860px]:aspect-[13/20] max-[860px]:max-h-none md:rounded-window-sm`}
        onBlur={(event) => {
          if (event.target === frameRef.current) setActive(false);
        }}
        onPointerLeave={() => {
          enteredAt.current = null;
          setActive(false);
        }}
        ref={viewportRef}
      >
        <Image
          alt={name}
          className="h-auto w-full max-[860px]:hidden"
          preload={preload}
          sizes="(max-width: 860px) 1px, 96vw"
          src={still}
        />
        <Image
          alt={name}
          className="hidden h-auto w-full max-[860px]:block"
          sizes="(max-width: 860px) 94vw, 1px"
          src={stillPhone}
        />
        {mounted ? (
          <iframe
            // Laid out at a desktop width, then scaled to the window. Kept
            // light so it matches the still beneath it.
            className={`absolute top-0 left-0 h-[calc(100%/var(--fit,1))] w-[calc(100%/var(--fit,1))] origin-top-left scale-(--fit) border-0 bg-white scheme-light transition-opacity delay-300 duration-500 ${loaded ? "opacity-100" : "opacity-0"} ${active ? "" : "pointer-events-none"}`}
            key={visit}
            onLoad={() => setLoaded(true)}
            ref={frameRef}
            sandbox="allow-forms allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"
            src={href}
            tabIndex={active ? 0 : -1}
            title={name}
          />
        ) : null}
        {loaded ? (
          <button
            aria-label={`${labels.explore}: ${name}`}
            className={`${cover} group cursor-default focus-visible:outline-none ${active ? "hidden" : ""}`}
            onClick={explore}
            onPointerEnter={reach}
            onPointerMove={reach}
            type="button"
          >
            <span className="rounded-md bg-[#111] px-5 py-3 text-[15px] font-medium text-white opacity-0 group-focus-visible:opacity-100">
              {labels.explore}
            </span>
          </button>
        ) : (
          <a
            aria-label={domain}
            className={cover}
            href={href}
            onPointerEnter={reach}
            onPointerMove={reach}
            rel="noopener noreferrer"
            target="_blank"
          />
        )}
      </div>
    </div>
  );
}
