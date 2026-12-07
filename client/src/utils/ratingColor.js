export const getRatingColor = (rating = 0) => {
  if (rating < 1200) return { label: 'Newbie', color: '#808080', bg: 'bg-slate-500/10', text: 'text-slate-600 dark:text-gray-400', border: 'border-slate-500/30' };
  if (rating < 1400) return { label: 'Pupil', color: '#008000', bg: 'bg-emerald-500/10', text: 'text-emerald-700 dark:text-emerald-400', border: 'border-emerald-500/30' };
  if (rating < 1600) return { label: 'Specialist', color: '#03a89e', bg: 'bg-cyan-500/10', text: 'text-cyan-700 dark:text-cyan-400', border: 'border-cyan-500/30' };
  if (rating < 1900) return { label: 'Expert', color: '#0000ff', bg: 'bg-blue-500/10', text: 'text-blue-700 dark:text-blue-400', border: 'border-blue-500/30' };
  if (rating < 2200) return { label: 'Candidate Master', color: '#a0a', bg: 'bg-purple-500/10', text: 'text-purple-700 dark:text-purple-400', border: 'border-purple-500/30' };
  if (rating < 2400) return { label: 'Master', color: '#ff8c00', bg: 'bg-amber-500/10', text: 'text-amber-700 dark:text-amber-400', border: 'border-amber-500/30' };
  return { label: 'Grandmaster', color: '#ff0000', bg: 'bg-rose-500/10', text: 'text-rose-700 dark:text-rose-500', border: 'border-rose-500/30' };
};
