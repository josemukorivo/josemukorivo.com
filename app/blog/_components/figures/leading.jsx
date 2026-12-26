"use client";

import { useState } from "react";
import { Choice, Slider, Switch } from "./controls";
import { Stage } from "./stage";
import styles from "./leading.module.css";

const MOMENTS = {
  offline: {
    name: "The connection drops",
    title: "You’re offline",
    body: "Everything you wrote is saved on this laptop. We’ll send it when you’re back.",
    next: "Keep writing"
  },
  session: {
    name: "The session ends",
    title: "You’ve been signed out",
    body: "Your draft is safe. Sign in again and carry on from the same line.",
    next: "Sign in"
  },
  together: {
    name: "Two people edit",
    title: "Tariro changed this paragraph too",
    body: "Both versions are kept. Read them side by side and choose one.",
    next: "Compare them"
  }
};

const MOMENT_OPTIONS = Object.entries(MOMENTS).map(([key, { name }]) => [
  key,
  name
]);

/** The same bad moment, with and without somebody having thought about it. */
export function AwkwardStates() {
  const [moment, setMoment] = useState("offline");
  const [considered, setConsidered] = useState(false);
  const message = considered
    ? MOMENTS[moment]
    : { title: "Something went wrong", next: "OK" };

  return (
    <Stage
      caption="In the first version, nobody can tell whether the writing is still there."
      sheet="sky"
    >
      <div className={styles.awkward} data-considered={considered}>
        <Choice
          label="What happens"
          onChange={setMoment}
          options={MOMENT_OPTIONS}
          value={moment}
        />
        <div className={styles.page}>
          <strong>Notes for the board</strong>
          <div aria-hidden="true" className={styles.writing}>
            {[96, 88, 93, 41, 90, 97, 84, 92, 58].map((width, index) => (
              <i key={index} style={{ "--at": index, width: `${width}%` }} />
            ))}
          </div>
          <div
            aria-live="polite"
            className={styles.message}
            key={`${moment}-${considered}`}
          >
            <b>{message.title}</b>
            {message.body ? <span>{message.body}</span> : null}
            <em>{message.next}</em>
          </div>
        </div>
        <Switch on={considered} onChange={setConsidered}>
          Think it through first
        </Switch>
      </div>
    </Stage>
  );
}

const DAYS = 15;

/** Where each day's work lands on a pile that leans a little more every day. */
const PILE = Array.from({ length: DAYS }).reduce((blocks) => {
  const index = blocks.length;
  const last = blocks.at(-1) ?? { x: 0, y: 0 };
  const lean = index * 1.75;
  const turn = (lean * Math.PI) / 180;

  blocks.push({
    lean,
    x: Math.round((last.x + (index ? Math.sin(turn) * 20 : 0)) * 10) / 10,
    y: Math.round((last.y - (index ? Math.cos(turn) * 20 : 0)) * 10) / 10
  });

  return blocks;
}, []);

/** The longer the review waits, the more is standing on the wrong guess. */
export function LateReview() {
  const [day, setDay] = useState(9);

  return (
    <Stage
      caption="The orange block is a wrong guess made on the first day. Everything above it was built on that guess."
      sheet="blue"
    >
      <div className={styles.late}>
        <Slider
          label="Somebody reviews the work after"
          max={DAYS}
          min={1}
          onChange={setDay}
          text={day === 1 ? "1 day" : `${day} days`}
          value={day}
        />
        <div className={styles.pile}>
          <p>
            <strong>{day === 1 ? "1 day" : `${day} days`}</strong>
            <span>
              {day <= 2
                ? "to do again. That’s a conversation."
                : day <= 9
                  ? "to do again. That one hurts."
                  : "to do again. Now it’s a threat to the deadline."}
            </span>
          </p>
          <svg aria-hidden="true" viewBox="0 0 300 330">
            <path className={styles.floor} d="M0 322h300" />
            {PILE.map(({ lean, x, y }, index) => (
              <g
                className={styles.block}
                data-up={index < day}
                key={index}
                transform={`translate(${104 + x} ${311 + y}) rotate(${lean})`}
              >
                <rect
                  data-first={index === 0}
                  height="17"
                  rx="4"
                  width="150"
                  x="-75"
                  y="-8.5"
                />
              </g>
            ))}
          </svg>
        </div>
      </div>
    </Stage>
  );
}

const REASONS = {
  forms: {
    name: "Save half-finished forms",
    chain: [
      "More people finish signing up",
      "They leave when we ask for documents",
      "Let them stop, and come back later",
      "Save half-finished forms"
    ]
  },
  queue: {
    name: "Replace the payment queue",
    chain: [
      "Payments people can trust at month end",
      "The queue loses messages when it’s busy",
      "Retry safely, and never charge twice",
      "Replace the payment queue"
    ]
  },
  settings: {
    name: "Rebuild the settings page",
    chain: [
      null,
      null,
      "Make it look newer",
      "Rebuild the settings page"
    ]
  }
};

const RUNGS = ["Outcome", "Problem", "Change", "Work"];
const REASON_OPTIONS = Object.entries(REASONS).map(([key, { name }]) => [
  key,
  name
]);

/** From a piece of work back up to the reason for it, when there is one. */
export function WhyChain() {
  const [work, setWork] = useState("forms");
  const { chain } = REASONS[work];

  return (
    <Stage
      caption="Invented examples. The last one may still be worth doing, but somebody has to be able to say why."
      sheet="black"
    >
      <div className={styles.why}>
        <Choice
          label="What the team is working on"
          onChange={setWork}
          options={REASON_OPTIONS}
          value={work}
        />
        <dl aria-live="polite" key={work}>
          {RUNGS.map((rung, index) => (
            <div
              data-missing={chain[index] === null}
              key={rung}
              style={{ "--at": RUNGS.length - 1 - index }}
            >
              <dt>{rung}</dt>
              <dd>{chain[index] ?? "Nobody could say"}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Stage>
  );
}
