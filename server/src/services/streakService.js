export const calculateStreaks = (submissionDates = []) => {
  if (!submissionDates.length) return { currentStreak: 0, longestStreak: 0 };

  const dates = Array.from(
    new Set(
      submissionDates.map((d) => {
        const dateObj = new Date(d);
        return `${dateObj.getUTCFullYear()}-${String(dateObj.getUTCMonth() + 1).padStart(2, '0')}-${String(dateObj.getUTCDate()).padStart(2, '0')}`;
      })
    )
  ).sort();

  if (!dates.length) return { currentStreak: 0, longestStreak: 0 };

  let maxStreak = 1;
  let currStreak = 1;

  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1]);
    const curr = new Date(dates[i]);
    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      currStreak++;
      if (currStreak > maxStreak) maxStreak = currStreak;
    } else if (diffDays > 1) {
      currStreak = 1;
    }
  }

  // Check if current streak extends to today or yesterday
  const todayStr = new Date().toISOString().split('T')[0];
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const lastDate = dates[dates.length - 1];

  let activeStreak = 0;
  if (lastDate === todayStr || lastDate === yesterdayStr) {
    activeStreak = currStreak;
  }

  return {
    currentStreak: activeStreak,
    longestStreak: maxStreak,
  };
};
