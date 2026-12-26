"use client";

import { useState } from "react";

import styles from "./home.module.css";

/** A bar per week. The number belongs to the week in colour. */
export function WeeklyBars({ label, months, weeks }) {
  const busiest = weeks.reduce(
    (best, week, index) => (week.total > weeks[best].total ? index : best),
    0
  );
  const [active, setActive] = useState(null);
  const shown = active ?? busiest;
  const max = Math.max(weeks[busiest].total, 1);
  const columns = { gridTemplateColumns: `repeat(${weeks.length}, 1fr)` };

  function readWeek(event) {
    const box = event.currentTarget.getBoundingClientRect();
    const position = (event.clientX - box.left) / box.width;

    setActive(
      Math.min(Math.max(Math.floor(position * weeks.length), 0), weeks.length - 1)
    );
  }

  return (
    <div className={styles.activity}>
      <p aria-hidden="true" className={styles.activityReadout}>
        <strong>{weeks[shown].formattedTotal}</strong>
        <span>{weeks[shown].range}</span>
      </p>
      <div
        aria-label={label}
        className={styles.bars}
        onPointerDown={readWeek}
        onPointerLeave={() => setActive(null)}
        onPointerMove={readWeek}
        role="img"
        style={columns}
      >
        {weeks.map((week, index) => (
          <span
            data-shown={index === shown ? "true" : undefined}
            key={week.start}
            style={{
              "--share": `${((week.total / max) * 100).toFixed(1)}%`,
              "--at": (index / weeks.length).toFixed(3)
            }}
          />
        ))}
      </div>
      <div aria-hidden="true" className={styles.months} style={columns}>
        {months.map((month) => (
          <span key={month.week} style={{ gridColumnStart: month.week }}>
            {month.label}
          </span>
        ))}
      </div>
    </div>
  );
}
