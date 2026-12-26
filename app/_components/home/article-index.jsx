import Link from "next/link";

import styles from "./home.module.css";

export function ArticleIndex({ articles, headingLevel: Heading = "h3" }) {
  return (
    <ul className={styles.articles}>
      {articles.map((article) => (
        <li key={article.id}>
          <Link className={styles.article} href={article.href}>
            <Heading>{article.title}</Heading>
            <time dateTime={article.dateTime}>{article.date}</time>
            {article.description ? <p>{article.description}</p> : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The whole archive, each year's articles beside the year. */
export function ArticleArchive({ articles }) {
  const years = Map.groupBy(articles, (article) => article.year);

  return [...years].map(([year, written]) => (
    <section className={styles.year} key={year}>
      <h2>{year}</h2>
      <ArticleIndex articles={written} />
    </section>
  ));
}
