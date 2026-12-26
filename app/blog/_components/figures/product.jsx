"use client";

import { useState } from "react";
import { Choice, Slider } from "./controls";
import { Stage } from "./stage";
import styles from "./product.module.css";

const LAYERS = [
  { name: "Routes", files: ["/projects", "/billing"] },
  { name: "Product modules", files: ["projects", "billing", "users"] },
  { name: "UI primitives", files: ["Dialog", "Button"] },
  { name: "Utilities", files: ["formatDate", "apiClient"] }
];

const layerOf = (file) => LAYERS.findIndex(({ files }) => files.includes(file));

function verdict(from, to) {
  const start = layerOf(from);
  const end = layerOf(to);

  if (end > start) return [true, "It points down, so the layer below never finds out."];
  if (end === start && start === 1) {
    return [true, "Fine, through the other module’s public entry point."];
  }
  if (end === start) return [true, "They sit in the same layer."];
  if (start === 2 && end <= 1) {
    return [false, "Product knowledge would leak into the shared layer."];
  }

  return [false, "It points back up, so the two would depend on each other."];
}

/** Choose who imports, then what. The arrow may only go down. */
export function ImportDirection() {
  const [from, setFrom] = useState("Dialog");
  const [to, setTo] = useState("projects");
  const [allowed, reason] = to ? verdict(from, to) : [];

  const choose = (file) => {
    if (to || file === from) {
      setFrom(file);
      setTo(null);
    } else {
      setTo(file);
    }
  };

  return (
    <Stage
      caption="Press the file that does the importing, then the file it wants."
      sheet="sky"
    >
      <div className={styles.imports} data-allowed={allowed}>
        <div className={styles.layers}>
          {LAYERS.map(({ files, name }) => (
            <div key={name}>
              <span>{name}</span>
              <div>
                {files.map((file) => (
                  <button
                    aria-pressed={file === from || file === to}
                    data-role={
                      file === from ? "from" : file === to ? "to" : undefined
                    }
                    key={file}
                    onClick={() => choose(file)}
                    type="button"
                  >
                    {file}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p aria-live="polite">
          {to ? (
            <>
              <strong>
                {from} {allowed ? "can" : "can’t"} import {to}
              </strong>
              <span>{reason}</span>
            </>
          ) : (
            <>
              <strong>{from} imports…</strong>
              <span>Now press the file it wants.</span>
            </>
          )}
        </p>
      </div>
    </Stage>
  );
}

const HOMES = {
  url: {
    name: "The filter",
    owner: "The URL",
    why: "Send somebody the link and they see the same list."
  },
  server: {
    name: "The projects",
    owner: "The API",
    why: "The browser keeps a copy. The database has the truth."
  },
  local: {
    name: "A half-typed name",
    owner: "React state",
    why: "Close the dialog and nobody will miss it."
  }
};

const HOME_OPTIONS = Object.entries(HOMES).map(([key, { name }]) => [key, name]);

/** One screen, and the three different places its state belongs. */
export function StateHomes() {
  const [home, setHome] = useState("url");

  return (
    <Stage
      caption="Three kinds of state on one screen, and each has one owner."
      sheet="black"
    >
      <div className={styles.homes} data-home={home}>
        <Choice
          label="A piece of state"
          onChange={setHome}
          options={HOME_OPTIONS}
          value={home}
        />
        <div aria-hidden="true" className={styles.screen}>
          <p data-part="url">
            /projects<b>?status=active</b>
          </p>
          <ul data-part="server">
            <li>Website refresh</li>
            <li>Mobile app</li>
            <li>Annual report</li>
            <li>Customer survey</li>
          </ul>
          <div data-part="local">
            <span>New project</span>
            <b>Partner por</b>
          </div>
        </div>
        <p aria-live="polite">
          <strong>{HOMES[home].owner}</strong>
          <span>{HOMES[home].why}</span>
        </p>
      </div>
    </Stage>
  );
}

const REQUESTS = [
  { from: "GitHub", text: "Export fails in Safari" },
  { from: "Slack", text: "Can the invite email be shorter?" },
  { from: "A customer", text: "My invoice has the wrong date" }
];

/** Requests wait for a person. Only accepted ones join the plan. */
export function RequestTray() {
  const [answers, setAnswers] = useState({});
  const waiting = REQUESTS.filter(({ from }) => !answers[from]).length;
  const planned = REQUESTS.filter(({ from }) => answers[from] === "yes");
  const answer = (from, value) =>
    setAnswers((now) => ({ ...now, [from]: value }));

  return (
    <Stage
      caption="You decide what joins the plan. Whatever you accept keeps a link to where it came from."
      sheet="sky"
    >
      <div className={styles.tray}>
        <section>
          <p className={styles.count}>
            Waiting <b>{waiting}</b>
          </p>
          <div className={styles.waiting}>
            {REQUESTS.map(({ from, text }) => (
              <div data-answer={answers[from]} key={from}>
                <small>{from}</small>
                <strong>{text}</strong>
                {answers[from] ? (
                  <div>
                    <span>
                      {answers[from] === "yes" ? "Accepted" : "Declined"}
                    </span>
                    <button
                      aria-label={`Undo: ${text}`}
                      onClick={() => answer(from, undefined)}
                      type="button"
                    >
                      Undo
                    </button>
                  </div>
                ) : (
                  <div>
                    <button
                      aria-label={`Accept: ${text}`}
                      onClick={() => answer(from, "yes")}
                      type="button"
                    >
                      Accept
                    </button>
                    <button
                      aria-label={`Decline: ${text}`}
                      onClick={() => answer(from, "no")}
                      type="button"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
        <section>
          <p aria-live="polite" className={styles.count}>
            The plan <b>{planned.length + 2}</b>
          </p>
          <div className={styles.planned}>
            <p>Faster search</p>
            <p>Calendar sync</p>
            {planned.map(({ from, text }) => (
              <p data-new key={from}>
                {text}
                <small>From {from === "A customer" ? "a customer" : from}</small>
              </p>
            ))}
          </div>
        </section>
      </div>
    </Stage>
  );
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const SLOTS_A_DAY = 4;
const HOURS_A_SLOT = 2;

/** One mark for every two hours of the week: "x" is taken, "." is free. */
const WEEK = [
  { name: "Amina", hours: "xxxx xxx. xxxx xx.x xxx." },
  { name: "Sam", hours: "xx.x x..x xxx. .xx. x..x" },
  { name: "Tariro", hours: "xxxx xxxx x... .... x..." }
].map(({ hours, name }) => ({
  free: [...hours.replaceAll(" ", "")].flatMap((mark, slot) =>
    mark === "." ? [slot] : []
  ),
  name
}));

/** Finds the hours first, then the person who would finish soonest. */
export function RoomInTheWeek() {
  const [hours, setHours] = useState(6);
  const slots = hours / HOURS_A_SLOT;
  const able = WEEK.filter(({ free }) => free.length >= slots);
  const [first] = able.toSorted(
    (one, two) => one.free[slots - 1] - two.free[slots - 1]
  );
  const ends = first
    ? DAYS[Math.floor(first.free[slots - 1] / SLOTS_A_DAY)]
    : null;

  return (
    <Stage
      caption="An invented week. Each square is two hours, and the filled ones are already busy."
      sheet="blue"
    >
      <div className={styles.week}>
        <Slider
          label="How big is the story?"
          max={24}
          min={2}
          onChange={setHours}
          step={2}
          text={`${hours} hours`}
          value={hours}
        />
        <div className={styles.calendar}>
          <div aria-hidden="true">
            <span />
            {DAYS.map((day) => (
              <span key={day}>{day.slice(0, 3)}</span>
            ))}
          </div>
          {WEEK.map((person) => {
            const { free, name } = person;
            const taken = person === first ? free.slice(0, slots) : [];

            return (
              <div data-able={able.includes(person)} key={name}>
                <strong>
                  {name}
                  <small>{free.length * HOURS_A_SLOT}h free</small>
                </strong>
                {DAYS.map((day, dayIndex) => (
                  <span aria-hidden="true" key={day}>
                    {Array.from({ length: SLOTS_A_DAY }, (_, index) => {
                      const slot = dayIndex * SLOTS_A_DAY + index;

                      return (
                        <i
                          data-state={
                            taken.includes(slot)
                              ? "story"
                              : free.includes(slot)
                                ? "free"
                                : "busy"
                          }
                          key={slot}
                        />
                      );
                    })}
                  </span>
                ))}
              </div>
            );
          })}
        </div>
        <p aria-live="polite">
          <strong>
            {first ? `${first.name} can finish by ${ends}` : "Nobody has room this week"}
          </strong>
          <span>
            {first
              ? able.length === 1
                ? "Nobody else has enough room."
                : `${able.length} people have room. This is the earliest finish.`
              : "Better to say so than to make up a date."}
          </span>
        </p>
      </div>
    </Stage>
  );
}
