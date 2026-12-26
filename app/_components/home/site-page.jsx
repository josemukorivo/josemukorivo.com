import Link from "next/link";

import { localizePath } from "../../../lib/i18n-config";
import { RESUME_URL, SITE_EMAIL, SITE_NAME } from "../../../lib/site";
import { LanguageSwitcher } from "../language-switcher";
import { SiteBar } from "../site-bar";
import styles from "./home.module.css";
import { Letters } from "./letters";
import { LivelyText } from "./lively-text";

/** The header runs in the browser, so it is sent only the words it shows. */
export function barMessages({ home, navigation }) {
  return {
    home: { socialLinks: home.socialLinks },
    navigation
  };
}

export function SiteEnd({ locale, messages }) {
  const labels = messages.home.socialLinks;

  return (
    <footer className={styles.end} data-ground="blue">
      <a
        aria-label={labels.email}
        className={styles.endEmail}
        href={`mailto:${SITE_EMAIL}`}
      >
        <LivelyText>
          <Letters text={SITE_EMAIL} />
        </LivelyText>
      </a>
      <div className={styles.endRow}>
        <nav aria-label={messages.navigation.ariaLabel}>
          <ul className={styles.socialRow}>
            <li>
              <Link href={localizePath("/projects", locale)}>
                {messages.navigation.projects}
              </Link>
            </li>
            <li>
              <Link href={localizePath("/blog", locale)}>
                {messages.navigation.writing}
              </Link>
            </li>
            <li>
              <a href={RESUME_URL}>{labels.resume}</a>
            </li>
          </ul>
        </nav>
        <SocialRow labels={labels} />
        <LanguageSwitcher locale={locale} messages={messages.common} />
        <span className={styles.endName}>
          {SITE_NAME}, {new Date().getFullYear()}
        </span>
      </div>
    </footer>
  );
}

export function SocialRow({ labels }) {
  const links = [
    { href: "https://github.com/josemukorivo", label: labels.github },
    {
      href: "https://www.linkedin.com/in/josemukorivo/",
      label: labels.linkedin
    },
    { href: "https://x.com/josemukorivo", label: labels.x }
  ];

  return (
    <ul aria-label={labels.label} className={styles.socialRow}>
      {links.map((link) => (
        <li key={link.href}>
          <a href={link.href} rel="noopener noreferrer" target="_blank">
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function SitePage({ children, isHome, locale, messages }) {
  return (
    <div className={styles.page}>
      <SiteBar
        isHome={isHome}
        locale={locale}
        messages={barMessages(messages)}
      />
      <main>{children}</main>
      <SiteEnd locale={locale} messages={messages} />
    </div>
  );
}

export function PageIntro({ description, title }) {
  return (
    <header className={styles.intro}>
      <LivelyText
        as="h1"
        className={styles.introTitle}
        label={title}
        wave={1300}
      >
        <Letters text={title} />
      </LivelyText>
      {description ? (
        <p className={styles.introText}>{description}</p>
      ) : null}
    </header>
  );
}

export function Section({ children, id, link, title }) {
  return (
    <section className={styles.section} id={id}>
      <div className={styles.sectionHead}>
        <h2>{title}</h2>
        {link ? <Link href={link.href}>{link.label}</Link> : null}
      </div>
      {children}
    </section>
  );
}
