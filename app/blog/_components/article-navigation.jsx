import Link from "next/link";
import { localizePath } from "../../../lib/i18n-config";
import styles from "../article.module.css";

function ArticleNavigationLink({ article, direction, locale, messages }) {
  const isPrevious = direction === "previous";

  return (
    <Link
      className={styles.moreLink}
      data-direction={direction}
      href={localizePath(`/blog/${article.slug}`, locale)}
      rel={isPrevious ? "prev" : "next"}
    >
      <span className={styles.moreLabel}>
        {isPrevious ? messages.previous : messages.next}
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d={isPrevious ? "M20 12H4m7-7-7 7 7 7" : "M4 12h16m-7-7 7 7-7 7"} />
        </svg>
      </span>
      <span className={styles.moreTitle}>{article.title}</span>
    </Link>
  );
}

export function ArticleNavigation({ articles, currentSlug, locale, messages }) {
  if (articles.length < 2) {
    return null;
  }

  const currentIndex = articles.findIndex(
    (article) => article.slug === currentSlug
  );

  if (currentIndex === -1) {
    return null;
  }

  const previousArticle =
    articles[(currentIndex - 1 + articles.length) % articles.length];
  const nextArticle = articles[(currentIndex + 1) % articles.length];

  return (
    <nav aria-label="More articles" className={styles.more}>
      <ArticleNavigationLink
        article={previousArticle}
        direction="previous"
        locale={locale}
        messages={messages}
      />
      <ArticleNavigationLink
        article={nextArticle}
        direction="next"
        locale={locale}
        messages={messages}
      />
    </nav>
  );
}
