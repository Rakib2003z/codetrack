import React from 'react';

export const Card = ({ children, className = '', title, subtitle, action, ...props }) => {
  return (
    <div
      className={`bg-white/90 dark:bg-[#0d1527]/80 border border-slate-200/90 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm dark:shadow-xl backdrop-blur-md transition-all hover:border-slate-300 dark:hover:border-slate-700/80 ${className}`}
      {...props}
    >
      {(title || action) && (
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200 dark:border-slate-800/80">
          <div>
            {title && <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
};

export default Card;
