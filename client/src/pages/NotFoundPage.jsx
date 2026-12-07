import { Link } from 'react-router-dom';
import Button from '../components/common/Button';

export const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col items-center justify-center p-4 text-center transition-colors">
      <h1 className="text-7xl font-extrabold text-blue-600 dark:text-blue-500">404</h1>
      <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mt-2">Page Not Found</h2>
      <p className="text-slate-600 dark:text-slate-400 text-sm max-w-sm mt-2 mb-6">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <Link to="/dashboard">
        <Button variant="primary">Return to Dashboard</Button>
      </Link>
    </div>
  );
};

export default NotFoundPage;
