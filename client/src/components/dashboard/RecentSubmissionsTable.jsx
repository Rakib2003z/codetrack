import React from 'react';
import Badge from '../common/Badge';
import { formatDate } from '../../utils/formatDate';

export const RecentSubmissionsTable = ({ submissions = [] }) => {
  if (!submissions || submissions.length === 0) {
    return <div className="text-center py-6 text-slate-500 dark:text-slate-400 text-sm">No recent submissions found.</div>;
  }

  const getVerdictBadge = (verdict) => {
    if (verdict === 'OK') return <Badge variant="success">ACCEPTED (OK)</Badge>;
    if (verdict === 'WRONG_ANSWER') return <Badge variant="danger">WRONG ANSWER</Badge>;
    if (verdict === 'TIME_LIMIT_EXCEEDED') return <Badge variant="warning">TIME LIMIT EXCEEDED</Badge>;
    return <Badge variant="default">{verdict}</Badge>;
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm text-slate-700 dark:text-slate-300">
        <thead className="bg-slate-100 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
          <tr>
            <th className="py-3 px-4">Problem</th>
            <th className="py-3 px-4">Rating</th>
            <th className="py-3 px-4">Verdict</th>
            <th className="py-3 px-4">Language</th>
            <th className="py-3 px-4 text-right">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
          {submissions.map((sub) => (
            <tr key={sub._id || sub.submissionId} className="hover:bg-slate-100/70 dark:hover:bg-slate-800/40 transition-colors">
              <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-200">
                <a
                  href={`https://codeforces.com/problemset/problem/${sub.problemId.replace(/([0-9]+)([A-Z]+)/, '$1/$2')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline flex items-center gap-1.5"
                >
                  <span className="text-xs text-slate-500">{sub.problemId}</span>
                  <span>{sub.problemName}</span>
                </a>
              </td>
              <td className="py-3 px-4">
                {sub.problemRating ? (
                  <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-500/10 text-amber-700 dark:bg-slate-800 dark:text-amber-300 border border-amber-500/20 dark:border-slate-700">
                    {sub.problemRating}
                  </span>
                ) : (
                  <span className="text-slate-500 dark:text-slate-400 text-xs">Unrated</span>
                )}
              </td>
              <td className="py-3 px-4">{getVerdictBadge(sub.verdict)}</td>
              <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400">{sub.language || 'N/A'}</td>
              <td className="py-3 px-4 text-right text-xs text-slate-500 dark:text-slate-400">{formatDate(sub.submittedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RecentSubmissionsTable;
