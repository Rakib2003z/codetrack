import React from 'react';
import { Lightbulb, ExternalLink, Target, CheckCircle2 } from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';

export const FocusTopicCard = ({ topicCard, index }) => {
  const { topic, masteryScoreAtGeneration, reason, suggestedRatingMin, suggestedRatingMax, problems, tip } = topicCard;

  const getScoreColor = (score) => {
    if (score < 25) return 'text-rose-600 dark:text-rose-400 border-rose-500/40 bg-rose-500/10';
    if (score < 50) return 'text-amber-700 dark:text-amber-400 border-amber-500/40 bg-amber-500/10';
    return 'text-yellow-700 dark:text-yellow-400 border-yellow-500/40 bg-yellow-500/10';
  };

  return (
    <Card className="relative overflow-hidden border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-start space-x-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600/10 dark:bg-blue-600/20 text-blue-700 dark:text-blue-400 font-bold text-sm border border-blue-500/30">
            #{index + 1}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 capitalize">{topic}</h3>
            <div className="flex items-center space-x-2 mt-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">Target Range:</span>
              <span className="text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                {suggestedRatingMin} - {suggestedRatingMax}
              </span>
            </div>
          </div>
        </div>

        <div className={`px-3 py-1.5 rounded-xl border text-center ${getScoreColor(masteryScoreAtGeneration)}`}>
          <span className="text-[10px] uppercase font-bold tracking-wider block text-slate-500 dark:text-slate-400">Mastery</span>
          <span className="text-lg font-extrabold">{masteryScoreAtGeneration} / 100</span>
        </div>
      </div>

      <div className="mt-4 space-y-4 text-sm">
        <div className="p-3 bg-slate-100/80 dark:bg-slate-800/50 rounded-lg text-slate-700 dark:text-slate-300 text-xs leading-relaxed border border-slate-200 dark:border-slate-800">
          <strong className="text-blue-600 dark:text-blue-400">Why Focus Here:</strong> {reason}
        </div>

        <div>
          <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Recommended Practice Problems</h4>
          <div className="space-y-2">
            {problems && problems.length > 0 ? (
              problems.map((prob) => (
                <a
                  key={prob.problemId}
                  href={prob.link}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/30 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 transition-all text-xs group"
                >
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-blue-600 dark:text-blue-400 group-hover:underline">{prob.problemId}</span>
                    <span className="text-slate-800 dark:text-slate-200 font-medium">{prob.name}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="font-semibold text-amber-700 dark:text-amber-300">{prob.rating}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                  </div>
                </a>
              ))
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">No practice problems suggested.</p>
            )}
          </div>
        </div>

        <div className="flex items-start space-x-2 p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-500/20 rounded-lg text-xs text-blue-800 dark:text-blue-300">
          <Lightbulb className="w-4 h-4 text-amber-500 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-amber-700 dark:text-amber-400 mr-1">Coach Tip:</span>
            <span>{tip}</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default FocusTopicCard;
