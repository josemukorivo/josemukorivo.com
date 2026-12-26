"use client";

import styles from "./controls.module.css";

/** One of a few things at a time. Each option is [value, name]. */
export function Choice({ label, onChange, options, value }) {
  return (
    <div aria-label={label} className={styles.choice} role="group">
      {options.map(([option, name]) => (
        <button
          aria-pressed={option === value}
          key={option}
          onClick={() => onChange(option)}
          type="button"
        >
          {name}
        </button>
      ))}
    </div>
  );
}

export function Switch({ children, on, onChange }) {
  return (
    <button
      aria-checked={on}
      className={styles.switch}
      onClick={() => onChange(!on)}
      role="switch"
      type="button"
    >
      <i aria-hidden="true" />
      {children}
    </button>
  );
}

export function Slider({ label, max, min, onChange, step = 1, text, value }) {
  const at = `${((value - min) / (max - min)) * 100}%`;

  return (
    <label className={styles.slider}>
      <span>
        {label}
        <b>{text}</b>
      </span>
      <input
        aria-valuetext={text}
        max={max}
        min={min}
        onChange={(event) => onChange(Number(event.target.value))}
        step={step}
        style={{ "--at": at }}
        type="range"
        value={value}
      />
    </label>
  );
}

export function Press({ children, ...props }) {
  return (
    <button className={styles.press} type="button" {...props}>
      {children}
    </button>
  );
}
