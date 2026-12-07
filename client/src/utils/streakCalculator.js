export const calculateClientStreaks = (dates = []) => {
  if (!dates || !dates.length) return { currentStreak: 0, longestStreak: 0 };
  const sortedDates = Array.from(new Set(dates.map((d) => d.split('T')[0]))).sort();

  let maxStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const prev = new Date(sortedDates[i - 1]);
    const curr = new Date(sortedDates[i]);
    const diff = Math.round((curr - prev) / (1000 * 60 * 60 * 24));

    if (diff === 1) {
      currentStreak++;
      if (currentStreak > maxStreak) maxStreak = currentStreak;
    } else if (diff > 1) {
      currentStreak = 1;
    }
  }

  return { currentStreak, longestStreak: maxStreak };
};
