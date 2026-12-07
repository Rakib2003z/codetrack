import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { linkHandle } from '../api/authApi';
import { useAuth } from '../hooks/useAuth';
import { useSyncStatus } from '../hooks/useSyncStatus';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import ThemeToggle from '../components/layout/ThemeToggle';
import { getRatingColor } from '../utils/ratingColor';

export const LinkHandlePage = () => {
  const navigate = useNavigate();
  const { updateUser } = useAuth();
  const { triggerSync } = useSyncStatus();

  const [handleInput, setHandleInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');
  const [verifiedUser, setVerifiedUser] = useState(null);
  const [syncingFirstTime, setSyncingFirstTime] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!handleInput.trim()) return;

    setError('');
    setVerifying(true);
    try {
      const response = await linkHandle(handleInput.trim());
      updateUser(response.user);
      setVerifiedUser(response.user);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to verify Codeforces handle. Check handle spelling.');
    } finally {
      setVerifying(false);
    }
  };

  const handleContinue = async () => {
    setSyncingFirstTime(true);
    try {
      triggerSync();
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (_err) {
      navigate('/dashboard');
    }
  };

  const rankInfo = verifiedUser ? getRatingColor(verifiedUser.currentRating) : null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070c18] flex items-center justify-center p-4 relative overflow-hidden transition-colors">
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-indigo-600/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="w-full max-w-lg bg-white/95 dark:bg-[#0d1527]/90 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-8 shadow-xl dark:shadow-2xl space-y-6 backdrop-blur-xl z-10">
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 items-center justify-center text-indigo-600 dark:text-indigo-400 mb-1 shadow-glow">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Link Codeforces Handle</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
            Connect your public handle so CP Coach can compute your topic mastery scores.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!verifiedUser ? (
          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Codeforces Handle</label>
              <input
                type="text"
                value={handleInput}
                onChange={(e) => setHandleInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700/80 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. tourist, Benq, Errichto"
                required
              />
            </div>

            <Button type="submit" isLoading={verifying} className="w-full shadow-glow">
              Verify Handle
            </Button>
          </form>
        ) : (
          <div className="space-y-6 animate-fade-in">
            <Card className="bg-slate-50 dark:bg-slate-900/80 border-emerald-500/30">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-600/15 dark:bg-indigo-600/20 flex items-center justify-center font-bold text-2xl text-indigo-600 dark:text-indigo-400 border border-indigo-500/30">
                  {verifiedUser.handles?.find((h) => h.verified)?.handle?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      @{verifiedUser.handles?.find((h) => h.verified)?.handle}
                    </h3>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="flex items-center space-x-3 mt-1 text-xs">
                    <span className={`px-2 py-0.5 rounded font-semibold ${rankInfo.bg} ${rankInfo.text}`}>
                      {verifiedUser.rank || 'Unrated'}
                    </span>
                    <span className="text-slate-700 dark:text-slate-300 font-semibold">Rating: {verifiedUser.currentRating}</span>
                  </div>
                </div>
              </div>
            </Card>

            <Button onClick={handleContinue} isLoading={syncingFirstTime} className="w-full shadow-glow">
              {syncingFirstTime ? 'Syncing Codeforces History...' : 'Continue to Dashboard'}
              {!syncingFirstTime && <ArrowRight className="w-4 h-4 ml-2" />}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LinkHandlePage;
