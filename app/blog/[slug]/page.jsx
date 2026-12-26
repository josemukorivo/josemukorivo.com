import { notFound } from "next/navigation";
import { BackLink } from "../../_components/back-link";
import { SiteEnd, barMessages } from "../../_components/home/site-page";
import { SiteBar } from "../../_components/site-bar";
import homeStyles from "../../_components/home/home.module.css";
import { JsonLd } from "../../_components/json-ld";
import { ArticleMap } from "../_components/article-map";
import { ArticleNavigation } from "../_components/article-navigation";
import { CodeCopyEnhancer } from "../_components/code-copy-enhancer";
import { ScrollToTop } from "../_components/scroll-to-top";
import {
  getArticle,
  getArticles
} from "../../../lib/blog";
import { LOCALE_DETAILS, localizePath } from "../../../lib/i18n-config";
import { getMessages, getRequestLocale } from "../../../lib/i18n-server";
import { getArticleHeadings } from "../../../lib/markdown";
import { renderMdx } from "../../../lib/mdx";
import { createPageMetadata } from "../../../lib/seo";
import {
  BLOG_ID,
  PERSON_ID,
  SITE_NAME,
  SITE_URL,
  WEBSITE_ID
} from "../../../lib/site";
import styles from "../article.module.css";

const ARTICLE_BODY_ID = "article-body";

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }) {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  const article = await getArticle(slug);

  if (!article) {
    return {};
  }

  return createPageMetadata({
    title: article.title,
    description: article.description,
    path: localizePath(`/blog/${article.slug}`, locale),
    canonicalPath: `/blog/${article.slug}`,
    languageAlternates: false,
    locale,
    ...(locale === "en"
      ? {}
      : { robots: { follow: true, index: false } }),
    keywords: article.tags,
    type: "article",
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
    tags: article.tags
  });
}

export default async function ArticlePage({ params }) {
  const [{ slug }, articles, locale] = await Promise.all([
    params,
    getArticles(),
    getRequestLocale()
  ]);
  const messages = getMessages(locale);
  const article = articles.find((item) => item.slug === slug);

  if (!article) {
    notFound();
  }

  const [articleContent, articleHeadings] = await Promise.all([
    renderMdx(article.content),
    getArticleHeadings(article.content)
  ]);
  const articlePath = `/blog/${article.slug}`;
  const articleUrl = `${SITE_URL}${articlePath}`;
  const articleDate = new Intl.DateTimeFormat(
    LOCALE_DETAILS[locale].htmlLang,
    { day: "numeric", month: "long", year: "numeric" }
  ).format(new Date(article.publishedAt));
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${articleUrl}#article`,
    url: articleUrl,
    headline: article.title,
    description: article.description,
    image: article.socialImage ?? `${articleUrl}/opengraph-image`,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    inLanguage: "en",
    wordCount: article.wordCount,
    timeRequired: `PT${article.readingTimeMinutes}M`,
    keywords: article.tags.join(", "),
    articleSection: article.tags,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
      isPartOf: {
        "@id": WEBSITE_ID
      }
    },
    isPartOf: {
      "@id": BLOG_ID
    },
    author: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: SITE_NAME,
      url: SITE_URL
    },
    publisher: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: SITE_NAME,
      url: SITE_URL
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", item: SITE_URL, name: SITE_NAME, position: 1 },
      {
        "@type": "ListItem",
        item: `${SITE_URL}/blog`,
        name: "Writing",
        position: 2
      },
      { "@type": "ListItem", name: article.title, position: 3 }
    ]
  };

  return (
    <div className={homeStyles.page}>
      <SiteBar locale={locale} messages={barMessages(messages)} onScene />
      <JsonLd data={articleSchema} />
      <JsonLd data={breadcrumbSchema} />
      <main>
        <article>
          <header className={styles.head} data-ground="blue">
            <BackLink
              href={localizePath("/blog", locale)}
              label={messages.common.backToBlog}
            />
            <h1>{article.title}</h1>
            <div className={styles.standfirst}>
              <p>{article.description}</p>
              <p className={styles.meta}>
                <time dateTime={article.publishedAt}>{articleDate}</time>
                <span>
                  {article.readingTimeMinutes}{" "}
                  {article.readingTimeMinutes === 1
                    ? messages.writing.minuteRead
                    : messages.writing.minutesRead}
                </span>
              </p>
            </div>
          </header>
          <div aria-hidden="true" className={styles.progress} />
          <div className={styles.columns}>
            <ArticleMap headings={articleHeadings} />
            <div className={styles.reading}>
              {locale !== "en" ? (
                <p className={styles.languageNote}>
                  {messages.common.englishArticle}
                </p>
              ) : null}
              <div className={styles.articleBody} id={ARTICLE_BODY_ID}>
                {articleContent}
              </div>
            </div>
          </div>
          <CodeCopyEnhancer containerId={ARTICLE_BODY_ID} />
        </article>
        <ArticleNavigation
          articles={articles}
          currentSlug={article.slug}
          locale={locale}
          messages={messages.writing}
        />
        <ScrollToTop />
      </main>
      <SiteEnd locale={locale} messages={messages} />
    </div>
  );
}
