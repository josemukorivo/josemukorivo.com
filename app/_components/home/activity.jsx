import { getContributionWeeks } from "../../../lib/contribution-weeks";
import { getGitHubContributions } from "../../../lib/github-contributions";
import { InlineLink } from "../inline-link";
import styles from "./home.module.css";
import { WeeklyBars } from "./weekly-bars";

const GITHUB_PROFILE_URL = "https://github.com/josemukorivo";

function utcDate(date) {
  return new Date(`${date}T00:00:00Z`);
}

function getMonths(weeks, locale) {
  const formatter = new Intl.DateTimeFormat(locale, {
    month: "short",
    timeZone: "UTC"
  });
  const months = [];

  weeks.forEach((week, index) => {
    const isNewMonth =
      index > 0 && week.start.slice(0, 7) !== weeks[index - 1].start.slice(0, 7);

    // The last couple of weeks have no room for a label.
    if (isNewMonth && index < weeks.length - 2) {
      months.push({ label: formatter.format(utcDate(week.start)), week: index + 1 });
    }
  });

  return months;
}

export function ActivityFallback({ messages }) {
  return (
    <p className={styles.activitySummary}>
      <span>{messages.unavailable}</span>
      <InlineLink href={GITHUB_PROFILE_URL}>{messages.profile}</InlineLink>
    </p>
  );
}

export async function Activity({ locale, messages }) {
  let contributions;

  try {
    contributions = await getGitHubContributions();
  } catch {
    return <ActivityFallback messages={messages} />;
  }

  const number = new Intl.NumberFormat(locale);
  const range = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  });
  const summary = messages.summary.replace(
    "{count}",
    number.format(contributions.total)
  );
  const weeks = getContributionWeeks(contributions.days);

  return (
    <>
      <WeeklyBars
        label={summary}
        months={getMonths(weeks, locale)}
        weeks={weeks.map((week) => ({
          start: week.start,
          total: week.total,
          formattedTotal: number.format(week.total),
          range: range.formatRange(utcDate(week.start), utcDate(week.end))
        }))}
      />
      <p className={styles.activitySummary}>
        <span>{summary}</span>
        <InlineLink href={GITHUB_PROFILE_URL}>{messages.profile}</InlineLink>
      </p>
    </>
  );
}
