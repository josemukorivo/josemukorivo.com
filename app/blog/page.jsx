import { ArticleArchive } from "../_components/home/article-index";
import { PageIntro, SitePage } from "../_components/home/site-page";
import { JsonLd } from "../_components/json-ld";
import { getArticles } from "../../lib/blog";
import { LOCALE_DETAILS, localizePath } from "../../lib/i18n-config";
import { getMessages, getRequestLocale } from "../../lib/i18n-server";
import { createPageMetadata } from "../../lib/seo";
import {
  BLOG_ID,
  PERSON_ID,
  SITE_NAME,
  SITE_URL,
  WEBSITE_ID,
  absoluteUrl
} from "../../lib/site";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  const messages = getMessages(locale);

  return createPageMetadata({
    title: messages.writing.title,
    socialTitle: `${messages.writing.title} — Joseph Mukorivo`,
    description: messages.writing.description,
    path: localizePath("/blog", locale),
    locale,
    keywords: [
      "AI product engineering",
      "AI agents",
      "conversational AI",
      "software engineering writing",
      "Next.js architecture",
      "Go programming",
      "Joseph Mukorivo"
    ]
  });
}

export default async function BlogPage() {
  const [articles, locale] = await Promise.all([
    getArticles(),
    getRequestLocale()
  ]);
  const messages = getMessages(locale);
  const articleDateFormatter = new Intl.DateTimeFormat(
    LOCALE_DETAILS[locale].htmlLang,
    { day: "numeric", month: "short" }
  );
  const writingItems = articles.map((article) => ({
    id: article.id,
    href: localizePath(`/blog/${article.slug}`, locale),
    title: article.title,
    description: article.description,
    year: new Date(article.publishedAt).getFullYear(),
    date: articleDateFormatter.format(new Date(article.publishedAt)),
    dateTime: article.publishedAt
  }));
  const blogSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": BLOG_ID,
        url: absoluteUrl(localizePath("/blog", locale)),
        name: `${SITE_NAME} — ${messages.writing.title}`,
        description: messages.writing.description,
        inLanguage: locale,
        isPartOf: {
          "@id": WEBSITE_ID
        },
        author: {
          "@id": PERSON_ID
        },
        publisher: {
          "@id": PERSON_ID
        },
        blogPost: articles.map((article) => ({
          "@type": "BlogPosting",
          "@id": `${SITE_URL}/blog/${article.slug}#article`,
          url: `${SITE_URL}/blog/${article.slug}`,
          headline: article.title,
          description: article.description,
          datePublished: article.publishedAt,
          dateModified: article.updatedAt
        }))
      },
      {
        "@type": "ItemList",
        name: `${SITE_NAME} ${messages.writing.title}`,
        numberOfItems: articles.length,
        itemListElement: articles.map((article, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${SITE_URL}/blog/${article.slug}`,
          name: article.title
        }))
      }
    ]
  };

  return (
    <SitePage locale={locale} messages={messages}>
      <JsonLd data={blogSchema} />
      <PageIntro title={messages.writing.title} />
      {articles.length > 0 ? (
        <ArticleArchive articles={writingItems} />
      ) : (
        <p>{messages.writing.empty}</p>
      )}
    </SitePage>
  );
}
