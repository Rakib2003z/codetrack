import { Link } from 'react-router-dom';
import { Target, Compass, BarChart3, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';
import Button from '../components/common/Button';
import ThemeToggle from '../components/layout/ThemeToggle';

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#070c18] dark:text-slate-100 flex flex-col justify-between selection:bg-indigo-600 relative overflow-hidden transition-colors">
      {/* Background Radial Glow Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 right-0 w-[400px] h-[400px] bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="px-6 py-5 max-w-7xl mx-auto w-full flex items-center justify-between z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-cyan-400 flex items-center justify-center text-white font-extrabold text-xl shadow-glow">
            CP
          </div>
          <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
            CP Coach
          </span>
        </div>
        <div className="flex items-center space-x-4">
          <ThemeToggle />
          <Link to="/login" className="text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors">
            Sign In
          </Link>
          <Link to="/register">
            <Button size="sm">Get Started Free</Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 py-16 w-full my-auto z-10">
        <div className="text-center max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider shadow-sm">
            <Zap className="w-4 h-4" />
            <span>AI-Powered Codeforces Progress & Guidance</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-slate-100">
            Stop Solving Random Problems. <br />
            <span className="gradient-text">Train Like a Champion.</span>
          </h1>

          <p className="text-slate-600 dark:text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
            CP Coach analyzes your Codeforces submission history, computes numeric topic mastery scores, and generates a personalized roadmap to systematically close your skill gaps.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link to="/register" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto px-8 shadow-glow">
                Start Personal Coaching <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/login" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto px-8">
                Sign In to Account
              </Button>
            </Link>
          </div>

          {/* Social Proof Pills */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600 dark:text-slate-400 font-medium">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Automatic Codeforces Sync</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <span>4-Factor Mastery Formula</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Daily Target Problem</span>
            </div>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
          <div className="p-6 bg-white/90 dark:bg-[#0d1527]/80 border border-slate-200 dark:border-slate-800/80 rounded-2xl shadow-sm dark:shadow-xl hover:border-indigo-500/30 transition-all glass-card-hover">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Topic Mastery Breakdown</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-2 leading-relaxed">
              Numeric skill scores computed per tag using solve volume, problem difficulty relative to rating ceiling, recency decay, and accuracy.
            </p>
          </div>

          <div className="p-6 bg-white/90 dark:bg-[#0d1527]/80 border border-slate-200 dark:border-slate-800/80 rounded-2xl shadow-sm dark:shadow-xl hover:border-cyan-500/30 transition-all glass-card-hover">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mb-4">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Personalized Improvement Roadmap</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-2 leading-relaxed">
              Automated roadmap generation surfacing high-frequency weak topics near your rating with curated problem links and actionable coach tips.
            </p>
          </div>

          <div className="p-6 bg-white/90 dark:bg-[#0d1527]/80 border border-slate-200 dark:border-slate-800/80 rounded-2xl shadow-sm dark:shadow-xl hover:border-emerald-500/30 transition-all glass-card-hover">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Daily Problem of the Day</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-2 leading-relaxed">
              Handpicked daily target problem selected specifically to eliminate your lowest-mastery topic score every single day.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-900/80 py-6 text-center text-xs text-slate-500 dark:text-slate-400 z-10">
        CP Coach — Online Judge Progress & Personalized Guidance Platform
      </footer>
    </div>
  );
};

export default LandingPage;
