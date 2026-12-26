"use client";

import { useState } from "react";
import { Choice } from "./controls";
import { Stage } from "./stage";
import styles from "./assistant.module.css";

const WAYS = [
  ["type", "Type"],
  ["speak", "Speak"]
];

const PATHS = {
  type: ["Next.js route", "Text model", "Words, streamed back"],
  speak: ["WebRTC", "Realtime model", "A voice, live"]
};

/** Two ways to talk to Maya, and the one set of tools they share. */
export function AssistantArchitecture() {
  const [way, setWay] = useState("type");

  return (
    <Stage
      caption="Text and voice take different roads to different models, and both end at the same tools."
      sheet="blue"
    >
      <div className={styles.roads} data-way={way}>
        <Choice
          label="How you talk to Maya"
          onChange={setWay}
          options={WAYS}
          value={way}
        />
        <div className={styles.map}>
          <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 400 400">
            {["type", "speak"].map((key) => {
              const x = key === "type" ? 100 : 300;
              const road = `M200 0C200 60 ${x} 30 ${x} 90V310C${x} 370 200 340 200 400`;

              return (
                <g data-on={key === way} key={key}>
                  <path d={road} />
                  <path className={styles.traffic} d={road} pathLength="100" />
                </g>
              );
            })}
          </svg>
          {["type", "speak"].map((key) => (
            <ol data-on={key === way} key={key}>
              {PATHS[key].map((stop) => (
                <li key={stop}>{stop}</li>
              ))}
            </ol>
          ))}
        </div>
        <div className={styles.tools}>
          <strong>The same tools</strong>
          <span>Projects, articles, profile, contact draft</span>
        </div>
      </div>
    </Stage>
  );
}

const MOMENTS = [
  ["talking", "While you talk"],
  ["stopped", "When you stop"]
];

/** The height of each bar in every chunk of an invented recording. */
const CHUNKS = [
  [22, 46, 70, 38],
  [58, 92, 64, 80],
  [34, 18, 40, 66],
  [88, 54, 96, 72],
  [44, 62, 30, 52],
  [76, 48, 26, 14]
];

/** Six small pieces of sound, then one file, then words. */
export function AudioChunkTimeline() {
  const [moment, setMoment] = useState("talking");
  const stopped = moment === "stopped";

  return (
    <Stage
      caption="A drawing, not a recorder. It never touches your microphone."
      sheet="black"
    >
      <div className={styles.recording} data-stopped={stopped}>
        <Choice
          label="The recording"
          onChange={setMoment}
          options={MOMENTS}
          value={moment}
        />
        <div aria-hidden="true" className={styles.sound}>
          {CHUNKS.map((chunk, index) => (
            <span key={index} style={{ "--at": index }}>
              {chunk.map((height, bar) => (
                <i
                  key={bar}
                  style={{ "--bar": index * 4 + bar, height: `${height}%` }}
                />
              ))}
            </span>
          ))}
        </div>
        <p aria-live="polite">
          <strong>{stopped ? "One Blob" : "Six chunks"}</strong>
          <span>
            {stopped
              ? "It’s transcribed, and the text joins the typed conversation."
              : "Each dataavailable event adds one more to the list."}
          </span>
        </p>
      </div>
    </Stage>
  );
}

const LONGEST = 120;

/** Follows one tool call through the check that can refuse it. */
export function ToolCallTrace({ query, question, tool }) {
  const [sent, setSent] = useState("good");
  const calls = {
    good: { argument: query, verdict: "Allowed", refused: false },
    empty: { argument: "", verdict: "Refused: it’s empty", refused: true },
    long: {
      argument: "tell me everything about…",
      verdict: `Refused: 300 characters, and the limit is ${LONGEST}`,
      refused: true
    }
  };
  const { argument, refused, verdict } = calls[sent];

  return (
    <Stage
      caption="The model can ask for anything. The server decides what it gets."
      sheet="sky"
    >
      <div className={styles.trace} data-refused={refused}>
        <Choice
          label="What the model sends"
          onChange={setSent}
          options={[
            ["good", "A good query"],
            ["empty", "An empty one"],
            ["long", "A very long one"]
          ]}
          value={sent}
        />
        <ol aria-live="polite" key={sent}>
          <li>
            <span>The visitor asks</span>
            <strong>{question}</strong>
          </li>
          <li>
            <span>The model calls</span>
            <code>
              {tool}({"{"} query: {JSON.stringify(argument)} {"}"})
            </code>
          </li>
          <li>
            <span>The server checks</span>
            <strong>{verdict}</strong>
          </li>
          <li>
            <span>{refused ? "Nothing runs" : "The site answers"}</span>
            <strong>{refused ? "No data leaves" : "FortyOne, Complexus"}</strong>
          </li>
        </ol>
      </div>
    </Stage>
  );
}
