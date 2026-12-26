import Link from "next/link";

import styles from "./_components/home/home.module.css";
import { PageIntro, SitePage } from "./_components/home/site-page";
import { localizePath } from "../lib/i18n-config";
import { getMessages, getRequestLocale } from "../lib/i18n-server";

export default async function NotFound() {
  const locale = await getRequestLocale();
  const messages = getMessages(locale);
  const { navigation } = messages;

  return (
    <SitePage locale={locale} messages={messages}>
      <PageIntro
        description="The page you’re looking for does not exist or may have moved."
        title="Page not found"
      />
      <ul className={styles.socialRow}>
        <li>
          <Link href={localizePath("/", locale)}>{navigation.home}</Link>
        </li>
        <li>
          <Link href={localizePath("/projects", locale)}>
            {navigation.projects}
          </Link>
        </li>
        <li>
          <Link href={localizePath("/blog", locale)}>{navigation.writing}</Link>
        </li>
        <li>
          <a href="/sitemap.xml">Sitemap</a>
        </li>
        <li>
          <a href="/llms.txt">llms.txt</a>
        </li>
      </ul>
    </SitePage>
  );
}
