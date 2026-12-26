"use client";

import { useEffect, useState } from "react";

import styles from "./browser-window.module.css";

// FortyOne's own icons, so the two windows match.
const GLYPHS = {
  back: ["M15 6L9 12.0001L15 18"],
  copied: ["M5 13L9.5 17.5L19 7"],
  forward: ["M9.00005 6L15 12L9 18"],
  lock: [
    "M7 10H17A3.5 3.5 0 0 1 20.5 13.5V17.5A3.5 3.5 0 0 1 17 21H7A3.5 3.5 0 0 1 3.5 17.5V13.5A3.5 3.5 0 0 1 7 10Z",
    "M7.5 10V7.5C7.5 5.01472 9.51472 3 12 3C14.4853 3 16.5 5.01472 16.5 7.5V10"
  ],
  plus: ["M12 4V20", "M4 12H20"],
  reload: ["M21 12A9 9 0 1 1 18.36 5.64L21 8", "M21 3V8H16"],
  share: [
    "M8 7C8 7 10.1958 4.28386 11.4044 3.23889C11.5987 3.0709 11.8169 2.99152 12.0337 3.00072C12.2282 3.00897 12.4215 3.08844 12.5958 3.23912C13.8041 4.28428 16 7 16 7M12.0337 4V15",
    "M8 11C6.59987 11 5.8998 11 5.36502 11.2725C4.89462 11.5122 4.51217 11.8946 4.27248 12.365C4 12.8998 4 13.5999 4 15V16C4 18.357 4 19.5355 4.73223 20.2678C5.46447 21 6.64298 21 9 21H15C17.357 21 18.5355 21 19.2678 20.2678C20 19.5355 20 18.357 20 16V15C20 13.5999 20 12.8998 19.7275 12.365C19.4878 11.8946 19.1054 11.5122 18.635 11.2725C18.1002 11 17.4001 11 16 11"
  ],
  tabs: [
    "M9 15C9 12.1716 9 10.7574 9.87868 9.87868C10.7574 9 12.1716 9 15 9H16C18.8284 9 20.2426 9 21.1213 9.87868C22 10.7574 22 12.1716 22 15V16C22 18.8284 22 20.2426 21.1213 21.1213C20.2426 22 18.8284 22 16 22H15C12.1716 22 10.7574 22 9.87868 21.1213C9 20.2426 9 18.8284 9 16V15Z",
    "M16.9999 9C16.9975 6.04291 16.9528 4.51121 16.092 3.46243C15.9258 3.25989 15.7401 3.07418 15.5376 2.90796C14.4312 2 12.7875 2 9.5 2C6.21252 2 4.56878 2 3.46243 2.90796C3.25989 3.07417 3.07418 3.25989 2.90796 3.46243C2 4.56878 2 6.21252 2 9.5C2 12.7875 2 14.4312 2.90796 15.5376C3.07417 15.7401 3.25989 15.9258 3.46243 16.092C4.51121 16.9528 6.04291 16.9975 9 16.9999"
  ]
};

function Glyph({ name }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      {GLYPHS[name].map((path) => (
        <path d={path} key={path} />
      ))}
    </svg>
  );
}

export function BrowserToolbar({ domain, href, labels, onReload, visit }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;

    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(href);
      setCopied(true);
    } catch {
      // Without clipboard access the address is still there to read.
    }
  }

  const tab = { href, rel: "noopener noreferrer", target: "_blank" };
  const tool = `rounded-full ${styles.tool}`;

  return (
    <div className={styles.toolbar}>
      <div className={styles.leftTools}>
        <span aria-hidden="true" className={styles.lights}>
          <i className="bg-[#ff5f57]" />
          <i className="bg-[#febc2e]" />
          <i className="bg-[#28c840]" />
        </span>
        {/* The site's own history is out of reach, so back starts it afresh. */}
        <div aria-hidden="true" className={`rounded-full ${styles.history}`}>
          <button className={tool} onClick={onReload} tabIndex={-1} type="button">
            <Glyph name="back" />
          </button>
          <button className={tool} disabled tabIndex={-1} type="button">
            <Glyph name="forward" />
          </button>
        </div>
      </div>
      <div className={`rounded-full ${styles.address}`}>
        <span className={styles.location} key={visit}>
          <Glyph name="lock" />
          <span>{domain}</span>
        </span>
        <button
          aria-label={labels.reload}
          className={`rounded-full ${styles.reload}`}
          onClick={onReload}
          title={labels.reload}
          type="button"
        >
          <Glyph name="reload" />
        </button>
      </div>
      <div className={`rounded-full ${styles.rightTools}`}>
        <button
          aria-label={labels.copyLink}
          className={tool}
          onClick={copyLink}
          title={copied ? labels.linkCopied : labels.copyLink}
          type="button"
        >
          <Glyph name={copied ? "copied" : "share"} />
        </button>
        <a
          {...tab}
          aria-label={`${labels.openTab}: ${domain}`}
          className={`${tool} ${styles.newTab}`}
          title={labels.openTab}
        >
          <Glyph name="plus" />
        </a>
        <a {...tab} aria-hidden="true" className={tool} tabIndex={-1}>
          <Glyph name="tabs" />
        </a>
        <span className="sr-only" role="status">
          {copied ? labels.linkCopied : ""}
        </span>
      </div>
    </div>
  );
}
