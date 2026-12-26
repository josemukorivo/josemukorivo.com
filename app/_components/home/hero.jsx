import { Fragment } from "react";
import { preload } from "react-dom";

import { SITE_NAME } from "../../../lib/site";
import { AssistantIntroLink } from "../assistant-intro-link";
import { InlineLink } from "../inline-link";
import { Engraving } from "./engraving";
import { PLATE, RELIEF } from "./engraving-images";
import styles from "./home.module.css";
import { Letters } from "./letters";
import { LivelyText } from "./lively-text";
import { SocialRow } from "./site-page";

function capitalize(text, locale) {
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
}

export function Hero({ home, locale }) {
  const { correction, draft } = home.careEdit;
  const rest = capitalize(home.careAfter.replace(/^,\s*/, ""), locale);
  const words = rest.split(" ");
  const longest = Math.max(home.carePrefix.length, correction.length);

  preload(PLATE, { as: "image", fetchPriority: "high" });
  preload(RELIEF, { as: "image" });

  return (
    <>
      <section className={styles.hero} data-ground="blue" id="top">
        <LivelyText
          as="h2"
          className={styles.statement}
          label={`${home.carePrefix} ${correction}`}
          style={{ "--letters": longest }}
          wave={2500}
        >
          <span className={styles.line}>
            <Letters text={home.carePrefix} />
          </span>{" "}
          <span className={styles.swap}>
            <span aria-hidden="true" className={styles.swapDraft}>
              {Array.from(draft).map((letter, index) => (
                // Written by the stylesheet, so crawlers do not read the draft.
                <span data-draft={letter} key={index} style={{ "--i": index }} />
              ))}
            </span>
            <span className={styles.swapFinal}>
              <Letters text={correction} />
            </span>
          </span>
        </LivelyText>
        <Engraving label={SITE_NAME} />
        <div className={styles.heroCopy}>
          <p>
            {home.introLead} {home.introProgress}
          </p>
          <p>
            <AssistantIntroLink locale={locale}>
              {home.askMaya}
            </AssistantIntroLink>{" "}
            {home.askMayaAfter}
          </p>
        </div>
      </section>
      <section className={styles.now}>
        <p className={styles.nowLead}>
          {words.map((word, index) => (
            <Fragment key={index}>
              <span style={{ "--at": (index / words.length).toFixed(2) }}>
                {word}
              </span>{" "}
            </Fragment>
          ))}
        </p>
        <div className={styles.nowText}>
          <p>
            {home.currentWorkPrefix} Art Circles
            {home.currentWorkCompanySuffix ?? ","} {home.currentWorkFounder}{" "}
            <InlineLink href="https://complexus.tech">Complexus</InlineLink>{" "}
            {home.currentWorkJoin}{" "}
            <InlineLink href="https://www.fortyone.app">FortyOne</InlineLink>
            {home.currentWorkEnd ?? "."} {home.currentWorkAfter}
          </p>
          <SocialRow labels={home.socialLinks} />
        </div>
      </section>
    </>
  );
}
