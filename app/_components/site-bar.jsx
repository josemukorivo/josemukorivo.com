"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { localizePath } from "../../lib/i18n-config";
import { SITE_NAME } from "../../lib/site";
import { requestPortfolioAssistantOpen } from "./assistant-events";
import styles from "./site-bar.module.css";
import { SiteMenu } from "./site-menu";

// Past this the header has scrolled off, and can come back on its own.
const HEADER_HEIGHT = 100;

/**
 * Lies on the page at the top, leaves while reading down, and returns as a
 * plain strip on the way back up.
 */
function nextPlace(place, y, previous) {
  if (y <= 4) return "top";
  if (place === "top" && y < HEADER_HEIGHT) return "top";
  if (y < previous) return "back";
  return place === "back" || place === "leaving" ? "leaving" : "away";
}

export function SiteBar({
  isHome = false,
  locale,
  messages,
  onScene = isHome
}) {
  const [place, setPlace] = useState("top");
  const Name = isHome ? "h1" : "p";
  const { navigation } = messages;

  useEffect(() => {
    let previous = window.scrollY;

    function follow() {
      const y = Math.max(0, window.scrollY);

      // Ignore jitter, but never miss the top.
      if (y > 4 && Math.abs(y - previous) < 6) return;

      const before = previous;

      setPlace((current) => nextPlace(current, y, before));
      previous = y;
    }

    window.addEventListener("scroll", follow, { passive: true });
    return () => window.removeEventListener("scroll", follow);
  }, []);

  return (
    <header
      className={styles.holder}
      data-scene={onScene ? "true" : undefined}
      data-site-header="true"
    >
      <div
        className={styles.bar}
        data-ground={onScene && place === "top" ? "blue" : undefined}
        data-place={place}
      >
        <Name className={styles.name}>
          <Link href={localizePath("/", locale)}>{SITE_NAME}</Link>
        </Name>
        <button
          className={styles.control}
          onClick={() => requestPortfolioAssistantOpen("site_header")}
          type="button"
        >
          <span className={styles.long}>{navigation.assistant}</span>
          <span className={styles.short}>Maya</span>
        </button>
        <SiteMenu
          links={messages.home.socialLinks}
          locale={locale}
          messages={navigation}
        />
      </div>
    </header>
  );
}
