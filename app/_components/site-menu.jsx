"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { localizePath, stripLocaleFromPathname } from "../../lib/i18n-config";
import { RESUME_URL, SITE_EMAIL } from "../../lib/site";
import { requestPortfolioAssistantOpen } from "./assistant-events";
import { IconArrow } from "./site-icon";
import bar from "./site-bar.module.css";
import styles from "./site-menu.module.css";

const PAGES = [
  { href: "/", id: "home" },
  { href: "/projects", id: "projects" },
  { href: "/blog", id: "writing" }
];

function isCurrent(pathname, href) {
  return href === "/" ? pathname === href : pathname.startsWith(href);
}

export function SiteMenu({ links, locale, messages }) {
  const pathname = stripLocaleFromPathname(usePathname() ?? "/");
  const dialogRef = useRef(null);
  const socials = [
    { href: "https://github.com/josemukorivo", label: links.github },
    { href: "https://www.linkedin.com/in/josemukorivo/", label: links.linkedin },
    { href: "https://x.com/josemukorivo", label: links.x }
  ];
  const close = () => dialogRef.current?.close();

  // Covers the browser's back button, which no click handler sees.
  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  return (
    <>
      <button
        aria-haspopup="dialog"
        className={bar.control}
        onClick={() => dialogRef.current?.showModal()}
        type="button"
      >
        <span>{messages.menu}</span>
        <span aria-hidden="true" className={styles.lines} />
      </button>
      <dialog
        aria-label={messages.menu}
        className={styles.drawer}
        data-ground="blue"
        onClick={(event) => {
          // Only the backdrop reports the dialog itself as the target.
          if (event.target === event.currentTarget) close();
        }}
        ref={dialogRef}
      >
        <div className={styles.panel}>
          <button
            className={`${bar.control} ${styles.close}`}
            onClick={close}
            type="button"
          >
            <span>{messages.close}</span>
            <span aria-hidden="true" className={styles.lines} />
          </button>
          <nav aria-label={messages.ariaLabel}>
            <ul className={styles.pages}>
              {PAGES.map((page) => (
                <li key={page.id}>
                  <Link
                    aria-current={
                      isCurrent(pathname, page.href) ? "page" : undefined
                    }
                    href={localizePath(page.href, locale)}
                    onClick={close}
                  >
                    {messages[page.id]}
                  </Link>
                </li>
              ))}
              <li>
                <a href={RESUME_URL} onClick={close}>
                  {links.resume}
                </a>
              </li>
            </ul>
          </nav>
          <div className={styles.foot}>
            <button
              className={styles.maya}
              onClick={() => {
                close();
                requestPortfolioAssistantOpen("site_menu");
              }}
              type="button"
            >
              {messages.assistant}
              <IconArrow />
            </button>
            <a className={styles.email} href={`mailto:${SITE_EMAIL}`}>
              {SITE_EMAIL}
            </a>
            <div className={styles.footRow}>
              <ul aria-label={links.label}>
                {socials.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} rel="noopener noreferrer" target="_blank">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
