import { Fragment } from "react";

import styles from "./lively-text.module.css";

/**
 * One line of text as separate letters, for LivelyText. Assistive tools skip
 * them, so the element around them needs an aria-label with the same text. The
 * text is in the page only once, because crawlers read hidden copies too.
 * Words stay whole, so long titles still wrap between them.
 */
export function Letters({ from = 0, text }) {
  let index = from;

  return (
    <span aria-hidden="true">
      {text.split(" ").map((word, place) => (
        <Fragment key={place}>
          {place > 0 ? " " : null}
          <span className={styles.word}>
            {Array.from(word).map((letter, position) => (
              <span
                className={styles.letter}
                data-letter=""
                key={position}
                style={{ "--i": index++ }}
              >
                {letter}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  );
}
