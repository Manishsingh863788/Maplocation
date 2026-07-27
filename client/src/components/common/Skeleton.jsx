import React from 'react';

export function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:bg-slate-900 dark:border-slate-800 animate-pulse">
      <div className="h-48 w-full rounded-xl bg-slate-200 dark:bg-slate-800"></div>
      <div className="mt-4 h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-800"></div>
      <div className="mt-2 h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800"></div>
      <div className="mt-4 flex gap-2">
        <div className="h-6 w-16 rounded bg-slate-200 dark:bg-slate-800"></div>
        <div className="h-6 w-16 rounded bg-slate-200 dark:bg-slate-800"></div>
        <div className="h-6 w-16 rounded bg-slate-200 dark:bg-slate-800"></div>
      </div>
      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between">
        <div className="h-5 w-24 rounded bg-slate-200 dark:bg-slate-800"></div>
        <div className="h-5 w-16 rounded bg-slate-200 dark:bg-slate-800"></div>
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
