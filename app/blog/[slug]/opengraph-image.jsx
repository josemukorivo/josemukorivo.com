import {
  createSocialImage,
  socialImageContentType,
  socialImageSize
} from "../../_components/social-card";
import { formatArticleDate, getArticle, getArticles } from "../../../lib/blog";

export const alt = "An article by Joseph Mukorivo";
export const size = socialImageSize;
export const contentType = socialImageContentType;

// Drawn once at build time, like the articles they belong to.
export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export default async function OpenGraphImage({ params }) {
  const { slug } = await params;
  const article = await getArticle(slug);

  return createSocialImage(
    article
      ? { detail: formatArticleDate(article.publishedAt), title: article.title }
      : { title: "Writing" }
  );
}
