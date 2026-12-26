"use client";

import { useEffect, useRef } from "react";

import styles from "./lively-text.module.css";

const REST = 500;
const HEAVY = 860;
// How far the pointer is felt, and how high a letter lifts, in letter heights.
const REACH = 0.95;
const LIFT = 0.07;
const STIFFNESS = 0.16;
const DAMPING = 0.68;
// One wave runs through the letters after they land, to show they are alive.
const WAVE_DURATION = 1100;

/** Letters swell and lift towards the pointer, then spring back. */
function startLetters(root, waveDelay) {
  const letters = [...root.querySelectorAll("[data-letter]")].map((node) => ({
    node,
    level: 0,
    speed: 0,
    x: 0,
    y: 0
  }));
  const pointer = { x: 0, y: 0, near: false };
  let height = 0;
  let width = 0;
  let frame = 0;
  let waveStart = 0;
  let waveTimer = 0;
  let visible = false;

  // Resting places, read once so the animation never has to measure.
  function measure() {
    const origin = root.getBoundingClientRect();

    height = parseFloat(getComputedStyle(root).fontSize);
    width = origin.width;
    letters.forEach((letter) => {
      letter.x = letter.node.offsetLeft + letter.node.offsetWidth / 2;
      letter.y = letter.node.offsetTop + letter.node.offsetHeight / 2;
    });
  }

  function targetFor(letter, sweep) {
    const reach = height * REACH;
    const gap = pointer.near
      ? Math.hypot(letter.x - pointer.x, (letter.y - pointer.y) * 1.3)
      : Math.abs(letter.x - sweep);
    const pull = Math.max(0, 1 - gap / reach);

    return pull * pull * (3 - 2 * pull) * (pointer.near ? 1 : 0.6);
  }

  function tick(now) {
    const progress = waveStart ? (now - waveStart) / WAVE_DURATION : 1;
    const reach = height * REACH;
    const sweep =
      progress < 1 ? progress * (width + reach * 2) - reach : Infinity;
    let moving = progress < 1;

    letters.forEach((letter) => {
      const target = targetFor(letter, sweep);

      letter.speed =
        (letter.speed + (target - letter.level) * STIFFNESS) * DAMPING;
      letter.level += letter.speed;

      const settled =
        Math.abs(letter.speed) < 0.002 &&
        Math.abs(target - letter.level) < 0.002;

      if (settled) letter.level = target;
      else moving = true;

      const { style } = letter.node;

      if (settled && !target) {
        style.fontWeight = "";
        style.transform = "";
      } else {
        style.fontWeight = String(
          Math.round(REST + (HEAVY - REST) * Math.max(0, letter.level))
        );
        style.transform = `translateY(${(-LIFT * letter.level).toFixed(4)}em)`;
      }
    });

    frame = moving && visible ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (!frame && visible) frame = requestAnimationFrame(tick);
  }

  function follow(event) {
    if (event.pointerType !== "mouse" || !visible) return;

    const box = root.getBoundingClientRect();
    const reach = height * REACH;
    const wasNear = pointer.near;

    pointer.x = event.clientX - box.left;
    pointer.y = event.clientY - box.top;
    pointer.near =
      pointer.x > -reach &&
      pointer.x < box.width + reach &&
      pointer.y > -reach &&
      pointer.y < box.height + reach;

    if (pointer.near || wasNear) wake();
  }

  function wave() {
    if (!visible || pointer.near) return;

    waveStart = performance.now();
    wake();
  }

  const resize = new ResizeObserver(() => {
    if (!frame) measure();
  });
  const sight = new IntersectionObserver(([entry]) => {
    const arrived = entry.isIntersecting && !visible;

    visible = entry.isIntersecting;

    if (arrived && waveDelay !== undefined && !waveStart && !waveTimer) {
      waveTimer = window.setTimeout(wave, waveDelay);
    }
  });

  measure();
  document.fonts?.ready.then(measure);
  resize.observe(root);
  sight.observe(root);
  window.addEventListener("pointermove", follow, { passive: true });

  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(waveTimer);
    resize.disconnect();
    sight.disconnect();
    window.removeEventListener("pointermove", follow);
    letters.forEach(({ node }) => node.removeAttribute("style"));
  };
}

/**
 * Makes the letters inside it answer the pointer. `wave` is how long to wait,
 * in milliseconds, before the one wave that runs through them on arrival.
 */
export function LivelyText({
  as: Tag = "span",
  children,
  className,
  label,
  style,
  wave
}) {
  const ref = useRef(null);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    return still.matches ? undefined : startLetters(ref.current, wave);
  }, [wave]);

  return (
    <Tag
      aria-label={label}
      className={[styles.lively, className].filter(Boolean).join(" ")}
      ref={ref}
      style={style}
    >
      {children}
    </Tag>
  );
}
