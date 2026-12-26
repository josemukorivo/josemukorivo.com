"use client";

import { useState } from "react";
import { Choice, Press, Switch } from "./controls";
import { Stage } from "./stage";
import styles from "./systems.module.css";

const CALLERS = {
  browser: { name: "Browser", record: "Joseph moved this story" },
  github: { name: "GitHub", record: "GitHub moved this story" },
  worker: { name: "Worker", record: "A sprint rule moved this story" },
  maya: { name: "Maya", record: "Maya moved this story for Joseph" }
};

const CALLER_KEYS = Object.keys(CALLERS);
const CALLER_OPTIONS = CALLER_KEYS.map((key) => [key, CALLERS[key].name]);
const STEPS = [
  "Authenticate",
  "Authorise",
  "Validate",
  "Update",
  "Record activity",
  "Publish effects"
];

/** Whoever asks, the change goes through the same six steps. */
export function WritePath() {
  const [caller, setCaller] = useState("browser");

  return (
    <Stage
      caption="Four ways in, and one set of rules. The activity still says who made the change."
      sheet="blue"
    >
      <div className={styles.write}>
        <Choice
          label="Who is asking"
          onChange={setCaller}
          options={CALLER_OPTIONS}
          value={caller}
        />
        <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 400 100">
          {CALLER_KEYS.map((key, index) => (
            <path
              d={`M${50 + index * 100} 0C${50 + index * 100} 62 12 30 12 100`}
              data-on={key === caller}
              key={key}
            />
          ))}
        </svg>
        <ol key={caller}>
          {STEPS.map((step, index) => (
            <li key={step} style={{ "--at": index }}>
              {step}
              {step === "Record activity" ? (
                <span aria-live="polite">{CALLERS[caller].record}</span>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </Stage>
  );
}

const COLUMNS = ["To do", "Doing", "Done"];

function Board({ children, name, place }) {
  return (
    <div className={styles.board}>
      <strong>{name}</strong>
      <div
        aria-label={`The story is in ${COLUMNS[place]}`}
        className={styles.lanes}
        role="img"
        style={{ "--place": place }}
      >
        {COLUMNS.map((column) => (
          <span key={column}>{column}</span>
        ))}
        <i />
      </div>
      <p>{children}</p>
    </div>
  );
}

/** Two browsers and the database. One of the browsers can lose its signal. */
export function RealtimePath() {
  const [moves, setMoves] = useState(0);
  const [seen, setSeen] = useState(0);
  const [online, setOnline] = useState(true);
  const [reread, setReread] = useState(false);
  const place = moves % COLUMNS.length;
  const missed = moves - seen;

  const move = () => {
    setMoves(moves + 1);
    setReread(false);
    if (online) setSeen(moves + 1);
  };

  const connect = (on) => {
    setOnline(on);
    setReread(on && missed > 0);
    if (on) setSeen(moves);
  };

  return (
    <Stage
      caption="The stream doesn’t replay what was missed. It doesn’t have to, because the answer is still in PostgreSQL."
      sheet="black"
    >
      <div className={styles.realtime}>
        <div className={styles.moves}>
          <Press onClick={move}>Move the story</Press>
          <Switch on={online} onChange={connect}>
            Tariro has signal
          </Switch>
        </div>
        <div aria-live="polite" className={styles.boards}>
          <Board name="Your browser" place={place}>
            Up to date
          </Board>
          <div className={styles.truth}>
            <span>PostgreSQL says</span>
            <b key={moves}>{COLUMNS[place]}</b>
          </div>
          <Board name="Tariro’s browser" place={seen % COLUMNS.length}>
            <span data-behind={missed > 0}>
              {missed > 0
                ? `Missed ${missed === 1 ? "one event" : `${missed} events`}`
                : reread
                  ? "Read it again"
                  : online
                    ? "Up to date"
                    : "Offline, nothing missed yet"}
            </span>
          </Board>
        </div>
      </div>
    </Stage>
  );
}

const project = { name: "FortyOne" };

/** Each pair is compared for real, by the browser showing the drawing. */
const PAIRS = {
  nan: {
    a: Number.NaN,
    b: Number.NaN,
    name: "NaN, NaN",
    show: ["NaN", "NaN"],
    why: "NaN isn’t equal to itself, so === can’t recognise it. Object.is can."
  },
  zero: {
    a: 0,
    b: -0,
    name: "+0, -0",
    show: ["+0", "-0"],
    why: "Zero keeps its sign. === ignores that, and Object.is doesn’t."
  },
  text: {
    a: "42",
    b: 42,
    name: "\"42\", 42",
    show: ["\"42\"", "42"],
    why: "== turns the text into a number first. The other two leave it alone."
  },
  objects: {
    a: {},
    b: {},
    name: "{}, {}",
    show: ["{}", "{}"],
    why: "They look alike, but they are two different objects."
  },
  same: {
    a: project,
    b: project,
    name: "project, project",
    show: ["project", "project"],
    why: "Two names for one object, so all three agree."
  }
};

const PAIR_OPTIONS = Object.entries(PAIRS).map(([key, { name }]) => [key, name]);

const TESTS = [
  // Loose equality is one of the things being shown.
  ["==", (a, b) => a == b],
  ["===", (a, b) => a === b],
  ["Object.is", (a, b) => Object.is(a, b)]
];

/** Two values that close up into one when React would call them the same. */
export function SameValue() {
  const [pair, setPair] = useState("nan");
  const { a, b, show, why } = PAIRS[pair];

  return (
    <Stage
      caption="Your browser is running these comparisons as you choose. The circles meet when Object.is says the values are the same."
      sheet="blue"
    >
      <div className={styles.same}>
        <Choice
          label="Two values to compare"
          onChange={setPair}
          options={PAIR_OPTIONS}
          value={pair}
        />
        <div
          aria-hidden="true"
          className={styles.circles}
          data-long={show[0].length > 4}
          data-same={Object.is(a, b)}
        >
          <span>{show[0]}</span>
          <span>{show[1]}</span>
        </div>
        <dl aria-live="polite">
          {TESTS.map(([name, test]) => (
            <div data-true={test(a, b)} key={name}>
              <dt>{name}</dt>
              <dd>{String(test(a, b))}</dd>
            </div>
          ))}
        </dl>
        <p>{why}</p>
      </div>
    </Stage>
  );
}

const UPDATES = [
  ["mutate", "Change it in place"],
  ["copy", "Copy the changed path"]
];

function Thing({ children, fresh, x, y }) {
  return (
    <g data-fresh={fresh} transform={`translate(${x} ${y})`}>
      <rect height="62" rx="14" width="168" x="-84" y="-31" />
      <text dy="0.34em">{children}</text>
    </g>
  );
}

/** What React is handed after each kind of update. */
export function References() {
  const [update, setUpdate] = useState("mutate");
  const copied = update === "copy";

  return (
    <Stage
      caption="The orange objects are new. Everything else is the same object as before."
      sheet="black"
    >
      <div className={styles.references}>
        <Choice
          label="How the name is changed"
          onChange={setUpdate}
          options={UPDATES}
          value={update}
        />
        {copied ? (
          <svg
            aria-label="previous and next are two objects. They share settings, but each has its own profile."
            key="copy"
            role="img"
            viewBox="0 0 620 292"
          >
            <path d="M124 96v138M124 96C124 170 310 150 310 234M496 96C496 170 310 150 310 234" />
            <path data-fresh d="M496 96v138" />
            <text className={styles.name} x="124" y="24">previous</text>
            <text className={styles.name} x="496" y="24">next</text>
            <Thing x={124} y={74}>{"{ }"}</Thing>
            <Thing fresh x={496} y={74}>{"{ }"}</Thing>
            <Thing x={124} y={256}>Jose</Thing>
            <Thing x={310} y={256}>settings</Thing>
            <Thing fresh x={496} y={256}>Joseph</Thing>
          </svg>
        ) : (
          <svg
            aria-label="previous and next are two names for the same object, with one profile and one settings."
            key="mutate"
            role="img"
            viewBox="0 0 620 292"
          >
            <path d="M310 96C310 170 217 150 217 234M310 96C310 170 403 150 403 234M176 24C210 30 220 50 226 62M444 24C410 30 400 50 394 62" />
            <text className={styles.name} x="118" y="28">previous</text>
            <text className={styles.name} x="484" y="28">next</text>
            <Thing x={310} y={74}>{"{ }"}</Thing>
            <Thing x={217} y={256}>Joseph</Thing>
            <Thing x={403} y={256}>settings</Thing>
          </svg>
        )}
        <p aria-live="polite">
          <code>Object.is(previous, next)</code>
          <strong>{copied ? "false" : "true"}</strong>
          <span>
            {copied
              ? "React can see that something changed."
              : "The name changed, and React can’t tell."}
          </span>
        </p>
      </div>
    </Stage>
  );
}
