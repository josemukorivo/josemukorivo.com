/*
 * How Go reads a setting, near enough for a drawing: integers as
 * strconv.ParseInt with base 0, durations as time.ParseDuration, and booleans
 * as strconv.ParseBool.
 */

const DECIMAL = /^[+-]?(0|[1-9](_?\d)*)$/;
const PREFIXED = /^[+-]?0(x(_?[\da-f])+|b(_?[01])+|o(_?[0-7])+|(_?[0-7])+)$/i;
const MOST = 2n ** 63n;
const OUT_OF_RANGE = Symbol("out of range");

function parseInteger(raw) {
  if (!DECIMAL.test(raw) && !PREFIXED.test(raw)) return null;

  const negative = raw.startsWith("-");
  let digits = raw.replace(/^[+-]/, "").replaceAll("_", "").toLowerCase();

  // Go still reads a bare leading zero as octal; JavaScript wants it spelt out.
  if (/^0[0-7]+$/.test(digits)) digits = `0o${digits.slice(1)}`;

  const size = BigInt(digits);

  if (negative ? size > MOST : size >= MOST) return OUT_OF_RANGE;

  return String(negative ? -size : size);
}

const UNITS = { ns: 1, us: 1e3, "µs": 1e3, "μs": 1e3, ms: 1e6, s: 1e9, m: 6e10, h: 3.6e12 };
const DURATION = /^[+-]?((\d+\.?\d*|\.\d+)(ns|us|µs|μs|ms|s|m|h))+$/;
const DURATION_PART = /(\d+\.?\d*|\.\d+)(ns|us|µs|μs|ms|s|m|h)/g;

const tidy = (number) => String(Number(number.toFixed(9)));

/** The way Go prints a duration: 90s comes back as 1m30s. */
function printDuration(nanoseconds) {
  const size = Math.abs(nanoseconds);
  const sign = nanoseconds < 0 ? "-" : "";

  if (size === 0) return "0s";
  if (size < 1e3) return `${sign}${size}ns`;
  if (size < 1e6) return `${sign}${tidy(size / 1e3)}µs`;
  if (size < 1e9) return `${sign}${tidy(size / 1e6)}ms`;

  const hours = Math.floor(size / 3.6e12);
  const minutes = Math.floor((size % 3.6e12) / 6e10);
  const seconds = `${tidy((size % 6e10) / 1e9)}s`;

  if (hours) return `${sign}${hours}h${minutes}m${seconds}`;
  if (minutes) return `${sign}${minutes}m${seconds}`;

  return `${sign}${seconds}`;
}

function parseDuration(raw) {
  if (/^[+-]?0$/.test(raw)) return "0s";
  if (!DURATION.test(raw)) return null;

  let total = 0;

  for (const [, amount, unit] of raw.matchAll(DURATION_PART)) {
    total += Number(amount) * UNITS[unit];
  }

  if (total >= 2 ** 63) return null;

  return printDuration(raw.startsWith("-") ? -Math.trunc(total) : Math.trunc(total));
}

function parseBoolean(raw) {
  if (["1", "t", "T", "TRUE", "true", "True"].includes(raw)) return "true";
  if (["0", "f", "F", "FALSE", "false", "False"].includes(raw)) return "false";

  return null;
}

function read(raw, parse, standard, wanted) {
  if (raw === "") return { standard: true, value: standard };

  const value = parse(raw);

  if (value === OUT_OF_RANGE) return { error: "out of range" };

  return value === null ? { error: `not ${wanted}` } : { value };
}

export function parseSettings(env) {
  return {
    APP_HOST:
      env.APP_HOST === ""
        ? { error: "required" }
        : { value: JSON.stringify(env.APP_HOST) },
    APP_PORT: read(env.APP_PORT, parseInteger, "8080", "an int"),
    APP_TIMEOUT: read(env.APP_TIMEOUT, parseDuration, "5s", "a duration"),
    APP_DEBUG: read(env.APP_DEBUG, parseBoolean, "false", "a bool")
  };
}
