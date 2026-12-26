import styles from "./stage.module.css";

/**
 * The sheet a drawing sits on. `data-drawing` keeps the article's own text
 * styles out of it.
 */
export function Stage({ caption, children, sheet }) {
  return (
    <figure className={styles.stage} data-drawing>
      <div className={styles.sheet} data-sheet={sheet}>
        {children}
      </div>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  );
}
