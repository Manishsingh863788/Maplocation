import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ArrowRight, GitCompare } from 'lucide-react';

export default function CompareDrawer({ compareList = [], onRemove }) {
  const navigate = useNavigate();

  if (compareList.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 border-t border-slate-200 shadow-2xl p-4 md:px-8 dark:bg-slate-900/95 dark:border-slate-800 backdrop-blur-md animate-slideUp transition-all duration-300">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left Side Header */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
            <GitCompare className="h-4.5 w-4.5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Comparison Queue ({compareList.length}/3)
            </h4>
            <p className="text-[10px] text-slate-400">Compare specifications side by side</p>
          </div>
        </div>

        {/* Middle: Items List */}
        <div className="flex flex-wrap items-center gap-3">
          {compareList.map((prop) => (
            <div 
              key={prop._id}
              className="flex items-center gap-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-850 p-1.5 pr-3 rounded-xl relative group"
            >
              <img 
                src={prop.images[0]} 
                alt={prop.title} 
                className="h-10 w-12 rounded-lg object-cover"
              />
              <div className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 max-w-[100px]">
                <p className="truncate">{prop.title}</p>
                <p className="text-emerald-500 font-bold">${(prop.price / 1000).toFixed(0)}k</p>
              </div>
              <button 
                onClick={() => onRemove(prop)}
                className="rounded-full bg-slate-200 p-0.5 text-slate-500 hover:bg-slate-350 dark:bg-slate-700 dark:hover:bg-slate-650 transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>

        {/* Right Side: Action Button */}
        <div className="flex gap-3">
          <button 
            onClick={() => navigate('/compare')}
            disabled={compareList.length < 2}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 shadow-md hover:shadow-blue-500/10 transition-all disabled:opacity-50 disabled:pointer-events-none"
          >
            Compare Now
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
}
