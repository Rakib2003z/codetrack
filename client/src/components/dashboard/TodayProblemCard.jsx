import React from 'react';
import { ExternalLink, CheckCircle2, AlertCircle, FastForward, Target } from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';

export const TodayProblemCard = ({ problem = {}, onSkip, isSkipping }) => {
  if (!problem || !problem.problemId) {
    return (
      <Card title="Problem of the Day">
        <div className="text-center py-6 text-slate-500 dark:text-slate-400 text-sm">No daily problem assigned yet.</div>
      </Card>
    );
  }

  const isSolved = problem.status === 'solved';
  const isSkipped = problem.status === 'skipped';

  return (
    <Card
      title="Problem of the Day"
      subtitle="Handpicked daily target to overcome your weak topics"
      action={
        <Badge variant={isSolved ? 'success' : isSkipped ? 'warning' : 'primary'}>
          {problem.status?.toUpperCase()}
        </Badge>
      }
      className="bg-gradient-to-br from-white via-slate-50 to-blue-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/30 border-blue-200 dark:border-blue-500/20"
    >
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-100/80 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-blue-700 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                {problem.problemId}
              </span>
              <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100">{problem.name}</h4>
            </div>
            <div className="flex items-center space-x-3 mt-2">
              <Badge variant="info" size="sm">
                Topic: {problem.topic}
              </Badge>
              <span className="text-xs text-amber-700 dark:text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                Rating: {problem.rating || 800}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={problem.link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-md transition-all gap-1.5"
            >
              <span>Solve on Codeforces</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            {!isSolved && !isSkipped && (
              <Button
                variant="outline"
                size="md"
                onClick={onSkip}
                isLoading={isSkipping}
                className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              >
                <FastForward className="w-4 h-4 mr-1" />
                Skip
              </Button>
            )}
          </div>
        </div>

        <div className="flex items-center text-xs text-slate-600 dark:text-slate-400 bg-slate-100/70 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
          <Target className="w-4 h-4 text-blue-600 dark:text-blue-400 mr-2 flex-shrink-0" />
          <span>
            {isSolved
              ? 'Awesome! You completed today\'s recommended problem. Next target arrives tomorrow!'
              : isSkipped
              ? 'You skipped today\'s problem. A fresh daily target will be generated tomorrow.'
              : 'Solving this problem will boost your mastery score in your target topic.'}
          </span>
        </div>
      </div>
    </Card>
  );
};

export default TodayProblemCard;
