/** Groups the daily GitHub calendar into weekly totals. */
export function getContributionWeeks(days) {
  const weeks = [];

  for (let index = 0; index < days.length; index += 7) {
    const week = days.slice(index, index + 7);

    weeks.push({
      start: week[0].date,
      end: week.at(-1).date,
      total: week.reduce((sum, day) => sum + day.count, 0)
    });
  }

  return weeks;
}
