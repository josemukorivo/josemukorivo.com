import assert from "node:assert/strict";
import test from "node:test";
import { appendVary, preferredRepresentation } from "../lib/accept.js";
import { createLlmsTxt } from "../lib/llms-txt.js";

test("defaults browser and wildcard requests to HTML", () => {
  assert.equal(preferredRepresentation(null), "text/html");
  assert.equal(preferredRepresentation("*/*"), "text/html");
  assert.equal(
    preferredRepresentation("text/html,application/xhtml+xml"),
    "text/html"
  );
});

test("selects Markdown using quality, client order, and specificity", () => {
  assert.equal(
    preferredRepresentation("text/markdown, text/html;q=0.8"),
    "text/markdown"
  );
  assert.equal(
    preferredRepresentation("text/markdown;q=0.2, text/html;q=0.9"),
    "text/html"
  );
  assert.equal(
    preferredRepresentation("text/html;q=0, */*;q=1"),
    "text/markdown"
  );
  assert.equal(
    preferredRepresentation("text/markdown;q=0, text/html"),
    "text/html"
  );
});

test("returns no representation when every supported type is rejected", () => {
  assert.equal(preferredRepresentation("application/pdf"), null);
  assert.equal(
    preferredRepresentation("text/html;q=0, text/markdown;q=0"),
    null
  );
});

test("adds cache variation fields without removing existing fields", () => {
  const headers = new Headers({ Vary: "RSC, Accept-Encoding" });

  appendVary(headers);

  assert.equal(headers.get("Vary"), "RSC, Accept-Encoding, Accept");
});

test("llms.txt follows the required orientation format", () => {
  const llmsTxt = createLlmsTxt([
    { description: "About a thing.", slug: "a-thing", title: "A Thing" }
  ]);

  assert.match(llmsTxt, /^# Joseph Mukorivo\n\n>/);
  assert.match(llmsTxt, /## When to use this site/);
  assert.match(llmsTxt, /## How agents should call this site/);
  assert.match(llmsTxt, /Accept: text\/markdown/);
  assert.match(llmsTxt, /https:\/\/www\.josemukorivo\.com\/sitemap\.xml/);
  assert.match(llmsTxt, /https:\/\/www\.josemukorivo\.com\/llms-full\.txt/);
  assert.match(
    llmsTxt,
    /- \[A Thing\]\(https:\/\/www\.josemukorivo\.com\/blog\/a-thing\): About a thing\./
  );
});
