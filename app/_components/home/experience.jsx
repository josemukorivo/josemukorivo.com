import { EXPERIENCE_PERIODS } from "../../../lib/experience-periods";
import styles from "./home.module.css";

const FIRST_YEAR = 2018;

// One-colour marks, with the width and shape each needs to look the same size.
const LOGOS = {
  "Art Circles": { file: "art-circles.svg", ratio: 121 / 20, width: 150 },
  "AMAKA Studio": { file: "amaka.svg", ratio: 100 / 42, width: 108 },
  Fin: { file: "fin.webp", ratio: 420 / 169, width: 104 },
  Vocinity: { file: "vocinity.webp", ratio: 300 / 310, width: 62 },
  "SIVIO Institute": { file: "sivio.svg", ratio: 93 / 42, width: 126 },
  "Reserve Bank of Zimbabwe": {
    file: "reserve-bank.webp",
    ratio: 300 / 278,
    width: 84
  }
};

function toYears(month, offset = 0) {
  const [year, monthNumber] = month.split("-").map(Number);

  return year + (monthNumber - 1 + offset) / 12;
}

const percent = (value) => `${(value * 100).toFixed(2)}%`;

/**
 * A staircase of roles: each step is as long as the job, sits in its years and
 * carries the company's mark.
 */
export function Experience({ items }) {
  const now = new Date();
  const today = now.getFullYear() + (now.getMonth() + 1) / 12;
  const span = today - FIRST_YEAR;
  const years = Array.from(
    { length: Math.ceil(span) },
    (_, index) => FIRST_YEAR + index
  );

  return (
    <div className={styles.career}>
      <ol>
        {items.map((item) => {
          const period = EXPERIENCE_PERIODS[item.company];
          const start = period ? toYears(period.start) : FIRST_YEAR;
          const end = period?.end ? toYears(period.end, 1) : today;
          const from = (start - FIRST_YEAR) / span;
          const logo = LOGOS[item.company];

          return (
            <li
              className={styles.job}
              data-current={period?.end ? undefined : "true"}
              // The words go on whichever side of the step has the room.
              data-side={from > 0.4 ? "before" : "after"}
              key={item.company}
              style={{
                "--from": percent(from),
                "--length": percent((end - start) / span)
              }}
            >
              <div className={styles.jobText}>
                <h3>{item.company}</h3>
                <p>
                  {item.role}
                  <span className={styles.jobPlace}>
                    {[item.country, item.arrangement].filter(Boolean).join(", ")}
                  </span>
                </p>
                <p className={styles.jobDate}>{item.date}</p>
              </div>
              <div aria-hidden="true" className={styles.step}>
                {logo ? (
                  <span
                    className={styles.logo}
                    style={{
                      "--logo": `url(/assets/logos/${logo.file})`,
                      "--logo-ratio": logo.ratio,
                      "--logo-width": `${logo.width}px`
                    }}
                  />
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
      <div aria-hidden="true" className={styles.years}>
        {years.map((year) => (
          <span key={year} style={{ left: percent((year - FIRST_YEAR) / span) }}>
            {year}
          </span>
        ))}
      </div>
    </div>
  );
}
