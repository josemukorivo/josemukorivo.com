"use client";

import { useState } from "react";
import { Choice, Press, Switch } from "./controls";
import { parseSettings } from "./settings";
import { Stage } from "./stage";
import styles from "./code.module.css";

const FIELDS = [
  ["name", "str"],
  ["age", "int"],
  ["email", "str"],
  ["team", "str"]
];

const written = (fields) => [
  ["@dataclass"],
  ["class Programmer:"],
  ...fields.map(([name, type]) => [`    ${name}: ${type}`, name])
];

/** What the decorator saves you from typing, shortened a little. */
function generated(fields) {
  const last = fields.length - 1;

  return [
    ["def __init__("],
    ["    self,"],
    ...fields.map(([name, type]) => [`    ${name}: ${type},`, name]),
    ["):"],
    ...fields.map(([name]) => [`    self.${name} = ${name}`, name]),
    [""],
    ["def __repr__(self):"],
    ["    return ("],
    ...fields.map(([name], index) => [
      `        f"${index === 0 ? "Programmer(" : ""}${name}={self.${name}!r}${index === last ? ")" : ", "}"`,
      name
    ]),
    ["    )"],
    [""],
    ["def __eq__(self, other):"],
    ["    return ("],
    ...fields.map(([name], index) => [
      `        ${index === 0 ? "" : "and "}self.${name} == other.${name}`,
      name
    ]),
    ["    )"]
  ];
}

const countLines = (lines) => lines.filter(([text]) => text !== "").length;

function Lines({ fresh, lines }) {
  return (
    <pre>
      {lines.map(([text, field], index) => (
        <span
          data-field={field ? true : undefined}
          data-fresh={field !== undefined && field === fresh}
          key={`${index}-${text}`}
        >
          {text || " "}
        </span>
      ))}
    </pre>
  );
}

/** Add a field once, and see how many other places would have needed it. */
export function GeneratedMethods() {
  const [chosen, setChosen] = useState(["name", "age"]);
  const [fresh, setFresh] = useState(null);
  const fields = FIELDS.filter(([name]) => chosen.includes(name));
  const yours = written(fields);
  const python = generated(fields);

  const toggle = (name) => {
    const on = chosen.includes(name);

    if (on && chosen.length === 1) return;

    setChosen(on ? chosen.filter((item) => item !== name) : [...chosen, name]);
    setFresh(on ? null : name);
  };

  return (
    <Stage
      caption="The generated code is shortened. Python’s own version also checks that both objects are the same class before comparing them."
      sheet="black"
    >
      <div className={styles.methods}>
        <div aria-label="Fields" className={styles.fields} role="group">
          {FIELDS.map(([name]) => (
            <button
              aria-pressed={chosen.includes(name)}
              key={name}
              onClick={() => toggle(name)}
              type="button"
            >
              {name}
            </button>
          ))}
        </div>
        <div className={styles.both}>
          <section>
            <p aria-live="polite">You write {countLines(yours)} lines</p>
            <Lines fresh={fresh} lines={yours} />
          </section>
          <section>
            <p>Python writes {countLines(python)}</p>
            <Lines fresh={fresh} lines={python} />
          </section>
        </div>
      </div>
    </Stage>
  );
}

const PEOPLE = ["Amina", "Tariro", "Sam"];
const LIST_OPTIONS = [
  ["one", "One list on the class"],
  ["own", "default_factory=list"]
];

/** Two teams, and either one list between them or a list each. */
export function SharedList() {
  const [kind, setKind] = useState("one");
  const [members, setMembers] = useState(1);
  const design = PEOPLE.slice(0, members);
  const backend = kind === "one" ? design : [];

  return (
    <Stage
      caption="A data class refuses a plain [] as a default for exactly this reason. It raises a ValueError and asks for default_factory."
      sheet="sky"
    >
      <div className={styles.shared} data-kind={kind}>
        <Choice
          label="Where the default comes from"
          onChange={setKind}
          options={LIST_OPTIONS}
          value={kind}
        />
        <div className={styles.teams}>
          <strong>Design</strong>
          <strong>Backend</strong>
          <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 400 100">
            <path className={styles.joined} d="M100 0C100 60 200 40 200 100M300 0C300 60 200 40 200 100" />
            <path className={styles.apart} d="M100 0V100M300 0V100" />
          </svg>
          {(kind === "one" ? [design] : [design, backend]).map((list, index) => (
            <div className={styles.list} key={`${kind}-${index}`}>
              {list.length === 0 ? <i>Empty</i> : null}
              {list.map((person) => (
                <span key={person}>{person}</span>
              ))}
            </div>
          ))}
        </div>
        <div className={styles.add}>
          <Press
            onClick={() => setMembers((now) => (now % PEOPLE.length) + 1)}
          >
            {members === PEOPLE.length
              ? "Start again"
              : `Add ${PEOPLE[members]} to Design`}
          </Press>
          <p aria-live="polite">
            Design has {design.length}. Backend has {backend.length}
            {kind === "one" ? ", and never asked for anyone." : "."}
          </p>
        </div>
      </div>
    </Stage>
  );
}

const SETTINGS = [
  ["APP_HOST", "Host", "string"],
  ["APP_PORT", "Port", "int"],
  ["APP_TIMEOUT", "Timeout", "time.Duration"],
  ["APP_DEBUG", "Debug", "bool"]
];

const FIRST_SETTINGS = {
  APP_HOST: "localhost",
  APP_PORT: "eight",
  APP_TIMEOUT: "90s",
  APP_DEBUG: ""
};

/** Type settings on one side, get Go values or an error on the other. */
export function EnvToStruct() {
  const [env, setEnv] = useState(FIRST_SETTINGS);
  const parsed = parseSettings(env);
  const failed = SETTINGS.find(([key]) => parsed[key].error);

  return (
    <Stage
      caption="Try 9000, 0x1F90 or 1500ms. Clear a line to take that variable out of the environment."
      sheet="blue"
    >
      <div className={styles.env}>
        <div className={styles.settings}>
          {SETTINGS.map(([key, field, type]) => {
            const { error, value, standard } = parsed[key];

            return (
              <div data-failed={Boolean(error)} key={key}>
                <label>
                  <span>{key}=</span>
                  <input
                    autoCapitalize="off"
                    autoComplete="off"
                    autoCorrect="off"
                    maxLength={24}
                    onChange={(event) =>
                      setEnv((now) => ({ ...now, [key]: event.target.value }))
                    }
                    spellCheck={false}
                    type="text"
                    value={env[key]}
                  />
                </label>
                <svg aria-hidden="true" viewBox="0 0 40 12">
                  <path d="M0 6h38M32 1l6 5-6 5" />
                </svg>
                <p>
                  <small>
                    {field} {type}
                  </small>
                  <b>{error ?? value}</b>
                  {standard ? <small>the default</small> : null}
                </p>
              </div>
            );
          })}
        </div>
        <p aria-live="polite" className={styles.outcome} data-failed={Boolean(failed)}>
          {failed
            ? `Parse returns an error about ${failed[1]}, and the program never starts.`
            : "Parse returns nil. From here on, cfg is an ordinary typed struct."}
        </p>
      </div>
    </Stage>
  );
}
